import { query, mutation, type MutationCtx } from "./_generated/server";
import { v } from "convex/values";
import { auth } from "./auth";
import {
  courseAnalysisValidator,
  difficultyValidator,
  TOTAL_MODULES,
} from "./schema";
import type { Doc, Id } from "./_generated/dataModel";
import { AI_COURSE_CREDIT_COST, SIGNUP_BONUS_CREDITS } from "./creditConfig";
import {
  canPreviewCourse,
  canStudyCourse,
  isCourseEnrolled,
} from "./_lib/permissions";

function toCourseCardData(course: Doc<"courses">) {
  return {
    _id: course._id,
    _creationTime: course._creationTime,
    title: course.title,
    difficulty: course.difficulty,
    wordCount: course.wordCount,
    isPublic: course.isPublic,
    authorId: course.authorId,
    schemaVersion: course.analyzedData?.schemaVersion ?? 1,
    vocabCount: course.analyzedData?.vocabulary?.length ?? 0,
    clozeBlankCount: course.analyzedData?.clozeTest?.blanks?.length ?? 0,
  };
}

async function ensureCreditBalance(ctx: MutationCtx, userId: Id<"users">) {
  const user = await ctx.db.get(userId);
  if (!user) throw new Error("User not found");
  if (user.creditBalance !== undefined) return user.creditBalance;

  await ctx.db.patch(user._id, {
    creditBalance: SIGNUP_BONUS_CREDITS,
    freeCreditsGrantedAt: Date.now(),
  });
  await ctx.db.insert("creditTransactions", {
    userId: user._id,
    amount: SIGNUP_BONUS_CREDITS,
    balanceAfter: SIGNUP_BONUS_CREDITS,
    type: "signup_bonus",
    description: "Signup bonus credits",
    createdAt: Date.now(),
  });
  return SIGNUP_BONUS_CREDITS;
}

export const list = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    const courses = await ctx.db.query("courses").order("desc").collect();

    if (!userId) return [];

    const visibleCourses: Array<Doc<"courses">> = [];
    for (const course of courses) {
      if (
        course.authorId === userId.toString() ||
        (await isCourseEnrolled(ctx, userId, course._id))
      ) {
        visibleCourses.push(course);
      }
    }

    const coursesWithProgress = await Promise.all(
      visibleCourses.map(async (course) => {
        const progress = await ctx.db
          .query("progress")
          .withIndex("by_userId_courseId", (q) =>
            q.eq("userId", userId.toString()).eq("courseId", course._id),
          )
          .first();
        return { ...course, progress };
      }),
    );

    return coursesWithProgress;
  },
});

export const get = query({
  args: { id: v.id("courses") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;

    const course = await ctx.db.get(args.id);
    if (!course) return null;

    const canStudy = await canStudyCourse(ctx, course, userId);
    if (!canStudy) return null;

    return course;
  },
});

export const create = mutation({
  args: {
    content: v.string(),
    title: v.string(),
    difficulty: difficultyValidator,
    wordCount: v.number(),
    analyzedData: v.optional(courseAnalysisValidator),
    isPublic: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to create a course");
    }

    const user = await ctx.db.get(userId);
    const isAdmin = user?.role === "admin";
    const isPublic = isAdmin && args.isPublic === true ? true : false;
    const shouldChargeCredits = !isAdmin && args.analyzedData !== undefined;

    let balanceAfterCharge: number | null = null;
    if (shouldChargeCredits) {
      const currentBalance = await ensureCreditBalance(ctx, userId);
      if (currentBalance < AI_COURSE_CREDIT_COST) {
        throw new Error(
          `INSUFFICIENT_CREDITS: AI course generation requires ${AI_COURSE_CREDIT_COST} credits`,
        );
      }
      balanceAfterCharge = currentBalance - AI_COURSE_CREDIT_COST;
    }

    const courseId = await ctx.db.insert("courses", {
      title: args.title,
      content: args.content,
      difficulty: args.difficulty,
      wordCount: args.wordCount,
      analyzedData: args.analyzedData,
      isPublic,
      authorId: userId.toString(),
    });

    if (!isPublic) {
      await ctx.db.insert("userCourses", {
        userId: userId.toString(),
        courseId,
        addedAt: Date.now(),
      });
    }

    if (shouldChargeCredits && balanceAfterCharge !== null) {
      await ctx.db.patch(userId, { creditBalance: balanceAfterCharge });
      await ctx.db.insert("creditTransactions", {
        userId,
        amount: -AI_COURSE_CREDIT_COST,
        balanceAfter: balanceAfterCharge,
        type: "ai_course_generation",
        courseId,
        description: `AI course generation: ${args.title}`,
        createdAt: Date.now(),
      });
    }

    return courseId;
  },
});

