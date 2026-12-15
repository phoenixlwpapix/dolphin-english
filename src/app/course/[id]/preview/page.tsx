"use client";

import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Header } from "@/components/layout";
import {
  Button,
  Card,
  CardContent,
  ChevronLeftIcon,
  ClockIcon,
  CheckCircleIcon,
  BookOpenIcon,
  BookAIcon,
  PuzzleIcon,
  ClipboardListIcon,
  SparklesIcon,
  TrashIcon,
  ConfirmModal,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { DIFFICULTY_CONFIG, MODULE_TIMES } from "@/lib/constants";
import { useState } from "react";

export default function CoursePreviewPage() {
  const params = useParams();
  const router = useRouter();
  const { t, language } = useI18n();
  const courseId = params.id as Id<"courses">;
  const [isJoining, setIsJoining] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const preview = useQuery(api.courses.getPreview, { id: courseId });
  const isJoined = useQuery(api.userCourses.isJoined, { courseId });
  const currentUser = useQuery(api.users.getCurrentUser);
  const addCourse = useMutation(api.userCourses.addCourse);
  const deleteCourse = useMutation(api.courses.remove);

  const isLoading = preview === undefined;
  const isAuthor =
    currentUser && preview?.authorId === currentUser._id.toString();

  const handleJoinCourse = async () => {
    setIsJoining(true);
    try {
      await addCourse({ courseId });
      router.push(`/course/${courseId}`);
    } catch {
      setIsJoining(false);
    }
  };

  const handleGoToLearning = () => {
    router.push(`/course/${courseId}`);
  };

  const handleDeleteCourse = async () => {
    setIsDeleting(true);
    try {
      await deleteCourse({ id: courseId });
      router.push("/");
    } catch (error) {
      console.error("Failed to delete course:", error);
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent" />
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <Card className="py-16 text-center">
            <CardContent>
              <h2 className="text-xl font-semibold text-foreground mb-2">
                {t.common.error}
              </h2>
              <p className="text-muted-foreground mb-4">
                {language === "zh"
                  ? "课程不存在或已被删除"
                  : "Course not found or has been deleted"}
              </p>
              <Button onClick={() => router.push("/")}>{t.common.back}</Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const difficultyKey = preview.difficulty as keyof typeof DIFFICULTY_CONFIG;
  const difficultyConfig = DIFFICULTY_CONFIG[difficultyKey];
  const badgeStyle = difficultyConfig
    ? `${difficultyConfig.color} border border-current/20`
    : "text-muted-foreground bg-muted border-border";

  const totalMinutes = MODULE_TIMES.reduce((a, b) => a + b, 0);
  const isV2 = (preview.schemaVersion ?? 1) >= 2;
  const remainingVocabCount = Math.max(
    0,
    (preview.vocabCount ?? 0) - (preview.vocabPreview?.length ?? 0),
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-4 py-8 mt-4">
        <div className="max-w-3xl mx-auto">
          <Card className="overflow-hidden">
            {/* Header section */}
            <div className="bg-primary-50 dark:bg-primary-900/20 p-6 md:p-8 border-b border-border">
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3 mb-4 group text-muted-foreground hover:text-foreground font-medium transition-colors"
                onClick={() => router.push("/")}
              >
                <ChevronLeftIcon className="w-5 h-5 mr-1.5 transition-transform duration-200 group-hover:-translate-x-1" />
                {t.common.back}
              </Button>

              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex-1 min-w-0">
                  <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight mb-3">
                    {preview.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-md text-sm font-bold tracking-wide border ${badgeStyle}`}
                    >
                      {preview.difficulty}
                    </span>
                    {isV2 && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-bold bg-accent/10 text-accent border border-accent/20">
                        <SparklesIcon className="w-3.5 h-3.5" />
                        {t.course.petReadyTag}
                      </span>
                    )}
                    {isJoined && (
                      <span className="px-3 py-1 rounded-md text-sm font-medium bg-success/10 text-success border border-success/20 flex items-center gap-1.5">
                        <CheckCircleIcon className="w-4 h-4" />
                        {t.course.joined}
                      </span>
                    )}
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <BookOpenIcon className="w-4 h-4" />
                      <span>
                        {preview.wordCount} {t.course.words}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <ClockIcon className="w-4 h-4" />
                      <span>
                        {totalMinutes} {t.course.minutes}
                      </span>
                    </div>
                  </div>
                </div>

                {isAuthor && (
                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                    title={t.common.deleteCourse}
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            <CardContent className="p-6 md:p-8 space-y-8">
              {/* PET Vocab & Practice Overview */}
              {(preview.vocabCount > 0 ||
                preview.clozeBlankCount > 0 ||
                preview.readingQuizCount > 0) && (
                <section className="space-y-4">
                  <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                    <SparklesIcon className="w-5 h-5 text-accent" />
                    {t.course.whatYouWillMaster}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border">
                      <div className="w-9 h-9 rounded-lg bg-accent/10 text-accent flex items-center justify-center shrink-0">
                        <BookAIcon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {t.course.coreVocabCount.replace(
                          "{count}",
                          String(preview.vocabCount),
                        )}
                      </span>
                    </div>

                    {preview.clozeBlankCount > 0 && (
                      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border">
                        <div className="w-9 h-9 rounded-lg bg-success/10 text-success flex items-center justify-center shrink-0">
                          <PuzzleIcon className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-semibold text-foreground">
                          {t.course.clozeBlanksCount.replace(
                            "{count}",
                            String(preview.clozeBlankCount),
                          )}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-surface border border-border">
                      <div className="w-9 h-9 rounded-lg bg-info/10 text-info flex items-center justify-center shrink-0">
                        <ClipboardListIcon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        {t.course.readingQuestionsCount.replace(
                          "{count}",
                          String(preview.readingQuizCount),
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Target Vocab Preview Chips */}
                  {preview.vocabPreview && preview.vocabPreview.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {t.course.vocabPreviewTitle}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {preview.vocabPreview.map((v) => (
                          <span
                            key={v.word}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/60 border border-border text-sm"
                          >
                            <span className="font-semibold text-foreground">
                              {v.word}
                            </span>
                            {language === "zh" && v.definitionCN && (
                              <span className="text-xs text-muted-foreground">
                                {v.definitionCN}
                              </span>
                            )}
                            {v.cefrLevel && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent/10 text-accent">
                                {v.cefrLevel}
                              </span>
                            )}
                          </span>
                        ))}
                        {remainingVocabCount > 0 && (
                          <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-semibold">
                            {t.course.moreWords.replace(
                              "{count}",
                              String(remainingVocabCount),
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </section>
              )}

              {/* Learning Objectives */}
              {preview.learningObjectives.length > 0 && (
                <section>
                  <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                    <CheckCircleIcon className="w-5 h-5 text-accent" />
                    {t.warmup.goalsTitle}
                  </h2>
                  <ul className="space-y-3">
                    {preview.learningObjectives.map((objective, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 text-foreground"
                      >
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent/15 text-accent text-xs font-bold flex items-center justify-center mt-0.5">
                          {index + 1}
                        </span>
                        <span className="leading-relaxed">
                          {language === "zh" ? objective.zh : objective.en}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Content Preview */}
              <section>
                <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                  <BookOpenIcon className="w-5 h-5 text-accent" />
                  {t.course.articlePreview}
                </h2>
                <div className="bg-muted/30 rounded-lg p-4 md:p-6">
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {preview.contentPreview}
                  </p>
                </div>
              </section>

              {/* Action buttons */}
              <div className="pt-6 border-t border-border/50">
                <div className="flex justify-center">
                  {!currentUser ? (
                    <p className="text-muted-foreground">
                      {t.course.pleaseSignIn}
                    </p>
                  ) : isJoined ? (
                    <Button size="lg" onClick={handleGoToLearning}>
                      {t.course.startLearning}
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      onClick={handleJoinCourse}
                      isLoading={isJoining}
                    >
                      {t.course.joinCourse}
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={handleDeleteCourse}
        title={t.common.deleteCourse}
        description={
          language === "zh"
            ? "确定要删除这个公开课程吗？此操作将从所有用户的课程列表中移除该课程。"
            : "Are you sure you want to delete this public course? This will remove it from all users' course lists."
        }
        confirmText={t.common.confirm}
        cancelText={t.common.cancel}
        variant="destructive"
        isLoading={isDeleting}
      />
    </div>
  );
}
