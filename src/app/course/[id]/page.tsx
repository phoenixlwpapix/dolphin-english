"use client";

import { useState, useEffect, useCallback } from "react";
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
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      </div>
    );
  }

  if (!course || !course.analyzedData) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card className="py-16 text-center">
            <h2 className="text-xl font-semibold text-foreground mb-2">
              Course not ready
            </h2>
            <p className="text-muted-foreground mb-4">
              The course could not be loaded or is still being analyzed.
            </p>
            <Button onClick={() => router.push("/")}>{t.common.back}</Button>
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

  return (
    <div className="min-h-screen bg-background pb-20">
      <Header />

      <main className="container mx-auto px-4 py-8 mt-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sidebar (Desktop) */}
          <div className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24 space-y-6">
              <Card padding="lg" className="space-y-6">
                <div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-3 mb-4 group text-muted-foreground hover:text-foreground font-medium transition-colors"
                    onClick={() => router.push("/")}
                  >
                    <ChevronLeftIcon className="w-5 h-5 mr-1.5 transition-transform duration-200 group-hover:-translate-x-1" />
                    {t.common.back}
                  </Button>

                  <h1 className="text-xl font-bold text-foreground mb-3 leading-tight">
                    {course.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-4">
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${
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
                      className={`px-2 py-0.5 rounded-full font-semibold ${
                        isV2
                          ? "bg-success/15 text-success"
                          : "bg-warning/15 text-warning"
                      }`}
                    >
                      {isV2 ? t.upgrade.badgeV2 : t.upgrade.badgeV1}
                    </span>
                    <span className="flex items-center">
                      <ClockIcon className="w-3 h-3 mr-1" />
                      {MODULE_TIMES.reduce((a, b) => a + b, 0)}{" "}
                      {t.course.minutes}
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {course.wordCount} {t.course.words}
                  </div>
                </div>

                <div className="border-t border-border/50 pt-6">
                  <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4 pl-1">
                    {t.course.courseProgress}
                  </h3>
                  <ModuleSteps
                    currentModule={currentModule}
                    completedModules={completedModules}
                    totalModules={TOTAL_MODULES}
                    moduleNames={moduleNames}
                    moduleTimes={MODULE_TIMES}
                    onModuleClick={handleModuleClick}
                    orientation="vertical"
                  />
                </div>

                <div className="border-t border-border/50 pt-6 space-y-3">
                  {hasProgress && (
                    <Button
                      variant="secondary"
                      className="w-full justify-center"
                      onClick={handleRestart}
                    >
                      <RotateCwIcon className="w-4 h-4 mr-2" />
                      {t.common.restart}
                    </Button>
                  )}

                  {course.isPublic ? (
                    <Button
                      variant="danger"
                      className="w-full justify-center"
                      onClick={handleRemove}
                    >
                      <CircleMinusIcon className="w-4 h-4 mr-2" />
                      {t.common.removeCourse}
                    </Button>
                  ) : (
                    <Button
                      variant="danger"
                      className="w-full justify-center"
                      onClick={handleDelete}
                    >
                      <TrashIcon className="w-4 h-4 mr-2" />
                      {t.common.deleteCourse}
                    </Button>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="col-span-1 lg:col-span-9">
            {/* Mobile Header (Hidden on Desktop) */}
            <div className="lg:hidden mb-6">
              <div className="flex items-center justify-between mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-2"
                  onClick={() => router.push("/")}
                >
                  <ChevronLeftIcon className="w-5 h-5" />
                </Button>
                <h1 className="text-lg font-bold text-foreground text-center flex-1 mx-2 truncate">
                  {course.title}
                </h1>
                <div className="flex items-center gap-1">
                  {hasProgress && (
                    <Button variant="ghost" size="sm" onClick={handleRestart}>
                      <RotateCwIcon className="w-5 h-5" />
                    </Button>
                  )}
                  {course.isPublic ? (
                    <Button variant="danger" size="sm" onClick={handleRemove}>
                      <CircleMinusIcon className="w-5 h-5" />
                    </Button>
                  ) : (
                    <Button variant="danger" size="sm" onClick={handleDelete}>
                      <TrashIcon className="w-5 h-5" />
                    </Button>
                  )}
                </div>
              </div>

              <Card padding="md" className="mb-6">
                <ModuleSteps
                  currentModule={currentModule}
                  completedModules={completedModules}
                  totalModules={TOTAL_MODULES}
                  moduleNames={moduleNames}
                  onModuleClick={handleModuleClick}
                  orientation="horizontal"
                />
              </Card>
            </div>

            {/* Upgrade Status Notice */}
            {upgradeNotice && (
              <div
                className={`mb-5 rounded-xl border p-4 flex items-center justify-between gap-3 ${
                  upgradeNotice.kind === "success"
                    ? "bg-success/10 border-success/35 text-success"
                    : "bg-error/10 border-error/35 text-error"
                }`}
              >
                <div className="flex items-center gap-2.5 text-sm font-medium">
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
                  className="p-1 rounded-lg hover:bg-muted/60 transition-colors cursor-pointer"
                  aria-label={t.reading.closePopover}
                >
                  <XIcon className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Legacy V1 Upgrade Banner (for author or admin) */}
            {!isV2 && canUpgrade && (
              <div className="mb-6 rounded-xl bg-card border border-warning/45 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-warning/15 flex items-center justify-center shrink-0">
                    <SparklesIcon className="w-5 h-5 text-warning" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-warning/15 text-warning">
                        {t.upgrade.badgeV1}
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-foreground">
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
          </div>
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
