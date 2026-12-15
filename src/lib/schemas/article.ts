import { z } from "zod/v4";

export const cefrLevelSchema = z.enum(["A1", "A2", "B1", "B2", "C1", "C2"]);

// Bilingual learning objective schema
export const bilingualObjectiveSchema = z.object({
  en: z.string().describe("Learning objective in English"),
  zh: z.string().describe("Learning objective in Chinese"),
});

// Legacy V1 paragraph schemas (retained as types only for backward compatibility with V1 courses)
export const languagePointSchema = z.object({
  point: z.string(),
  explanation: z.string(),
  explanationZH: z.string(),
  example: z.string(),
});

export const paragraphAnalysisSchema = z.object({
  index: z.number(),
  text: z.string(),
  summary: z.string(),
  summaryZH: z.string(),
  languagePoints: z.array(languagePointSchema),
});

// V2 Vocabulary item schema (PET-aligned with collocations & memory hooks)
export const vocabularyItemSchema = z.object({
  word: z
    .string()
    .describe("The target vocabulary word or phrase exactly as used or its base form"),
  pronunciation: z
    .string()
    .describe("IPA phonetic pronunciation, e.g., /ˈwɜːrdz/"),
  partOfSpeech: z
    .string()
    .describe('Part of speech abbreviation, e.g., "n.", "v.", "adj.", "adv.", "phr. v."'),
  cefrLevel: cefrLevelSchema.describe("Word-level CEFR tag (A1-C2)"),
  definition: z.string().describe("Simple, learner-friendly English definition"),
  definitionCN: z.string().describe("Concise, accurate Chinese definition"),
  originalSentence: z
    .string()
    .describe("Verbatim sentence from the article containing this word"),
  category: z
    .enum(["essential", "transferable", "extended"])
    .describe(
      "essential: must master for this article & PET core, transferable: high-frequency cross-topic word/collocation, extended: stretch vocabulary",
    ),
  collocations: z
    .array(z.string())
    .min(1)
    .max(3)
    .describe("1-3 common Cambridge PET collocations or phrases using this word"),
  memoryTip: z
    .string()
    .describe("Short English memory hook (root/affix breakdown, contrast, or vivid association)"),
  memoryTipZH: z
    .string()
    .describe("Kid-friendly Chinese memory hook (词根词缀拆解、谐音或形象联想)"),
  synonyms: z
    .array(z.string())
    .min(1)
    .max(3)
    .describe("1-3 simple English synonyms or paraphrases"),
});

// PET Part 5 Multiple-Choice Cloze schema
export const clozeSkillSchema = z.enum([
  "collocation",
  "meaning",
  "phrasal-verb",
  "grammar-link",
]);

export const clozeBlankSchema = z.object({
  number: z.number().int().min(1).max(8).describe("Blank number matching {{number}} in passage"),
  options: z
    .array(z.string())
    .length(4)
    .describe("Four same-POS A/B/C/D options following Cambridge PET Part 5 style"),
  correctAnswer: z
    .number()
    .int()
    .min(0)
    .max(3)
    .describe("Index of the correct option (0-3)"),
  targetWord: z
    .string()
    .describe("Base vocabulary word from the vocabulary list tested by this blank"),
  testedSkill: clozeSkillSchema.describe("Primary PET Part 5 skill tested by this blank"),
  explanation: z
    .string()
    .describe("Clear English explanation of why the correct option fits and why key distractors do not"),
  explanationZH: z
    .string()
    .describe("Clear Chinese explanation highlighting the collocation/context clue and distractor contrast"),
});

export const clozeTestSchema = z.object({
  title: z.string().optional().describe("Short title for the cloze passage"),
  instructionEn: z
    .string()
    .describe("Brief PET-style English instruction for the cloze task"),
  instructionZh: z
    .string()
    .describe("Brief Chinese instruction for the cloze task"),
  passage: z
    .string()
    .describe(
      "A coherent 130-190 word PET Part 5 cloze passage adapted from the article containing exact numbered blank tokens {{1}}, {{2}}, ..., {{N}}",
    ),
  blanks: z
    .array(clozeBlankSchema)
    .min(5)
    .max(8)
    .describe("5-8 numbered blanks (target 6) matching the {{number}} markers in passage"),
});

// Contextual word-meaning MCQ schema
export const vocabContextStyleSchema = z.enum([
  "synonym",
  "definition",
  "usage-match",
]);

export const vocabInContextQuestionSchema = z.object({
  id: z.string().describe('Unique question ID, e.g., "vic-1"'),
  targetWord: z.string().describe("Target word from the vocabulary list being tested"),
  sentence: z
    .string()
    .describe("Verbatim sentence from the article containing the target word"),
  questionEn: z.string().describe("Question prompt in English"),
  questionZh: z.string().describe("Question prompt in Chinese"),
  questionStyle: vocabContextStyleSchema.describe(
    "synonym: closest meaning in context, definition: contextual explanation, usage-match: choose matching context/usage",
  ),
  options: z.array(z.string()).length(4).describe("Four plausible answer options"),
  correctAnswer: z
    .number()
    .int()
    .min(0)
    .max(3)
    .describe("Index of correct answer (0-3)"),
  explanation: z
    .string()
    .describe("English explanation pointing to context clues in the sentence"),
  explanationZH: z
    .string()
    .describe("Chinese explanation pointing to context clues in the sentence"),
});

// PET Part 3 Reading Comprehension question schema
export const readingQuestionTypeSchema = z.enum([
  "main-idea",
  "detail",
  "inference",
  "attitude-purpose",
]);

