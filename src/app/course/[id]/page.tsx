"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Header } from "@/components/layout";
import {
  Button,
  Card,
  ModuleSteps,
  ConfirmModal,
  ChevronLeftIcon,
  ClockIcon,
  RotateCwIcon,
  TrashIcon,
  CircleMinusIcon,
  SparklesIcon,
  RefreshCwIcon,
  CheckCircleIcon,
  AlertTriangleIcon,
  XIcon,
  CompassIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import type { Id } from "../../../../convex/_generated/dataModel";
import {
  TOTAL_MODULES,
  MODULE_TIMES,
  DIFFICULTY_CONFIG,
} from "@/lib/constants";
import {
  isV2Analysis,
  type ClozeResult,
  type VocabContextResult,
  type VocabMasteryStatus,
} from "@/lib/schemas";
import {
  VocabWarmup,
  GuidedReading,
  PetVocabCloze,
  PetReadingQuiz,
  VocabRecallReview,
} from "@/components/modules";

type ConfirmModalType = "restart" | "delete" | "remove" | "upgrade";

export default function CoursePage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useI18n();
  const courseId = params.id as Id<"courses">;

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    type: ConfirmModalType | null;
  }>({ isOpen: false, type: null });

  const [isActionLoading, setIsActionLoading] = useState(false);
  const [upgradeNotice, setUpgradeNotice] = useState<{
    kind: "success" | "error";
    message: string;
  } | null>(null);

  const course = useQuery(api.courses.get, { id: courseId });
  const progress = useQuery(api.progress.get, { courseId });
  const currentUser = useQuery(api.users.getCurrentUser);

  const completeModuleMutation = useMutation(api.progress.completeModule);
  const resetProgressMutation = useMutation(api.progress.reset);
  const updateCurrentModuleMutation = useMutation(
    api.progress.updateCurrentModule,
  );
  const createProgressMutation = useMutation(api.progress.create);
  const updateVocabStateMutation = useMutation(api.progress.updateVocabState);
  const recordVocabularyClickMutation = useMutation(
    api.progress.recordVocabularyClick,
  );
  const saveClozeResultsMutation = useMutation(api.progress.saveClozeResults);
  const saveVocabContextResultsMutation = useMutation(
    api.progress.saveVocabContextResults,
  );
  const saveQuizResultsMutation = useMutation(api.progress.saveQuizResults);
  const updateAnalysisMutation = useMutation(api.courses.updateAnalysis);
  const deleteCourseMutation = useMutation(api.courses.remove);
  const removeCourseMutation = useMutation(api.userCourses.removeCourse);

  // Auto-create progress record if none exists
  useEffect(() => {
    if (course !== undefined && course !== null && progress === null) {
      createProgressMutation({ courseId });
    }
  }, [course, progress, courseId, createProgressMutation]);

  const moduleNames = [
    t.modules.warmup,
    t.modules.reading,
    t.modules.cloze,
    t.modules.comprehension,
    t.modules.recall,
  ];

  const isLoading = course === undefined || progress === undefined;

  const handleModuleComplete = useCallback(
    async (moduleNumber: number) => {
      await completeModuleMutation({ courseId, moduleNumber });
    },
    [completeModuleMutation, courseId],
  );

  const handleUpdateVocabState = useCallback(
    async (word: string, status: VocabMasteryStatus) => {
      await updateVocabStateMutation({ courseId, word, status });
    },
    [updateVocabStateMutation, courseId],
  );

  const handleVocabClick = useCallback(
    async (word: string) => {
      await recordVocabularyClickMutation({ courseId, word });
    },
    [recordVocabularyClickMutation, courseId],
  );

  const handleSaveClozeResults = useCallback(
    async (results: ClozeResult[]) => {
      await saveClozeResultsMutation({ courseId, results });
    },
    [saveClozeResultsMutation, courseId],
  );

  const handleSaveVocabContextResults = useCallback(
    async (results: VocabContextResult[]) => {
      await saveVocabContextResultsMutation({ courseId, results });
    },
    [saveVocabContextResultsMutation, courseId],
  );

  const handleSaveQuizResults = useCallback(
    async (
      results: Array<{
        questionId: string;
        selectedAnswer: number;
        isCorrect: boolean;
      }>,
    ) => {
      await saveQuizResultsMutation({ courseId, results });
    },
    [saveQuizResultsMutation, courseId],
  );

  function handleRestart() {
    setConfirmState({ isOpen: true, type: "restart" });
  }

  function handleDelete() {
    setConfirmState({ isOpen: true, type: "delete" });
  }

  function handleRemove() {
    setConfirmState({ isOpen: true, type: "remove" });
  }

  function handleRequestUpgrade() {
    setUpgradeNotice(null);
    setConfirmState({ isOpen: true, type: "upgrade" });
  }

  async function handleConfirm() {
    if (!confirmState.type) return;

    setIsActionLoading(true);
    try {
      if (confirmState.type === "restart") {
        await resetProgressMutation({ courseId });
        setConfirmState({ isOpen: false, type: null });
      } else if (confirmState.type === "delete") {
        await deleteCourseMutation({ id: courseId });
        router.push("/");
      } else if (confirmState.type === "remove") {
        await removeCourseMutation({ courseId });
        router.push("/");
      } else if (confirmState.type === "upgrade" && course) {
        setUpgradeNotice(null);
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: course.content,
            difficulty: course.difficulty,
            isPublic: course.isPublic,
          }),
        });

        const result = await response.json();
        if (!response.ok || !result?.analyzedData) {
          throw new Error(result?.error || t.upgrade.upgradeError);
        }

        await updateAnalysisMutation({
          id: course._id,
          analyzedData: result.analyzedData,
          resetProgress: true,
        });

        setConfirmState({ isOpen: false, type: null });
        setUpgradeNotice({
          kind: "success",
          message: t.upgrade.upgradeSuccess,
        });
      }
    } catch (error) {
      console.error("Action failed:", error);
      if (confirmState.type === "upgrade") {
        setConfirmState({ isOpen: false, type: null });
        setUpgradeNotice({
          kind: "error",
          message:
            error instanceof Error && error.message
              ? error.message
              : t.upgrade.upgradeError,
        });
      }
    } finally {
      setIsActionLoading(false);
    }
  }

  function handleModuleClick(moduleNumber: number) {
    if (progress) {
      const validCompleted = progress.completedModules.filter(
        (m) => m >= 1 && m <= TOTAL_MODULES,
      );
      const maxCompleted =
        validCompleted.length > 0 ? Math.max(...validCompleted) : 0;
      const maxReachedModule = Math.min(TOTAL_MODULES, maxCompleted + 1);

      if (moduleNumber >= 1 && moduleNumber <= maxReachedModule) {
        updateCurrentModuleMutation({ courseId, moduleNumber });
      }
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-accent/25 border-t-accent" />
      </div>
    );
  }

  if (!course || !course.analyzedData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto max-w-3xl px-4 py-10">
          <Card className="py-16 text-center space-y-4">
            <h2 className="text-xl font-bold text-foreground">
              Course not ready
            </h2>
            <p className="text-muted-foreground">
              The course could not be loaded or is still being analyzed.
            </p>
            <div>
              <Button onClick={() => router.push("/")}>{t.common.back}</Button>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  const currentModule = Math.min(
    Math.max(progress?.currentModule ?? 1, 1),
    TOTAL_MODULES,
  );
  const completedModules = progress?.completedModules ?? [];
  const vocabStates = progress?.vocabStates ?? [];
  const vocabularyClicks = progress?.vocabularyClicks ?? [];
  const hasProgress =
    (progress?.currentModule ?? 1) > 1 || completedModules.length > 0;

  const isV2 = isV2Analysis(course.analyzedData);
  const canUpgrade = Boolean(
    currentUser &&
      (currentUser.role === "admin" ||
        course.authorId === currentUser._id.toString()),
  );

  const confirmTitle =
    confirmState.type === "restart"
      ? t.common.restart
      : confirmState.type === "remove"
        ? t.common.removeCourse
        : confirmState.type === "upgrade"
          ? t.upgrade.confirmTitle
          : t.common.delete;

  const confirmDescription =
    confirmState.type === "restart"
      ? t.common.restartConfirm
      : confirmState.type === "remove"
        ? t.common.removeConfirm
        : confirmState.type === "upgrade"
          ? t.upgrade.confirmDesc
          : t.common.deleteConfirm;

  const confirmButtonText =
    confirmState.type === "upgrade"
      ? isActionLoading
        ? t.upgrade.upgrading
        : t.upgrade.upgradeButton
      : t.common.confirm;

  const totalMinutes = MODULE_TIMES.reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />

      <main className="container mx-auto max-w-5xl px-4 py-6 sm:py-8 space-y-6">
        {/* Ocean Adventure Quest Header */}
        <section className="bg-card border-2 border-border border-b-4 rounded-2xl p-4 sm:p-5 space-y-5">
          {/* Top bar: Back, Buddy + Title + Meta, Utility Actions */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5 min-w-0">
              <button
                type="button"
                onClick={() => router.push("/")}
                aria-label={t.common.back}
                className="btn-tactile inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-surface border-2 border-border text-sm font-semibold text-foreground hover:border-accent/50 hover:text-accent shrink-0 cursor-pointer"
              >
                <ChevronLeftIcon className="w-4 h-4" />
                <span className="hidden sm:inline">{t.common.back}</span>
              </button>

              <div className="w-12 h-12 rounded-2xl bg-tint-blue border-2 border-accent/25 flex items-center justify-center shrink-0 overflow-hidden p-1">
                <Image
                  src="/dolphin-logo-2.png"
                  alt="Dolphin buddy"
                  width={44}
                  height={44}
                  className="w-10 h-10 object-contain"
                />
              </div>

              <div className="min-w-0 space-y-1">
                <h1 className="text-lg sm:text-xl font-extrabold text-foreground leading-tight truncate">
                  {course.title}
                </h1>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      (
                        DIFFICULTY_CONFIG[
                          course.difficulty as keyof typeof DIFFICULTY_CONFIG
                        ] ?? DIFFICULTY_CONFIG.B1
                      ).color
                    }`}
                  >
                    {course.difficulty}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      isV2
                        ? "bg-tint-mint text-mint border border-mint/30"
                        : "bg-tint-sun text-sun border border-sun/35"
                    }`}
                  >
                    {isV2 ? t.upgrade.badgeV2 : t.upgrade.badgeV1}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tint-blue text-accent font-bold">
                    <CompassIcon className="w-3 h-3" />
                    {t.playful.stationProgress
                      .replace("{current}", String(currentModule))
                      .replace("{total}", String(TOTAL_MODULES))}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1 text-muted-foreground font-medium">
                    <ClockIcon className="w-3.5 h-3.5" />
                    {totalMinutes} {t.course.minutes} · {course.wordCount}{" "}
                    {t.course.words}
                  </span>
                </div>
              </div>
            </div>

            {/* Clean Reset / Remove / Delete Actions */}
            <div className="flex items-center gap-2 self-end md:self-center shrink-0">
              {hasProgress && (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-surface border-2 border-border text-xs font-bold text-foreground hover:border-accent/50 hover:text-accent cursor-pointer"
                >
                  <RotateCwIcon className="w-3.5 h-3.5" />
                  <span>{t.common.restart}</span>
                </button>
              )}

              {course.isPublic ? (
                <button
                  type="button"
                  onClick={handleRemove}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-tint-coral border-2 border-coral/40 text-xs font-bold text-coral hover:bg-coral hover:text-white cursor-pointer"
                >
                  <CircleMinusIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {t.common.removeCourse}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-tint-coral border-2 border-coral/40 text-xs font-bold text-coral hover:bg-coral hover:text-white cursor-pointer"
                >
                  <TrashIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {t.common.deleteCourse}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 5-Station Ocean Adventure Track */}
          <div className="pt-4 border-t-2 border-border/60">
            <ModuleSteps
              currentModule={currentModule}
              completedModules={completedModules}
              totalModules={TOTAL_MODULES}
              moduleNames={moduleNames}
              moduleTimes={MODULE_TIMES}
              onModuleClick={handleModuleClick}
              orientation="horizontal"
            />
          </div>
        </section>

        {/* Upgrade Status Notice */}
        {upgradeNotice && (
          <div
            className={`rounded-2xl border-2 border-b-4 p-4 flex items-center justify-between gap-3 ${
              upgradeNotice.kind === "success"
                ? "bg-tint-mint border-mint/45 text-mint"
                : "bg-tint-coral border-coral/45 text-coral"
            }`}
          >
            <div className="flex items-center gap-2.5 text-sm font-bold">
              {upgradeNotice.kind === "success" ? (
                <CheckCircleIcon className="w-5 h-5 shrink-0" />
              ) : (
                <AlertTriangleIcon className="w-5 h-5 shrink-0" />
              )}
              <span>{upgradeNotice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setUpgradeNotice(null)}
              className="p-1.5 rounded-lg hover:bg-card/60 transition-colors cursor-pointer"
              aria-label={t.reading.closePopover}
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Legacy V1 Upgrade Banner (for author or admin) */}
        {!isV2 && canUpgrade && (
          <div className="rounded-2xl bg-tint-sun bg-ocean-dots border-2 border-sun/45 border-b-4 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-2xl bg-card border-2 border-sun/40 flex items-center justify-center shrink-0">
                <SparklesIcon className="w-5 h-5 text-sun" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-card text-sun border border-sun/40">
                    {t.upgrade.badgeV1}
                  </span>
                  <h3 className="text-sm sm:text-base font-extrabold text-foreground">
                    {t.upgrade.bannerTitle}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {t.upgrade.bannerDesc}
                </p>
              </div>
            </div>
            <Button
              size="sm"
              onClick={handleRequestUpgrade}
              className="shrink-0"
            >
              <RefreshCwIcon className="w-4 h-4" />
              {t.upgrade.upgradeButton}
            </Button>
          </div>
        )}

        {/* Active Module Content (5-Module PET Vocab Mastery Flow) */}
        <div className="w-full">
          {currentModule === 1 && (
            <VocabWarmup
              objectives={course.analyzedData.learningObjectives}
              vocabulary={course.analyzedData.vocabulary}
              vocabStates={vocabStates}
              onUpdateVocabState={handleUpdateVocabState}
              onComplete={() => handleModuleComplete(1)}
            />
          )}
          {currentModule === 2 && (
            <GuidedReading
              content={course.content}
              vocabulary={course.analyzedData.vocabulary}
              vocabStates={vocabStates}
              vocabularyClicks={vocabularyClicks}
              onVocabClick={handleVocabClick}
              onUpdateVocabState={handleUpdateVocabState}
              onComplete={() => handleModuleComplete(2)}
            />
          )}
          {currentModule === 3 && (
            <PetVocabCloze
              analyzedData={course.analyzedData}
              articleContent={course.content}
              canUpgrade={canUpgrade}
              onRequestUpgrade={handleRequestUpgrade}
              onSaveClozeResults={handleSaveClozeResults}
              onSaveVocabContextResults={handleSaveVocabContextResults}
              onComplete={() => handleModuleComplete(3)}
            />
          )}
          {currentModule === 4 && (
            <PetReadingQuiz
              questions={course.analyzedData.quizQuestions}
              articleContent={course.content}
              onSaveQuizResults={handleSaveQuizResults}
              onComplete={() => handleModuleComplete(4)}
            />
          )}
          {currentModule === 5 && (
            <VocabRecallReview
              vocabulary={course.analyzedData.vocabulary}
              vocabStates={vocabStates}
              retellPrompts={course.analyzedData.retellPrompts}
              dolphinSummary={course.analyzedData.dolphinSummary}
              dolphinSummaryEN={course.analyzedData.dolphinSummaryEN}
              articleContent={course.content}
              clozeResults={progress?.clozeResults}
              quizResults={progress?.quizResults}
              onUpdateVocabState={handleUpdateVocabState}
              onComplete={() => handleModuleComplete(5)}
              onPracticeShaky={() => router.push("/?tab=vocab")}
              onBackToHome={() => router.push("/")}
            />
          )}
        </div>
      </main>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() =>
          !isActionLoading && setConfirmState({ isOpen: false, type: null })
        }
        onConfirm={handleConfirm}
        title={confirmTitle}
        description={confirmDescription}
        confirmText={confirmButtonText}
        cancelText={t.common.cancel}
        variant={
          confirmState.type === "delete" || confirmState.type === "remove"
            ? "destructive"
            : "default"
        }
        isLoading={isActionLoading}
      />
    </div>
  );
}
