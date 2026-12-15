import { query } from "./_generated/server";
import { auth } from "./auth";
import { CEFR_ORDER, TOTAL_MODULES } from "./schema";

function isCompletedCourse(completedModules: ReadonlyArray<number> | undefined): boolean {
  if (!completedModules || completedModules.length === 0) return false;
  return (
    new Set(completedModules.filter((m) => m >= 1 && m <= TOTAL_MODULES)).size >=
    TOTAL_MODULES
  );
}

export const getAnalytics = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;

    const userCourses = await ctx.db
      .query("userCourses")
      .withIndex("by_userId", (q) => q.eq("userId", userId.toString()))
      .collect();

    const empty = {
      summary: {
        totalWordsLearned: 0,
        coursesCompleted: 0,
        coursesInProgress: 0,
        totalVocabularyClicked: 0,
        totalVocabMastered: 0,
        totalVocabShaky: 0,
        totalVocabTracked: 0,
      },
      quizAccuracyByType: {
        cloze: { correct: 0, total: 0 },
        "vocab-in-context": { correct: 0, total: 0 },
        "main-idea": { correct: 0, total: 0 },
        detail: { correct: 0, total: 0 },
        inference: { correct: 0, total: 0 },
        "attitude-purpose": { correct: 0, total: 0 },
      },
      vocabularyByLevel: [] as Array<{
        level: string;
        clicked: number;
        mastered: number;
        shaky: number;
        total: number;
      }>,
      activityData: [] as Array<{ date: string; count: number }>,
      weeklyActivity: [] as Array<{ weekLabel: string; count: number }>,
    };

    if (userCourses.length === 0) return empty;

    const coursesWithProgress = await Promise.all(
      userCourses.map(async (uc) => {
        const course = await ctx.db.get(uc.courseId);
        const progress = await ctx.db
          .query("progress")
          .withIndex("by_userId_courseId", (q) =>
            q.eq("userId", userId.toString()).eq("courseId", uc.courseId),
          )
          .first();
        return { course, progress, addedAt: uc.addedAt };
      }),
    );

    let totalWordsLearned = 0;
    let coursesCompleted = 0;
    let coursesInProgress = 0;
    let totalVocabularyClicked = 0;
    let totalVocabMastered = 0;
    let totalVocabShaky = 0;
    let totalVocabTracked = 0;

    const quizAccuracy: Record<
      | "cloze"
      | "vocab-in-context"
      | "main-idea"
      | "detail"
      | "inference"
      | "attitude-purpose",
      { correct: number; total: number }
    > = {
      cloze: { correct: 0, total: 0 },
      "vocab-in-context": { correct: 0, total: 0 },
      "main-idea": { correct: 0, total: 0 },
      detail: { correct: 0, total: 0 },
      inference: { correct: 0, total: 0 },
      "attitude-purpose": { correct: 0, total: 0 },
    };

    const vocabByLevel: Record<
      string,
      { clicked: number; mastered: number; shaky: number; total: number }
    > = {};
    const allTimestamps: number[] = [];

    for (const { course, progress, addedAt } of coursesWithProgress) {
      if (!course) continue;

      const isCompleted = isCompletedCourse(progress?.completedModules);
      const hasProgress = Boolean(
        progress && progress.completedModules.length > 0,
      );

      if (isCompleted) {
        coursesCompleted++;
        totalWordsLearned += course.wordCount;
      } else if (hasProgress) {
        coursesInProgress++;
      }

      if (progress?.vocabularyClicks) {
        totalVocabularyClicked += progress.vocabularyClicks.length;
      }

      const courseVocabCount = course.analyzedData?.vocabulary?.length ?? 0;
      totalVocabTracked += courseVocabCount;

      const vocabStates = progress?.vocabStates ?? [];
      let courseMastered = 0;
      let courseShaky = 0;
      for (const state of vocabStates) {
        if (state.status === "mastered") courseMastered++;
        else if (state.status === "shaky") courseShaky++;
      }
      totalVocabMastered += courseMastered;
      totalVocabShaky += courseShaky;

      // PET Part 5 Cloze accuracy
      if (progress?.clozeResults) {
        for (const result of progress.clozeResults) {
          quizAccuracy.cloze.total++;
          if (result.isCorrect) quizAccuracy.cloze.correct++;
        }
      }

      // Vocab-in-Context MCQ accuracy
      if (progress?.vocabContextResults) {
        for (const result of progress.vocabContextResults) {
          quizAccuracy["vocab-in-context"].total++;
          if (result.isCorrect) quizAccuracy["vocab-in-context"].correct++;
        }
      }

      // Reading Comprehension quiz accuracy (cross-referenced with course quizQuestions)
      if (progress?.quizResults && course.analyzedData?.quizQuestions) {
        const questionMap = new Map(
          course.analyzedData.quizQuestions.map((q) => [q.id, q.type]),
        );
        for (const result of progress.quizResults) {
          const rawType = questionMap.get(result.questionId);
          if (!rawType) continue;
          // Merge legacy V1 "vocabulary" reading quiz items into "vocab-in-context"
          const mappedType =
            rawType === "vocabulary" ? "vocab-in-context" : rawType;
          const bucket = quizAccuracy[mappedType];
          if (bucket) {
            bucket.total++;
            if (result.isCorrect) bucket.correct++;
          }
        }
      }

      // Vocabulary mastery by CEFR level
      const level = course.difficulty;
      if (!vocabByLevel[level]) {
        vocabByLevel[level] = { clicked: 0, mastered: 0, shaky: 0, total: 0 };
      }
      vocabByLevel[level].total += courseVocabCount;
      vocabByLevel[level].clicked += progress?.vocabularyClicks?.length ?? 0;
      vocabByLevel[level].mastered += courseMastered;
      vocabByLevel[level].shaky += courseShaky;

      if (progress?.moduleCompletions) {
        for (const mc of progress.moduleCompletions) {
          allTimestamps.push(mc.completedAt);
        }
      }

      allTimestamps.push(addedAt);
    }

    const dayCounts: Record<string, number> = {};
    for (const ts of allTimestamps) {
      const d = new Date(ts);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      dayCounts[key] = (dayCounts[key] ?? 0) + 1;
    }
    const activityData = Object.entries(dayCounts)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    const now = Date.now();
    const weeklyActivity: Array<{ weekLabel: string; count: number }> = [];
    for (let i = 11; i >= 0; i--) {
      const weekStart = now - (i + 1) * 7 * 24 * 60 * 60 * 1000;
      const weekEnd = now - i * 7 * 24 * 60 * 60 * 1000;
      const count = allTimestamps.filter(
        (ts) => ts >= weekStart && ts < weekEnd,
      ).length;
      const startDate = new Date(weekStart);
      const label = `${startDate.getMonth() + 1}/${startDate.getDate()}`;
      weeklyActivity.push({ weekLabel: label, count });
    }

    const vocabularyByLevel = Object.entries(vocabByLevel)
      .map(([level, data]) => ({ level, ...data }))
      .sort(
        (a, b) =>
          (CEFR_ORDER as ReadonlyArray<string>).indexOf(a.level) -
          (CEFR_ORDER as ReadonlyArray<string>).indexOf(b.level),
      );

    return {
      summary: {
        totalWordsLearned,
        coursesCompleted,
        coursesInProgress,
        totalVocabularyClicked,
        totalVocabMastered,
        totalVocabShaky,
        totalVocabTracked,
      },
      quizAccuracyByType: quizAccuracy,
      vocabularyByLevel,
      activityData,
      weeklyActivity,
    };
  },
});

