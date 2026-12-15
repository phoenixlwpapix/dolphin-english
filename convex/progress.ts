import { query, mutation, type MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { auth } from "./auth";
import type { Doc, Id } from "./_generated/dataModel";
import { requireCourseStudyAccess } from "./_lib/permissions";
import {
  TOTAL_MODULES,
  quizResultValidator,
  clozeResultValidator,
  vocabContextResultValidator,
  vocabMasteryStatusValidator,
} from "./schema";

type VocabStatus = "learning" | "shaky" | "mastered";

interface VocabStateEntry {
  word: string;
  status: VocabStatus;
  mistakes: number;
  correctCount: number;
  lastReviewedAt: number;
}

interface VocabStateUpdate {
  word: string;
  status?: VocabStatus;
  isCorrect?: boolean;
}

function normalizeWordKey(word: string): string {
  return word.trim().toLowerCase();
}

function mergeVocabStates(
  existing: ReadonlyArray<VocabStateEntry> | undefined,
  updates: ReadonlyArray<VocabStateUpdate>,
  now: number,
): VocabStateEntry[] {
  const byKey = new Map<string, VocabStateEntry>();
  for (const item of existing ?? []) {
    byKey.set(normalizeWordKey(item.word), { ...item });
  }

  for (const update of updates) {
    const trimmed = update.word.trim();
    if (!trimmed) continue;
    const key = normalizeWordKey(trimmed);
    const current = byKey.get(key) ?? {
      word: trimmed,
      status: "learning" as VocabStatus,
      mistakes: 0,
      correctCount: 0,
      lastReviewedAt: now,
    };

    let nextStatus: VocabStatus = current.status;
    let nextMistakes = current.mistakes;
    let nextCorrect = current.correctCount;

    if (update.isCorrect === false) {
      nextMistakes += 1;
      nextStatus = "shaky";
    } else if (update.isCorrect === true) {
      nextCorrect += 1;
    }

    if (update.status !== undefined) {
      nextStatus = update.status;
    }

    byKey.set(key, {
      word: current.word,
      status: nextStatus,
      mistakes: nextMistakes,
      correctCount: nextCorrect,
      lastReviewedAt: now,
    });
  }

  return Array.from(byKey.values());
}

async function getOrCreateProgress(
  ctx: MutationCtx,
  userId: Id<"users">,
  courseId: Id<"courses">,
): Promise<Doc<"progress">> {
  const existing = await ctx.db
    .query("progress")
    .withIndex("by_userId_courseId", (q) =>
      q.eq("userId", userId.toString()).eq("courseId", courseId),
    )
    .first();

  if (existing) return existing;

  const progressId = await ctx.db.insert("progress", {
    userId: userId.toString(),
    courseId,
    currentModule: 1,
    completedModules: [],
    quizResults: [],
    clozeResults: [],
    vocabContextResults: [],
    vocabStates: [],
    vocabularyClicks: [],
  });

  const created = await ctx.db.get(progressId);
  if (!created) throw new Error("Failed to initialize progress");
  return created;
}

export const get = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;
    return await ctx.db
      .query("progress")
      .withIndex("by_userId_courseId", (q) =>
        q.eq("userId", userId.toString()).eq("courseId", args.courseId),
      )
      .first();
  },
});

export const create = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const existing = await ctx.db
      .query("progress")
      .withIndex("by_userId_courseId", (q) =>
        q.eq("userId", userId.toString()).eq("courseId", args.courseId),
      )
      .first();
    if (existing) return existing._id;

    const progressId = await ctx.db.insert("progress", {
      userId: userId.toString(),
      courseId: args.courseId,
      currentModule: 1,
      completedModules: [],
      quizResults: [],
      clozeResults: [],
      vocabContextResults: [],
      vocabStates: [],
      vocabularyClicks: [],
    });
    return progressId;
  },
});

export const updateCurrentModule = mutation({
  args: {
    courseId: v.id("courses"),
    moduleNumber: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await ctx.db
      .query("progress")
      .withIndex("by_userId_courseId", (q) =>
        q.eq("userId", userId.toString()).eq("courseId", args.courseId),
      )
      .first();

    if (progress) {
      const clampedModule = Math.min(
        Math.max(args.moduleNumber, 1),
        TOTAL_MODULES,
      );
      await ctx.db.patch(progress._id, {
        currentModule: clampedModule,
        lastStudiedAt: Date.now(),
      });
    }
  },
});

