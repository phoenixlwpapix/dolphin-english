import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

export const TOTAL_MODULES = 5;

export const difficultyValidator = v.union(
  v.literal("A1"),
  v.literal("A2"),
  v.literal("B1"),
  v.literal("B2"),
  v.literal("C1"),
  v.literal("C2"),
);

export const CEFR_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

// Bilingual learning objective validator
export const bilingualObjectiveValidator = v.object({
  en: v.string(),
  zh: v.string(),
});

// Legacy V1 paragraph validators (kept optional for zero-downtime compatibility)
export const languagePointValidator = v.object({
  point: v.string(),
  explanation: v.string(),
  explanationZH: v.string(),
  example: v.string(),
});

export const paragraphValidator = v.object({
  index: v.number(),
  text: v.string(),
  summary: v.string(),
  summaryZH: v.string(),
  languagePoints: v.array(languagePointValidator),
});

export const vocabularyValidator = v.object({
  word: v.string(),
  pronunciation: v.string(),
  definition: v.string(),
  definitionCN: v.optional(v.string()),
  originalSentence: v.string(),
  category: v.union(
    v.literal("essential"),
    v.literal("transferable"),
    v.literal("extended"),
  ),
  // V2 PET vocabulary retention fields
  partOfSpeech: v.optional(v.string()),
  cefrLevel: v.optional(difficultyValidator),
  collocations: v.optional(v.array(v.string())),
  memoryTip: v.optional(v.string()),
  memoryTipZH: v.optional(v.string()),
  synonyms: v.optional(v.array(v.string())),
});

export const clozeSkillValidator = v.union(
  v.literal("collocation"),
  v.literal("meaning"),
  v.literal("phrasal-verb"),
  v.literal("grammar-link"),
);

export const clozeBlankValidator = v.object({
  number: v.number(),
  options: v.array(v.string()),
  correctAnswer: v.number(),
  targetWord: v.string(),
  testedSkill: clozeSkillValidator,
  explanation: v.string(),
  explanationZH: v.string(),
});

export const clozeTestValidator = v.object({
  title: v.optional(v.string()),
  instructionEn: v.string(),
  instructionZh: v.string(),
  passage: v.string(),
  blanks: v.array(clozeBlankValidator),
});

export const vocabContextStyleValidator = v.union(
  v.literal("synonym"),
  v.literal("definition"),
  v.literal("usage-match"),
);

export const vocabInContextQuestionValidator = v.object({
  id: v.string(),
  targetWord: v.string(),
  sentence: v.string(),
  questionEn: v.string(),
  questionZh: v.string(),
  questionStyle: vocabContextStyleValidator,
  options: v.array(v.string()),
  correctAnswer: v.number(),
  explanation: v.string(),
  explanationZH: v.string(),
});

export const quizQuestionValidator = v.object({
  id: v.string(),
  type: v.union(
    v.literal("main-idea"),
    v.literal("detail"),
    v.literal("inference"),
    v.literal("attitude-purpose"),
    v.literal("vocabulary"),
  ),
  question: v.string(),
  options: v.array(v.string()),
  correctAnswer: v.number(),
  sourceReference: v.string(),
  explanation: v.optional(v.string()),
  explanationZH: v.optional(v.string()),
});

export const retellBeatValidator = v.object({
  order: v.number(),
  cueEn: v.string(),
  cueZh: v.string(),
  keywords: v.array(v.string()),
});

export const courseAnalysisValidator = v.object({
  schemaVersion: v.optional(v.number()),
  learningObjectives: v.array(bilingualObjectiveValidator),
  paragraphs: v.optional(v.array(paragraphValidator)),
  vocabulary: v.array(vocabularyValidator),
  clozeTest: v.optional(clozeTestValidator),
  vocabInContext: v.optional(v.array(vocabInContextQuestionValidator)),
  quizQuestions: v.array(quizQuestionValidator),
  retellPrompts: v.optional(v.array(retellBeatValidator)),
  dolphinSummary: v.optional(v.string()),
  dolphinSummaryEN: v.optional(v.string()),
});