/**
 * Returns 8 weeks of weekly trend data for admin stat cards
 */
export const getAdminTrends = query({
  args: {},
  handler: async (ctx) => {
    const userId = await auth.getUserId(ctx);
    if (!userId) return null;

    const user = await ctx.db.get(userId);
    if (user?.role !== "admin") return null;

    const WEEKS = 8;
    const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
    const now = Date.now();

    const weekStarts = Array.from(
      { length: WEEKS },
      (_, i) => now - (WEEKS - i) * WEEK_MS,
    );

    const countByWeek = (timestamps: number[]) =>
      weekStarts.map((start, i) => {
        const end = i < WEEKS - 1 ? weekStarts[i + 1] : now + 1;
        return timestamps.filter((ts) => ts >= start && ts < end).length;
      });

    const [courses, paths, userCourses, userPaths] = await Promise.all([
      ctx.db
        .query("courses")
        .filter((q) => q.eq(q.field("isPublic"), true))
        .collect(),
      ctx.db.query("learningPaths").collect(),
      ctx.db.query("userCourses").collect(),
      ctx.db.query("userPaths").collect(),
    ]);

    return {
      courseTrend: countByWeek(courses.map((c) => c._creationTime)),
      pathTrend: countByWeek(paths.map((p) => p._creationTime)),
      enrollmentTrend: countByWeek([
        ...userCourses.map((uc) => uc.addedAt),
        ...userPaths.map((up) => up.addedAt),
      ]),
    };
  },
});
