import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { GEMINI_MODEL } from "@/lib/constants";
import { articleAnalysisSchema, type ClozeTest } from "@/lib/schemas";

export const maxDuration = 60;

const MAX_ARTICLE_CHARS = 20000;
const allowedDifficulties = new Set(["A1", "A2", "B1", "B2", "C1", "C2"]);
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 30;

const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientKey(req: Request) {
  const forwardedFor = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || req.headers.get("x-real-ip") || "unknown";
}

function isRateLimited(req: Request) {
  const now = Date.now();
  if (rateLimitBuckets.size > 1000) {
    for (const [bucketKey, bucket] of rateLimitBuckets) {
      if (bucket.resetAt <= now) rateLimitBuckets.delete(bucketKey);
    }
  }

  const key = getClientKey(req);
  const bucket = rateLimitBuckets.get(key);

  if (!bucket || bucket.resetAt <= now) {
    rateLimitBuckets.set(key, {
      count: 1,
      resetAt: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  if (bucket.count >= RATE_LIMIT_MAX_REQUESTS) return true;

  bucket.count += 1;
  return false;
}

/**
 * 尝试从文章文本中提取标题
 * 规则：如果第一行是短文本（≤15个单词）且不以句号结尾，则认为是标题
 */
function extractTitleFromText(text: string): {
  title: string | null;
  contentWithoutTitle: string;
} {
  const lines = text.trim().split(/\n/);
  const firstLine = lines[0]?.trim();

  if (!firstLine) {
    return { title: null, contentWithoutTitle: text };
  }

  const wordCount = firstLine.split(/\s+/).filter(Boolean).length;
  const endsWithPeriod = /[.!?]$/.test(firstLine);
  const isLikelyTitle = wordCount <= 15 && !endsWithPeriod;

  if (isLikelyTitle) {
    const contentWithoutTitle = lines.slice(1).join("\n").trim();
    return { title: firstLine, contentWithoutTitle };
  }

  return { title: null, contentWithoutTitle: text };
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Normalize accidental cloze blank markers (e.g. [1], (1), ___1___, {1}, {{ 1 }})
 * into canonical {{1}} tokens and verify every blank exists in the passage.
 */
function normalizeAndValidateCloze(clozeTest: ClozeTest): {
  cloze: ClozeTest;
  isValid: boolean;
  missingNumbers: number[];
} {
  let passage = clozeTest.passage;

  // Deduplicate & sort blanks by number ascending
  const seen = new Set<number>();
  const sortedBlanks = [...clozeTest.blanks]
    .sort((a, b) => a.number - b.number)
    .filter((blank) => {
      if (seen.has(blank.number)) return false;
      seen.add(blank.number);
      return true;
    });

  for (const blank of sortedBlanks) {
    const n = String(blank.number);
    const nEsc = escapeRegExp(n);
    const canonical = `{{${n}}}`;

    // Normalize whitespace inside double braces first: {{ 1 }} -> {{1}}
    passage = passage.replace(
      new RegExp(`\\{\\{\\s*${nEsc}\\s*\\}\\}`, "g"),
      canonical,
    );

    if (!passage.includes(canonical)) {
      // Try normalizing common alternative blank styles for this specific number
      const fallbackPatterns = [
        new RegExp(`_{2,}\\s*${nEsc}\\s*_{2,}`, "g"),
        new RegExp(`_${nEsc}_`, "g"),
        new RegExp(`(?<!\\w)\\[\\s*${nEsc}\\s*\\](?!\\w)`, "g"),
        new RegExp(`(?<!\\w)\\(\\s*${nEsc}\\s*\\)(?!\\w)`, "g"),
        new RegExp(`(?<!\\{)\\{\\s*${nEsc}\\s*\\}(?!\\})`, "g"),
      ];

      for (const pattern of fallbackPatterns) {
        if (pattern.test(passage)) {
          passage = passage.replace(pattern, canonical);
          break;
        }
      }
    }
  }

  const missingNumbers: number[] = [];
  for (const blank of sortedBlanks) {
    const token = `{{${blank.number}}}`;
    const occurrences = passage.split(token).length - 1;
    if (occurrences !== 1) {
      missingNumbers.push(blank.number);
    }
  }

  return {
    cloze: {
      ...clozeTest,
      passage,
      blanks: sortedBlanks,
    },
    isValid: missingNumbers.length === 0 && sortedBlanks.length >= 5,
    missingNumbers,
  };
}

function getAnalysisPrompt(
  extractedTitle: string | null,
  targetDifficulty: string | null,
) {
  const titleInstruction = extractedTitle
    ? `1. **Title**: Use the provided title: "${extractedTitle}"`
    : `1. **Title**: Generate a concise, descriptive title for this article`;

  const levelLabel = targetDifficulty ?? "B1 (Cambridge PET)";
  const difficultyNote = targetDifficulty
    ? `\nIMPORTANT: The user has designated this course as **${targetDifficulty}** level. Calibrate vocabulary selection, PET-style distractors, explanations, and reading questions to a ${targetDifficulty} learner preparing for Cambridge English exams (PET / B1 Preliminary style).\n`
    : `\nIMPORTANT: Optimize this course for Cambridge PET (B1 Preliminary) vocabulary mastery and reading exam skills, calibrated to the article's assessed CEFR level.\n`;

  return `You are an expert Cambridge PET (B1 Preliminary) English teacher and vocabulary retention coach helping young learners (ages 10–15) truly remember words through reading.${difficultyNote}

Analyze the following English article and produce a structured V2 PET Vocabulary Mastery course (do NOT produce paragraph-by-paragraph breakdowns):

${titleInstruction}

2. **Difficulty Assessment**:
   - level: CEFR level (A1, A2, B1, B2, C1, or C2)
   - wordCount: total word count
   - advancedVocabPercentage: percentage of words above the assessed level
   - assessment: brief explanation of the difficulty

3. **Learning Objectives** (3–4 items):
   - Concise bilingual objectives ("en" and "zh") focused on mastering key vocabulary, collocations, and PET reading skills for this article.

4. **Core Vocabulary** (10–14 items, strictly from the article):
   - Prioritize high-utility Cambridge PET vocabulary, collocations, and phrasal verbs that learners often forget.
   - Categories:
     - "essential": core words needed to understand this passage and common in PET
     - "transferable": high-frequency cross-topic words & collocations
     - "extended": stretch words for deeper vocabulary growth
   - For EACH item include:
     - "word": the exact word/phrase from the article (or its base form)
     - "pronunciation": IPA pronunciation (e.g., /dɪˈtɜːrmɪnd/)
     - "partOfSpeech": short tag ("n.", "v.", "adj.", "adv.", "phr. v.", etc.)
     - "cefrLevel": word-level CEFR tag (A1–C2)
     - "definition": simple, clear English definition suited to ${levelLabel}
     - "definitionCN": concise, accurate Chinese definition
     - "originalSentence": VERBATIM sentence copied from the article containing this word
     - "collocations": 2–3 natural Cambridge PET collocations using this word (e.g., "make a decision", "pay attention to")
     - "memoryTip": short English memory hook (root/affix breakdown, contrast with a familiar word, or vivid mental image)
     - "memoryTipZH": kid-friendly Chinese memory hook (词根词缀拆解、对比记忆或形象联想，帮助孩子不再忘词)
     - "synonyms": 1–3 simple English synonyms or paraphrases

5. **PET Part 5 Multiple-Choice Cloze ("clozeTest")**:
   - Write a coherent 130–190 word PET Part 5 exam-style passage adapted from/summarizing the article's story and ideas.
   - Include EXACTLY 6 numbered gaps formatted STRICTLY as {{1}}, {{2}}, {{3}}, {{4}}, {{5}}, {{6}} inside "passage" (each number used ONCE, never use [1], (1), or ___1___).
   - Provide 6 matching entries in "blanks" (numbered 1 to 6):
     - Each blank MUST test a word from your "vocabulary" list (or its exact PET collocation/phrasal verb).
     - "options": EXACTLY 4 choices (A/B/C/D) that MUST share the SAME part of speech and grammatical form so the student cannot guess by grammar alone.
     - Make distractors authentic Cambridge PET confusables (e.g. make/do/take/give, say/tell/speak/talk, remember/remind/forget/miss).
     - "correctAnswer": randomize index across 0–3.
     - "targetWord": the base word from your "vocabulary" list tested by this blank.
     - "testedSkill": one of "collocation", "meaning", "phrasal-verb", or "grammar-link".
     - "explanation" (EN) & "explanationZH" (ZH): briefly explain why the answer fits (highlight the collocation/context clue) AND why the trickiest distractor(s) fail.
   - Include brief "instructionEn" and "instructionZh".

6. **Vocabulary-in-Context Questions ("vocabInContext")** (4–6 items):
   - Test words from your "vocabulary" list (prefer words NOT already tested as cloze answers so more words get active retrieval!).
   - Each question MUST quote a VERBATIM "sentence" from the article containing "targetWord".
   - Mix "questionStyle" across "synonym" (closest meaning in this sentence), "definition" (what the word means in this context), and "usage-match" (which option/sentence uses the word with the same meaning).
   - Include "id" ("vic-1", "vic-2", ...), "questionEn", "questionZh", 4 plausible "options", randomized "correctAnswer" (0–3), and bilingual "explanation" + "explanationZH" referencing context clues in the sentence.

7. **PET Part 3 Reading Comprehension ("quizQuestions")** (5–6 items):
   - Distribute across PET Part 3 types: "main-idea" (1), "detail" (2), "inference" (1–2), and "attitude-purpose" (1).
   - Use natural PET paraphrasing in the correct option (do NOT reward naive word-matching).
   - Include "id" ("q-1", "q-2", ...), 4 "options", randomized "correctAnswer" (0–3), verbatim "sourceReference" quote from the article, and concise bilingual "explanation" + "explanationZH".

8. **Active Retell Beats ("retellPrompts")** (4 items):
   - 4 chronological beats ("order": 1 to 4) summarizing the flow of the article.
   - Each beat has a short "cueEn" (< 15 words), "cueZh", and 2–3 "keywords" chosen from your "vocabulary" list.

9. **Dolphin Tutor Wrap-up ("dolphinSummary" & "dolphinSummaryEN")**:
   - Warm, encouraging dolphin-tutor note spotlighting 2–3 tricky collocations or easily confused word pairs from this article.
   - "dolphinSummary": 150–250 Chinese characters; "dolphinSummaryEN": 100–180 English words.

Quality rules:
- Every "originalSentence", "vocabInContext[].sentence", and "quizQuestions[].sourceReference" MUST be verbatim from the article.
- Randomize "correctAnswer" positions across 0, 1, 2, 3 throughout cloze, vocab-in-context, and reading questions.
- Keep explanations crisp and kid-friendly so the entire output stays tight and fast.`;
}

export async function POST(req: Request) {
  try {
    if (isRateLimited(req)) {
      return Response.json(
        { error: "Too many analysis requests. Please try again shortly." },
        { status: 429 },
      );
    }

    const { text, isPublic, difficulty } = await req.json();

    if (!text || typeof text !== "string") {
      return Response.json({ error: "No text provided" }, { status: 400 });
    }

    if (text.length > MAX_ARTICLE_CHARS) {
      return Response.json(
        { error: "Article too long (maximum 20,000 characters)" },
        { status: 413 },
      );
    }

    const targetDifficulty =
      typeof difficulty === "string" && allowedDifficulties.has(difficulty)
        ? difficulty
        : null;

    const { title: extractedTitle, contentWithoutTitle } =
      extractTitleFromText(text);

    const wordCount = contentWithoutTitle
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    if (wordCount < 50) {
      return Response.json(
        { error: "Article too short (minimum 50 words)" },
        { status: 400 },
      );
    }

    const basePrompt = `${getAnalysisPrompt(extractedTitle, targetDifficulty)}\n\n---\n\nARTICLE:\n${contentWithoutTitle}`;

    let output = (
      await generateText({
        model: google(GEMINI_MODEL),
        output: Output.object({ schema: articleAnalysisSchema }),
        prompt: basePrompt,
      })
    ).output;

    if (!output) {
      return Response.json(
        { error: "Analysis failed to produce output" },
        { status: 500 },
      );
    }

    let clozeCheck = normalizeAndValidateCloze(output.analysis.clozeTest);

    // Retry once with explicit marker repair guidance if Gemini missed a {{n}} token
    if (!clozeCheck.isValid) {
      const retryPrompt = `${basePrompt}\n\nCRITICAL CORRECTION: In clozeTest.passage, every blank number listed in clozeTest.blanks (1..6) MUST appear EXACTLY ONCE using exact double-brace syntax {{1}}, {{2}}, {{3}}, {{4}}, {{5}}, {{6}}. Previous attempt missed or duplicated: ${clozeCheck.missingNumbers.join(", ")}.`;
      const retryRes = await generateText({
        model: google(GEMINI_MODEL),
        output: Output.object({ schema: articleAnalysisSchema }),
        prompt: retryPrompt,
      });

      if (retryRes.output) {
        output = retryRes.output;
        clozeCheck = normalizeAndValidateCloze(output.analysis.clozeTest);
      }
    }

    if (!clozeCheck.isValid) {
      // Graceful recovery if at least 4 blanks validly appear once in passage
      const validBlanks = clozeCheck.cloze.blanks.filter(
        (b) => clozeCheck.cloze.passage.split(`{{${b.number}}}`).length - 1 === 1,
      );
      if (validBlanks.length < 4) {
        return Response.json(
          {
            error:
              "AI returned an invalid cloze passage format. Please try again.",
          },
          { status: 500 },
        );
      }
      clozeCheck.cloze = {
        ...clozeCheck.cloze,
        blanks: validBlanks,
      };
    }

    const finalTitle = extractedTitle || output.title;

    return Response.json({
      content: text,
      title: finalTitle,
      difficulty: targetDifficulty ?? output.difficulty.level,
      wordCount,
      analyzedData: {
        schemaVersion: 2 as const,
        ...output.analysis,
        clozeTest: clozeCheck.cloze,
      },
      isPublic,
    });
  } catch (error) {
    console.error("Analysis error:", error);
    const message = error instanceof Error ? error.message : "";
    if (message.includes("timed out") || message.includes("deadline")) {
      return Response.json(
        {
          error:
            "Analysis timed out — the article may be too long. Try a shorter excerpt.",
        },
        { status: 504 },
      );
    }
    if (
      message.includes("parse") ||
      message.includes("schema") ||
      message.includes("validation")
    ) {
      return Response.json(
        { error: "AI returned an unexpected response format. Please try again." },
        { status: 500 },
      );
    }
    return Response.json(
      { error: "Analysis failed. Please try again in a moment." },
      { status: 500 },
    );
  }
}
