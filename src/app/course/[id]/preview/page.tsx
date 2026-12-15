"use client";

import { useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Header } from "@/components/layout";
import {
  ArrowRightIcon,
  BookAIcon,
  BookOpenIcon,
  Button,
  CheckCircleIcon,
  ChevronLeftIcon,
  ClipboardListIcon,
  ClockIcon,
  ConfirmModal,
  MascotBuddy,
  PuzzleIcon,
  RocketIcon,
  SparklesIcon,
  StarIcon,
  TrashIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import type { Id } from "../../../../../convex/_generated/dataModel";
import { DIFFICULTY_CONFIG, MODULE_TIMES } from "@/lib/constants";

function getCefrCrestClasses(difficulty: string): {
  pill: string;
  dot: string;
} {
  const normalized = difficulty.toUpperCase();
  if (normalized.startsWith("A")) {
    return {
      pill: "bg-tint-mint border-mint/50 text-foreground",
      dot: "bg-mint",
    };
  }
  if (normalized === "B1" || normalized === "B1+") {
    return {
      pill: "bg-tint-blue border-accent/50 text-foreground",
      dot: "bg-accent",
    };
  }
  if (normalized.startsWith("B2")) {
    return {
      pill: "bg-tint-sun border-sun/55 text-foreground",
      dot: "bg-sun",
    };
  }
  return {
    pill: "bg-tint-coral border-coral/50 text-foreground",
    dot: "bg-coral",
  };
}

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
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-accent/20 border-t-accent" />
      </div>
    );
  }

  if (!preview) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-12 max-w-2xl">
          <div className="card-playful p-10 flex flex-col items-center text-center">
            <MascotBuddy
              variant="mascot"
              size="md"
              title={t.common.error}
              message={
                language === "zh"
                  ? "课程不存在或已被删除"
                  : "Course not found or has been deleted"
              }
              className="flex-col sm:flex-row"
            />
            <Button
              onClick={() => router.push("/")}
              className="btn-tactile mt-6 rounded-xl font-bold"
            >
              {t.common.back}
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const difficultyKey = preview.difficulty as keyof typeof DIFFICULTY_CONFIG;
  const difficultyConfig = DIFFICULTY_CONFIG[difficultyKey];
  const cefrCrest = getCefrCrestClasses(preview.difficulty);

  const totalMinutes = MODULE_TIMES.reduce((a, b) => a + b, 0);
  const isV2 = (preview.schemaVersion ?? 1) >= 2;
  const remainingVocabCount = Math.max(
    0,
    (preview.vocabCount ?? 0) - (preview.vocabPreview?.length ?? 0),
  );

  return (
    <div className="min-h-screen bg-background pb-14">
      <Header />

      <main className="container mx-auto px-4 py-8 mt-2">
        <div className="max-w-3xl mx-auto">
          <div className="card-playful overflow-hidden">
            {/* Sunlit Ocean-Dot Mission Briefing Banner */}
            <div className="bg-tint-blue bg-ocean-dots border-b-2 border-border p-6 md:p-8">
              <div className="mb-5 flex items-center justify-between gap-3">
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-2 group rounded-xl bg-card/85 border border-border text-foreground hover:border-accent/50 hover:bg-card font-bold transition-colors"
                  onClick={() => router.push("/")}
                >
                  <ChevronLeftIcon className="w-4 h-4 mr-1 transition-transform duration-200 group-hover:-translate-x-0.5" />
                  {t.common.back}
                </Button>

                {isAuthor && (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="p-2 rounded-xl bg-card/85 border border-border text-muted-foreground hover:text-destructive hover:border-coral/50 hover:bg-tint-coral transition-colors cursor-pointer"
                    title={t.common.deleteCourse}
                  >
                    <TrashIcon className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                {/* Sunlit Mascot Emblem */}
                <div className="relative h-24 w-24 sm:h-32 sm:w-32 shrink-0 rounded-2xl bg-tint-sun border-2 border-sun/45 border-b-4 p-2 shadow-sm">
                  <Image
                    src="/dolphin-1-mascot.png"
                    alt="Dolphin English mascot"
                    fill
                    sizes="128px"
                    className="object-contain p-1"
                    priority
                  />
                </div>

                {/* Crest, Title & Specs */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border-2 ${cefrCrest.pill}`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${cefrCrest.dot}`}
                      />
                      {preview.difficulty}
                      {difficultyConfig?.label
                        ? ` · ${difficultyConfig.label}`
                        : ""}
                    </span>

                    {isV2 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-card text-accent border-2 border-accent/35">
                        <SparklesIcon className="w-3.5 h-3.5" />
                        {t.course.petReadyTag}
                      </span>
                    )}

                    {isJoined && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-tint-mint text-foreground border-2 border-mint/45">
                        <CheckCircleIcon className="w-3.5 h-3.5 text-mint" />
                        {t.course.joined}
                      </span>
                    )}
                  </div>

                  <h1 className="text-2xl md:text-3xl font-extrabold text-foreground leading-tight">
                    {preview.title}
                  </h1>

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-xs sm:text-sm font-bold text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-card border border-border px-3 py-1 text-foreground">
                      <BookOpenIcon className="w-4 h-4 text-accent" />
                      {preview.wordCount} {t.course.words}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-card border border-border px-3 py-1 text-foreground">
                      <ClockIcon className="w-4 h-4 text-sun" />
                      {totalMinutes} {t.course.minutes}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-8">
              {/* 3 Colorful Tactile Stat Tiles + Vocab Teaser */}
              {(preview.vocabCount > 0 ||
                preview.clozeBlankCount > 0 ||
                preview.readingQuizCount > 0) && (
                <section className="space-y-4">
                  <h2 className="text-lg font-extrabold text-foreground flex items-center gap-2">
                    <SparklesIcon className="w-5 h-5 text-accent" />
                    {t.course.whatYouWillMaster}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                    {/* Tile 1: Core Vocab (Mint) */}
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-tint-mint border-2 border-mint/35 border-b-4">
                      <div className="w-10 h-10 rounded-xl bg-card border-2 border-mint/40 text-mint flex items-center justify-center shrink-0">
                        <BookAIcon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-extrabold text-foreground leading-snug">
                        {t.course.coreVocabCount.replace(
                          "{count}",
                          String(preview.vocabCount),
                        )}
                      </span>
                    </div>

                    {/* Tile 2: Cloze Blanks (Coral) */}
                    {preview.clozeBlankCount > 0 && (
                      <div className="flex items-center gap-3 p-4 rounded-2xl bg-tint-coral border-2 border-coral/35 border-b-4">
                        <div className="w-10 h-10 rounded-xl bg-card border-2 border-coral/40 text-coral flex items-center justify-center shrink-0">
                          <PuzzleIcon className="w-5 h-5" />
                        </div>
                        <span className="text-sm font-extrabold text-foreground leading-snug">
                          {t.course.clozeBlanksCount.replace(
                            "{count}",
                            String(preview.clozeBlankCount),
                          )}
                        </span>
                      </div>
                    )}

                    {/* Tile 3: Reading Challenges (Sun) */}
                    <div className="flex items-center gap-3 p-4 rounded-2xl bg-tint-sun border-2 border-sun/45 border-b-4">
                      <div className="w-10 h-10 rounded-xl bg-card border-2 border-sun/45 text-sun flex items-center justify-center shrink-0">
                        <ClipboardListIcon className="w-5 h-5" />
                      </div>
                      <span className="text-sm font-extrabold text-foreground leading-snug">
                        {t.course.readingQuestionsCount.replace(
                          "{count}",
                          String(preview.readingQuizCount),
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Playful Vocab Teaser Chips */}
                  {preview.vocabPreview && preview.vocabPreview.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-muted-foreground">
                        {t.course.vocabPreviewTitle}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {preview.vocabPreview.map((v) => (
                          <span
                            key={v.word}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface border-2 border-border border-b-[3px] text-sm"
                          >
                            <span className="font-extrabold text-foreground">
                              {v.word}
                            </span>
                            {language === "zh" && v.definitionCN && (
                              <span className="text-xs font-medium text-muted-foreground">
                                {v.definitionCN}
                              </span>
                            )}
                            {v.cefrLevel && (
                              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-full bg-tint-blue text-accent border border-accent/25">
                                {v.cefrLevel}
                              </span>
                            )}
                          </span>
                        ))}
                        {remainingVocabCount > 0 && (
                          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-tint-blue border-2 border-accent/30 text-accent text-xs font-extrabold">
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
                  <h2 className="text-lg font-extrabold text-foreground mb-4 flex items-center gap-2">
                    <StarIcon className="w-5 h-5 text-sun" />
                    {t.warmup.goalsTitle}
                  </h2>
                  <ul className="space-y-2.5">
                    {preview.learningObjectives.map((objective, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-3 rounded-2xl bg-surface border-2 border-border px-4 py-3 text-foreground"
                      >
                        <span className="shrink-0 w-6 h-6 rounded-full bg-tint-blue border border-accent/35 text-accent text-xs font-extrabold flex items-center justify-center mt-0.5">
                          {index + 1}
                        </span>
                        <span className="text-sm sm:text-base leading-relaxed font-medium">
                          {language === "zh" ? objective.zh : objective.en}
                        </span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Readable Story Teaser Card */}
              <section>
                <h2 className="text-lg font-extrabold text-foreground mb-4 flex items-center gap-2">
                  <BookOpenIcon className="w-5 h-5 text-accent" />
                  {t.course.articlePreview}
                </h2>
                <div className="rounded-2xl bg-surface border-2 border-border border-b-4 p-5 md:p-6">
                  <p className="text-base text-foreground leading-8 whitespace-pre-wrap">
                    {preview.contentPreview}
                  </p>
                </div>
              </section>

              {/* Bold Tactile Mission Action CTA */}
              <div className="pt-6 border-t-2 border-border/70">
                <div className="flex justify-center">
                  {!currentUser ? (
                    <MascotBuddy
                      variant="dolphin"
                      size="sm"
                      message={t.course.pleaseSignIn}
                    />
                  ) : isJoined ? (
                    <Button
                      size="xl"
                      onClick={handleGoToLearning}
                      className="btn-tactile w-full sm:w-auto rounded-2xl bg-accent hover:bg-accent-600 text-white border-accent border-b-primary-800 px-10 py-5 text-base font-extrabold shadow-lg shadow-accent/20"
                    >
                      <RocketIcon className="w-5 h-5 mr-2" />
                      {t.playful.previewAlreadyJoinedCta}
                      <ArrowRightIcon className="w-4 h-4 ml-2" />
                    </Button>
                  ) : (
                    <Button
                      size="xl"
                      onClick={handleJoinCourse}
                      isLoading={isJoining}
                      className="btn-tactile w-full sm:w-auto rounded-2xl bg-accent hover:bg-accent-600 text-white border-accent border-b-primary-800 px-10 py-5 text-base font-extrabold shadow-lg shadow-accent/20"
                    >
                      <RocketIcon className="w-5 h-5 mr-2" />
                      {t.playful.previewMissionCta}
                      <ArrowRightIcon className="w-4 h-4 ml-2" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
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
