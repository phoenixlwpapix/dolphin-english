"use client";

import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  CompassIcon,
  MapIcon,
  RouteIcon,
} from "@/components/ui/Icons";
import { useI18n } from "@/lib/i18n";
import { DIFFICULTY_CONFIG } from "@/lib/constants";

interface PathCardProps {
  path: {
    _id: string;
    titleEn: string;
    titleZh: string;
    descriptionEn: string;
    descriptionZh: string;
    difficulty: string;
    courseIds: string[];
    coverGradient?: string;
    _creationTime: number;
    completedCourses?: number;
    totalCourses?: number;
  };
  isJoined?: boolean;
}

interface PathCefrTheme {
  bannerBg: string;
  bannerBorder: string;
  iconText: string;
  dotBg: string;
  emblemBorder: string;
}

function getPathCefrTheme(difficulty: string): PathCefrTheme {
  const normalized = difficulty.toUpperCase();
  if (normalized.startsWith("A")) {
    return {
      bannerBg: "bg-tint-mint",
      bannerBorder: "border-mint/30",
      iconText: "text-mint",
      dotBg: "bg-mint",
      emblemBorder: "border-mint/45",
    };
  }
  if (normalized === "B1" || normalized === "B1+") {
    return {
      bannerBg: "bg-tint-blue",
      bannerBorder: "border-accent/30",
      iconText: "text-accent",
      dotBg: "bg-accent",
      emblemBorder: "border-accent/45",
    };
  }
  if (normalized.startsWith("B2")) {
    return {
      bannerBg: "bg-tint-sun",
      bannerBorder: "border-sun/35",
      iconText: "text-sun",
      dotBg: "bg-sun",
      emblemBorder: "border-sun/50",
    };
  }
  return {
    bannerBg: "bg-tint-coral",
    bannerBorder: "border-coral/30",
    iconText: "text-coral",
    dotBg: "bg-coral",
    emblemBorder: "border-coral/45",
  };
}

export function PathCard({ path, isJoined = false }: PathCardProps) {
  const { t, language } = useI18n();

  const title = language === "zh" ? path.titleZh : path.titleEn;
  const description = language === "zh" ? path.descriptionZh : path.descriptionEn;
  const courseCount = path.totalCourses ?? path.courseIds.length;
  const completedCourses = path.completedCourses ?? 0;
  const progressPercent =
    courseCount > 0 ? Math.round((completedCourses / courseCount) * 100) : 0;
  const isCompleted = isJoined && courseCount > 0 && completedCourses >= courseCount;

  const difficultyKey = path.difficulty as keyof typeof DIFFICULTY_CONFIG;
  const difficultyConfig = DIFFICULTY_CONFIG[difficultyKey];
  const theme = getPathCefrTheme(path.difficulty);

  const pathUrl = isJoined ? `/path/${path._id}` : `/path/${path._id}/preview`;

  const visibleDots = Math.min(courseCount, 8);
  const extraDots = Math.max(0, courseCount - visibleDots);

  const actionLabel = isCompleted
    ? t.playful.reviewMission
    : isJoined && completedCourses > 0
      ? t.playful.continueMission
      : t.playful.startMission;

  const actionButtonClass = isCompleted
    ? "bg-tint-mint border-mint/50 text-foreground group-hover:bg-mint group-hover:text-white group-hover:border-mint"
    : isJoined
      ? "bg-tint-blue border-accent/45 text-accent group-hover:bg-accent group-hover:text-white group-hover:border-accent"
      : "bg-accent border-accent border-b-primary-800 text-white group-hover:bg-accent-600";

  return (
    <a href={pathUrl} className="block group h-full">
      <article className="card-playful card-playful-interactive h-full flex flex-col overflow-hidden">
        {/* Vibrant Semantic Tinted Header Banner */}
        <div
          className={`px-5 py-4 border-b-2 bg-ocean-dots ${theme.bannerBg} ${theme.bannerBorder} flex items-center justify-between gap-3`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-card border-2 ${theme.emblemBorder} ${theme.iconText} shadow-sm`}
            >
              {isJoined ? (
                <MapIcon className="h-5 w-5" />
              ) : (
                <CompassIcon className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-card border border-border px-2.5 py-0.5 text-[11px] font-extrabold text-foreground">
                <span className={`h-2 w-2 rounded-full ${theme.dotBg}`} />
                {path.difficulty}
                {difficultyConfig?.label ? ` · ${difficultyConfig.label}` : ""}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {isJoined && (
              <span className="inline-flex items-center gap-1 rounded-full bg-card border border-mint/45 px-2.5 py-0.5 text-[11px] font-bold text-foreground">
                <CheckCircleIcon className="h-3.5 w-3.5 text-mint" />
                {t.paths.joined}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-card border border-border px-2.5 py-0.5 text-[11px] font-bold text-foreground">
              <BookOpenIcon className="h-3.5 w-3.5 text-accent" />
              {courseCount}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col p-5">
          <h3 className="text-lg sm:text-xl font-extrabold text-foreground leading-snug group-hover:text-accent transition-colors line-clamp-2">
            {title}
          </h3>

          <p className="mt-2 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {description}
          </p>

          <div className="flex-1" />

          {/* Course Count + Visual Completion Dots */}
          <div className="mt-5 pt-4 border-t border-border/70">
            <div className="flex items-center justify-between text-xs font-bold mb-2.5">
              <span className="inline-flex items-center gap-1.5 text-foreground">
                <RouteIcon className="h-3.5 w-3.5 text-accent" />
                {isJoined
                  ? `${t.paths.completedCourses}: ${completedCourses}/${courseCount}`
                  : `${courseCount} ${
                      language === "zh"
                        ? "门课程冒险"
                        : courseCount === 1
                          ? "Course Quest"
                          : "Course Quests"
                    }`}
              </span>
              {isJoined && (
                <span
                  className={isCompleted ? "text-mint font-extrabold" : "text-accent font-extrabold"}
                >
                  {progressPercent}%
                </span>
              )}
            </div>

            {visibleDots > 0 && (
              <div className="flex items-center gap-1.5">
                {Array.from({ length: visibleDots }, (_, idx) => {
                  const isDone = isJoined && idx < completedCourses;
                  const isCurrent = isJoined && idx === completedCourses && !isCompleted;
                  return (
                    <span
                      key={idx}
                      className={`h-3 flex-1 max-w-8 rounded-full border-2 ${
                        isDone
                          ? "bg-mint border-mint"
                          : isCurrent
                            ? "bg-accent border-accent"
                            : "bg-muted border-border"
                      }`}
                    />
                  );
                })}
                {extraDots > 0 && (
                  <span className="text-[11px] font-bold text-muted-foreground pl-1">
                    +{extraDots}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Entry Footer Bar */}
        <div className="px-5 py-3.5 border-t-2 border-border/70 bg-surface flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
            <MapIcon className="h-3.5 w-3.5 text-accent" />
            {language === "zh" ? "学习路径" : "Learning Path"}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-b-[3px] px-3.5 py-1.5 text-xs font-extrabold transition-colors ${actionButtonClass}`}
          >
            <span>{actionLabel}</span>
            <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </article>
    </a>
  );
}