export const quizQuestionSchema = z.object({
  id: z.string().describe('Unique question ID, e.g., "q-1"'),
  type: readingQuestionTypeSchema.describe("PET Part 3 reading question type"),
  question: z.string().describe("The comprehension question text"),
  options: z
    .array(z.string())
    .length(4)
    .describe("Four answer options using natural PET paraphrasing"),
  correctAnswer: z
    .number()
    .int()
    .min(0)
    .max(3)
    .describe("Index of correct answer (0-3)"),
  sourceReference: z
    .string()
    .describe("Verbatim quote from the article that supports the answer"),
  explanation: z
    .string()
    .describe("Concise English explanation citing the passage evidence"),
  explanationZH: z
    .string()
    .describe("Concise Chinese explanation citing the passage evidence"),
});

// Retell beat schema (replaces paragraphs dependency in Module 5)
export const retellBeatSchema = z.object({
  order: z.number().int().min(1).max(6).describe("Chronological beat order starting at 1"),
  cueEn: z.string().describe("Short English story/idea cue (under 15 words)"),
  cueZh: z.string().describe("Short Chinese story/idea cue"),
  keywords: z
    .array(z.string())
    .min(1)
    .max(4)
    .describe("2-3 core vocabulary words to use when retelling this beat"),
});

// Full V2 course analysis schema (AI output; schemaVersion: 2 stamped server-side)
export const courseAnalysisSchema = z.object({
  learningObjectives: z
    .array(bilingualObjectiveSchema)
    .min(3)
    .max(5)
    .describe("3-4 concise bilingual learning objectives focused on vocabulary & PET reading skills"),
  vocabulary: z
    .array(vocabularyItemSchema)
    .min(8)
    .max(15)
    .describe("10-14 curated PET-aligned vocabulary items from the article"),
  clozeTest: clozeTestSchema.describe("PET Part 5 multiple-choice cloze exercise"),
  vocabInContext: z
    .array(vocabInContextQuestionSchema)
    .min(4)
    .max(6)
    .describe("4-6 contextual word-meaning questions anchored to article sentences"),
  quizQuestions: z
    .array(quizQuestionSchema)
    .min(4)
    .max(6)
    .describe("5-6 PET Part 3 reading comprehension questions"),
  retellPrompts: z
    .array(retellBeatSchema)
    .min(3)
    .max(5)
    .describe("3-5 chronological retell cues with target keywords"),
  dolphinSummary: z
    .string()
    .optional()
    .describe(
      "Warm, concise dolphin-tutor wrap-up in Chinese (150-250 chars) spotlighting 2-3 tricky collocations or confusable word pairs from the article",
    ),
  dolphinSummaryEN: z
    .string()
    .optional()
    .describe(
      "English version of the dolphin-tutor vocab & collocation wrap-up (100-180 words)",
    ),
});

// Difficulty assessment schema
export const difficultySchema = z.object({
  level: cefrLevelSchema.describe("CEFR difficulty level"),
  wordCount: z.number().describe("Total word count"),
  advancedVocabPercentage: z
    .number()
    .describe("Percentage of vocabulary beyond the assessed level"),
  assessment: z.string().describe("Brief difficulty assessment explanation"),
});

// Full article analysis response from Gemini
export const articleAnalysisSchema = z.object({
  title: z.string().describe("Generated title for the article"),
  difficulty: difficultySchema,
  analysis: courseAnalysisSchema,
});

export type CefrLevel = z.infer<typeof cefrLevelSchema>;
export type BilingualObjective = z.infer<typeof bilingualObjectiveSchema>;
export type LanguagePoint = z.infer<typeof languagePointSchema>;
export type ParagraphAnalysis = z.infer<typeof paragraphAnalysisSchema>;
export type VocabularyItem = z.infer<typeof vocabularyItemSchema>;
export type ClozeSkill = z.infer<typeof clozeSkillSchema>;
export type ClozeBlank = z.infer<typeof clozeBlankSchema>;
export type ClozeTest = z.infer<typeof clozeTestSchema>;
export type VocabContextStyle = z.infer<typeof vocabContextStyleSchema>;
export type VocabInContextQuestion = z.infer<typeof vocabInContextQuestionSchema>;
export type ReadingQuestionType = z.infer<typeof readingQuestionTypeSchema>;
export type QuizQuestion = z.infer<typeof quizQuestionSchema>;
export type RetellBeat = z.infer<typeof retellBeatSchema>;
export type CourseAnalysis = z.infer<typeof courseAnalysisSchema>;
export type Difficulty = z.infer<typeof difficultySchema>;
export type ArticleAnalysis = z.infer<typeof articleAnalysisSchema>;

export type StoredCourseAnalysis = CourseAnalysis & {
  schemaVersion: 2;
};

export type VocabMasteryStatus = "learning" | "shaky" | "mastered";

export interface VocabMasteryState {
  word: string;
  status: VocabMasteryStatus;
  mistakes: number;
  correctCount: number;
  lastReviewedAt: number;
}

export interface ClozeResult {
  blankNumber: number;
  selectedAnswer: number;
  isCorrect: boolean;
  targetWord: string;
}

export interface VocabContextResult {
  questionId: string;
  targetWord: string;
  selectedAnswer: number;
  isCorrect: boolean;
}

export type PetQuestionAnalyticsKey =
  | "cloze"
  | "vocab-in-context"
  | "main-idea"
  | "detail"
  | "inference"
  | "attitude-purpose";

export function isV2Analysis(
  data:
    | {
        schemaVersion?: number;
        clozeTest?: { passage: string; blanks: ReadonlyArray<unknown> };
        vocabInContext?: ReadonlyArray<unknown>;
      }
    | null
    | undefined,
): boolean {
  return (
    data?.schemaVersion === 2 &&
    Boolean(data.clozeTest?.passage) &&
    Boolean(data.clozeTest?.blanks?.length) &&
    Boolean(data.vocabInContext?.length)
  );
}