export const completeModule = mutation({
  args: {
    courseId: v.id("courses"),
    moduleNumber: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);

    const completedModules = [...progress.completedModules];
    if (!completedModules.includes(args.moduleNumber)) {
      completedModules.push(args.moduleNumber);
    }

    const nextModule =
      args.moduleNumber < TOTAL_MODULES
        ? args.moduleNumber + 1
        : TOTAL_MODULES;

    const existingCompletions = progress.moduleCompletions ?? [];
    const alreadyLogged = existingCompletions.some(
      (mc) => mc.moduleNumber === args.moduleNumber,
    );
    const moduleCompletions = alreadyLogged
      ? existingCompletions
      : [
          ...existingCompletions,
          { moduleNumber: args.moduleNumber, completedAt: Date.now() },
        ];

    await ctx.db.patch(progress._id, {
      completedModules,
      currentModule: nextModule,
      moduleCompletions,
      lastStudiedAt: Date.now(),
    });
  },
});

export const saveQuizResults = mutation({
  args: {
    courseId: v.id("courses"),
    results: v.array(quizResultValidator),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);

    await ctx.db.patch(progress._id, {
      quizResults: args.results,
      lastStudiedAt: Date.now(),
    });
  },
});

export const saveClozeResults = mutation({
  args: {
    courseId: v.id("courses"),
    results: v.array(clozeResultValidator),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);
    const now = Date.now();
    const vocabStates = mergeVocabStates(
      progress.vocabStates,
      args.results.map((r) => ({
        word: r.targetWord,
        isCorrect: r.isCorrect,
      })),
      now,
    );

    await ctx.db.patch(progress._id, {
      clozeResults: args.results,
      vocabStates,
      lastStudiedAt: now,
    });
  },
});

export const saveVocabContextResults = mutation({
  args: {
    courseId: v.id("courses"),
    results: v.array(vocabContextResultValidator),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);
    const now = Date.now();
    const vocabStates = mergeVocabStates(
      progress.vocabStates,
      args.results.map((r) => ({
        word: r.targetWord,
        isCorrect: r.isCorrect,
      })),
      now,
    );

    await ctx.db.patch(progress._id, {
      vocabContextResults: args.results,
      vocabStates,
      lastStudiedAt: now,
    });
  },
});

export const updateVocabState = mutation({
  args: {
    courseId: v.id("courses"),
    word: v.string(),
    status: v.optional(vocabMasteryStatusValidator),
    isCorrect: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);
    const now = Date.now();
    const vocabStates = mergeVocabStates(
      progress.vocabStates,
      [
        {
          word: args.word,
          status: args.status,
          isCorrect: args.isCorrect,
        },
      ],
      now,
    );

    await ctx.db.patch(progress._id, {
      vocabStates,
      lastStudiedAt: now,
    });
  },
});

export const batchUpdateVocabStates = mutation({
  args: {
    courseId: v.id("courses"),
    updates: v.array(
      v.object({
        word: v.string(),
        status: v.optional(vocabMasteryStatusValidator),
        isCorrect: v.optional(v.boolean()),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);
    const now = Date.now();
    const vocabStates = mergeVocabStates(progress.vocabStates, args.updates, now);

    await ctx.db.patch(progress._id, {
      vocabStates,
      lastStudiedAt: now,
    });
  },
});

export const recordVocabularyClick = mutation({
  args: {
    courseId: v.id("courses"),
    word: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await getOrCreateProgress(ctx, userId, args.courseId);

    const clicks = [...progress.vocabularyClicks];
    if (!clicks.includes(args.word)) {
      clicks.push(args.word);
    }
    await ctx.db.patch(progress._id, {
      vocabularyClicks: clicks,
      lastStudiedAt: Date.now(),
    });
  },
});

export const reset = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    await requireCourseStudyAccess(ctx, args.courseId, userId);

    const progress = await ctx.db
      .query("progress")
      .withIndex("by_userId_courseId", (q) =>
        q.eq("userId", userId.toString()).eq("courseId", args.courseId),
      )
      .first();

    if (progress) {
      await ctx.db.patch(progress._id, {
        currentModule: 1,
        completedModules: [],
        moduleCompletions: [],
        lastStudiedAt: undefined,
        quizResults: [],
        clozeResults: [],
        vocabContextResults: [],
        vocabStates: [],
        vocabularyClicks: [],
      });
    }
  },
});