export const quizResultValidator = v.object({
  questionId: v.string(),
  selectedAnswer: v.number(),
  isCorrect: v.boolean(),
});

export const clozeResultValidator = v.object({
  blankNumber: v.number(),
  selectedAnswer: v.number(),
  isCorrect: v.boolean(),
  targetWord: v.string(),
});

export const vocabContextResultValidator = v.object({
  questionId: v.string(),
  targetWord: v.string(),
  selectedAnswer: v.number(),
  isCorrect: v.boolean(),
});

export const vocabMasteryStatusValidator = v.union(
  v.literal("learning"),
  v.literal("shaky"),
  v.literal("mastered"),
);

export const vocabMasteryStateValidator = v.object({
  word: v.string(),
  status: vocabMasteryStatusValidator,
  mistakes: v.number(),
  correctCount: v.number(),
  lastReviewedAt: v.number(),
});

export const moduleCompletionValidator = v.object({
  moduleNumber: v.number(),
  completedAt: v.number(),
});

export default defineSchema({
  ...authTables,

  // Custom users table for app-specific user data
  users: defineTable({
    email: v.optional(v.string()),
    role: v.union(v.literal("user"), v.literal("admin")),
    creditBalance: v.optional(v.number()),
    freeCreditsGrantedAt: v.optional(v.number()),
    name: v.optional(v.string()),
    image: v.optional(v.string()),
    emailVerificationTime: v.optional(v.number()),
    phone: v.optional(v.string()),
    phoneVerificationTime: v.optional(v.number()),
    isAnonymous: v.optional(v.boolean()),
  }).index("by_email", ["email"]),

  courses: defineTable({
    title: v.string(),
    content: v.string(),
    difficulty: difficultyValidator,
    wordCount: v.number(),
    analyzedData: v.optional(courseAnalysisValidator),
    isPublic: v.optional(v.boolean()),
    authorId: v.optional(v.string()),
  }),

  creditTransactions: defineTable({
    userId: v.id("users"),
    amount: v.number(),
    balanceAfter: v.number(),
    type: v.union(
      v.literal("signup_bonus"),
      v.literal("ai_course_generation"),
      v.literal("admin_adjustment"),
      v.literal("purchase"),
    ),
    courseId: v.optional(v.id("courses")),
    description: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_createdAt", ["userId", "createdAt"]),

  userCourses: defineTable({
    userId: v.string(),
    courseId: v.id("courses"),
    addedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_courseId", ["userId", "courseId"]),

  progress: defineTable({
    userId: v.optional(v.string()),
    courseId: v.id("courses"),
    currentModule: v.number(),
    completedModules: v.array(v.number()),
    moduleCompletions: v.optional(v.array(moduleCompletionValidator)),
    lastStudiedAt: v.optional(v.number()),
    quizResults: v.array(quizResultValidator),
    clozeResults: v.optional(v.array(clozeResultValidator)),
    vocabContextResults: v.optional(v.array(vocabContextResultValidator)),
    vocabStates: v.optional(v.array(vocabMasteryStateValidator)),
    vocabularyClicks: v.array(v.string()),
  })
    .index("by_courseId", ["courseId"])
    .index("by_userId_courseId", ["userId", "courseId"]),

  learningPaths: defineTable({
    titleEn: v.string(),
    titleZh: v.string(),
    descriptionEn: v.string(),
    descriptionZh: v.string(),
    difficulty: difficultyValidator,
    courseIds: v.array(v.id("courses")),
    coverGradient: v.optional(v.string()),
    authorId: v.string(),
    isPublic: v.boolean(),
  }),

  userPaths: defineTable({
    userId: v.string(),
    pathId: v.id("learningPaths"),
    addedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_pathId", ["userId", "pathId"]),
});
