import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { GEMINI_MODEL } from "@/lib/constants";

export const maxDuration = 30;

type VocabItem = {
  word: string;
  definition: string;
  definitionCN?: string;
  category: string;
  partOfSpeech?: string;
  collocations?: string[];
  originalSentence?: string;
};

const quizQuestionSchema = z.object({
  type: z.enum([
    "definition",
    "fillBlank",
    "translate",
    "contextMeaning",
    "collocation",
  ]),
  question: z.string(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().min(0).max(3),
  explanation: z.string(),
  explanationCN: z.string(),
  targetWord: z.string(),
});

const quizResponseSchema = z.object({
  questions: z.array(quizQuestionSchema),
});

export async function POST(req: Request) {
  try {
    const { words, difficulty } = await req.json();

    if (!words || !Array.isArray(words) || words.length < 4) {
      return Response.json(
        { error: "At least 4 vocabulary words required" },
        { status: 400 },
      );
    }

    const wordList = words
      .map((w: VocabItem) => {
        const pos = w.partOfSpeech ? ` (${w.partOfSpeech})` : "";
        const cn = w.definitionCN ? ` — ${w.definitionCN}` : "";
        const colls =
          w.collocations && w.collocations.length > 0
            ? ` | collocations: ${w.collocations.join(", ")}`
            : "";
        return `- "${w.word}"${pos}: ${w.definition}${cn}${colls}`;
      })
      .join("\n");

    const questionCount = Math.min(words.length, 10);

    const { output } = await generateText({
      model: google(GEMINI_MODEL),
      output: Output.object({ schema: quizResponseSchema }),
      prompt: `You are a Cambridge PET (B1 Preliminary) English vocabulary quiz generator for ${difficulty || "B1"} level learners.

Given these vocabulary words:
${wordList}

Generate exactly ${questionCount} quiz questions with a PET-focused MIX of these types (prioritize contextMeaning, collocation, and fillBlank):

1. **contextMeaning** — Provide a fresh, natural PET-style sentence using the target word in **bold** (e.g. 'In "She was **determined** to finish the race", what does "determined" mean?'). Give 4 English meaning/synonym options (1 correct, 3 plausible distractors).
2. **collocation** — Test a natural PET collocation or phrase with a blank (___) where the student chooses the right partner word (same part of speech across all 4 options, PET Part 5 style).
3. **fillBlank** — A natural sentence with the target word replaced by ___. 4 word options (same part of speech where possible; 1 correct, 3 plausible distractors from the list or PET confusables). Must be different from any original example sentence.
4. **definition** — "What does [word] mean?" with 4 concise definition options.
5. **translate** — "Which word means [Chinese definition]?" with 4 word options.

Rules:
- Each question must have exactly 4 options
- correctIndex is 0-3 indicating which option is correct
- Randomize the position of the correct answer across 0-3
- Make distractors plausible PET-level confusables, clearly wrong in context
- explanation: Brief English explanation of why the answer is correct (highlight collocation or context clue)
- explanationCN: Brief Chinese explanation
- targetWord: The exact vocabulary word from the input list being tested
- Sentences must sound natural and provide clear context clues`,
    });

    if (!output) {
      return Response.json(
        { error: "Failed to generate quiz" },
        { status: 500 },
      );
    }

    return Response.json(output);
  } catch (error) {
    console.error("Vocab quiz error:", error);
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "Quiz generation failed",
      },
      { status: 500 },
    );
  }
}