export const updateAnalysis = mutation({
  args: {
    id: v.id("courses"),
    analyzedData: courseAnalysisValidator,
    resetProgress: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const course = await ctx.db.get(args.id);
    if (!course) throw new Error("Course not found");

    const user = await ctx.db.get(userId);
    const isAdmin = user?.role === "admin";
    const isAuthor = course.authorId === userId.toString();
    if (!isAuthor && !isAdmin) {
      throw new Error("Course access denied");
    }

    await ctx.db.patch(args.id, { analyzedData: args.analyzedData });

    // When upgrading to V2, keep all existing progress rows valid for the 5-module flow
    if (args.analyzedData.schemaVersion === 2) {
      const progressRecords = await ctx.db
        .query("progress")
        .withIndex("by_courseId", (q) => q.eq("courseId", args.id))
        .collect();

      for (const p of progressRecords) {
        if (args.resetProgress === true) {
          await ctx.db.patch(p._id, {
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
          continue;
        }

        const clampedCompleted = Array.from(
          new Set(
            p.completedModules.filter((m) => m >= 1 && m <= TOTAL_MODULES),
          ),
        );
        const clampedCurrent = Math.min(
          Math.max(p.currentModule, 1),
          TOTAL_MODULES,
        );

        if (
          clampedCurrent !== p.currentModule ||
          clampedCompleted.length !== p.completedModules.length
        ) {
          await ctx.db.patch(p._id, {
            currentModule: clampedCurrent,
            completedModules: clampedCompleted,
          });
        }
      }
    }
  },
});

export const remove = mutation({
  args: { id: v.id("courses") },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) {
      throw new Error("Must be logged in to delete a course");
    }

    const course = await ctx.db.get(args.id);
    if (!course) {
      throw new Error("Course not found");
    }

    const user = await ctx.db.get(userId);
    const isAdmin = user?.role === "admin";
    const isAuthor = course.authorId === userId.toString();

    if (course.isPublic) {
      if (!isAdmin || !isAuthor) {
        throw new Error(
          "Only admin who created this public course can delete it",
        );
      }
    } else {
      if (!isAuthor) {
        throw new Error("Only the course author can delete this course");
      }
    }

    const userCourses = await ctx.db
      .query("userCourses")
      .filter((q) => q.eq(q.field("courseId"), args.id))
      .collect();

    for (const uc of userCourses) {
      await ctx.db.delete(uc._id);
    }

    const progress = await ctx.db
      .query("progress")
      .withIndex("by_courseId", (q) => q.eq("courseId", args.id))
      .collect();

    for (const p of progress) {
      await ctx.db.delete(p._id);
    }

    await ctx.db.delete(args.id);
  },
});

/**
 * List all public courses
 */
export const listPublic = query({
  args: {},
  handler: async (ctx) => {
    const courses = await ctx.db.query("courses").order("desc").collect();

    return courses
      .filter((course) => course.isPublic === true)
      .map(toCourseCardData);
  },
});

/**
 * Get all vocabulary from user's enrolled courses (including V2 mastery states)
 */
export const getMyVocabulary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return [];

    const userCourses = await ctx.db
      .query("userCourses")
      .withIndex("by_userId", (q) => q.eq("userId", userId.toString()))
      .collect();

    const results = await Promise.all(
      userCourses.map(async (uc) => {
        const course = await ctx.db.get(uc.courseId);
        if (!course || !course.analyzedData?.vocabulary?.length) return null;

        const progress = await ctx.db
          .query("progress")
          .withIndex("by_userId_courseId", (q) =>
            q.eq("userId", userId.toString()).eq("courseId", uc.courseId),
          )
          .first();

        return {
          courseId: course._id,
          courseTitle: course.title,
          difficulty: course.difficulty,
          schemaVersion: course.analyzedData.schemaVersion ?? 1,
          vocabulary: course.analyzedData.vocabulary,
          vocabularyClicks: progress?.vocabularyClicks ?? [],
          vocabStates: progress?.vocabStates ?? [],
        };
      }),
    );

    return results.filter((r) => r !== null);
  },
});

/**
 * List all public courses with enrollment stats (admin use)
 */
export const listPublicWithStats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return [];

    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") return [];

    const courses = await ctx.db.query("courses").order("desc").collect();

    const publicCourses = courses.filter((c) => c.isPublic === true);

    const result = await Promise.all(
      publicCourses.map(async (course) => {
        const enrollments = await ctx.db
          .query("userCourses")
          .filter((q) => q.eq(q.field("courseId"), course._id))
          .collect();

        return {
          _id: course._id,
          title: course.title,
          content: course.content,
          difficulty: course.difficulty,
          wordCount: course.wordCount,
          _creationTime: course._creationTime,
          enrollmentCount: enrollments.length,
          schemaVersion: course.analyzedData?.schemaVersion ?? 1,
          vocabCount: course.analyzedData?.vocabulary?.length ?? 0,
          clozeBlankCount: course.analyzedData?.clozeTest?.blanks?.length ?? 0,
        };
      }),
    );

    return result;
  },
});

/**
 * Update course metadata (admin only)
 */
export const updateMeta = mutation({
  args: {
    id: v.id("courses"),
    title: v.optional(v.string()),
    difficulty: v.optional(difficultyValidator),
  },
  handler: async (ctx, args) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) throw new Error("Must be logged in");

    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") throw new Error("Admin only");

    const course = await ctx.db.get(args.id);
    if (!course) throw new Error("Course not found");
    if (!course.isPublic) throw new Error("Can only edit public courses");
    if (course.authorId !== userId.toString())
      throw new Error("Only author can edit");

    const updates: Record<string, string> = {};
    if (args.title !== undefined) updates.title = args.title;
    if (args.difficulty !== undefined) updates.difficulty = args.difficulty;

    if (Object.keys(updates).length > 0) {
      await ctx.db.patch(args.id, updates);
    }
  },
});

/**
 * Get course preview (for non-enrolled users)
 */
export const getPreview = query({
  args: { id: v.id("courses") },
  handler: async (ctx, args) => {
    const course = await ctx.db.get(args.id);
    if (!course) return null;

    const userId = await auth.getUserId(ctx);
    const canPreview = await canPreviewCourse(ctx, course, userId);
    if (!canPreview) return null;

    return {
      _id: course._id,
      title: course.title,
      difficulty: course.difficulty,
      wordCount: course.wordCount,
      isPublic: course.isPublic,
      authorId: course.authorId,
      schemaVersion: course.analyzedData?.schemaVersion ?? 1,
      contentPreview:
        course.content.slice(0, 300) +
        (course.content.length > 300 ? "..." : ""),
      learningObjectives: course.analyzedData?.learningObjectives ?? [],
      vocabCount: course.analyzedData?.vocabulary?.length ?? 0,
      vocabPreview: (course.analyzedData?.vocabulary ?? [])
        .slice(0, 8)
        .map((item) => ({
          word: item.word,
          definitionCN: item.definitionCN,
          cefrLevel: item.cefrLevel,
          category: item.category,
        })),
      clozeBlankCount: course.analyzedData?.clozeTest?.blanks?.length ?? 0,
      vocabInContextCount: course.analyzedData?.vocabInContext?.length ?? 0,
      readingQuizCount: course.analyzedData?.quizQuestions?.length ?? 0,
    };
  },
});
