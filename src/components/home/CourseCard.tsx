"use client";

import {
  ArrowRightIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  GlobeIcon,
  SparklesIcon,
  StarIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { DIFFICULTY_CONFIG, MODULE_TIMES, TOTAL_MODULES } from "@/lib/constants";
import {
  getCompletedModuleCount,
  getProgressPercentage,
  isCourseCompleted,
} from "@/lib/progressService";

export { getProgressPercentage };

export interface CourseWithProgress {
  _id: string;
  title: string;
  difficulty: string;
  wordCount: number;
  _creationTime: number;
  isPublic?: boolean;
  addedAt?: number;
  schemaVersion?: number;
  progress:
    | {
        currentModule: number;
        completedModules: number[];
        _creationTime: number;
        lastStudiedAt?: number;
      }
    | null
    | undefined;
}

interface CourseCardProps {
  course: CourseWithProgress;
  isPublicTab?: boolean;
  isJoined?: boolean;
  inPath?: boolean;
}

interface CefrVisualTheme {
  stripBg: string;
  stripBorder: string;
  dotBg: string;
  emblemBorder: string;
  emblemText: string;
}

function getCefrVisualTheme(difficulty: string): CefrVisualTheme {
  const normalized = difficulty.toUpperCase();
  if (normalized.startsWith("A")) {
    return {
      stripBg: "bg-tint-mint",
      stripBorder: "border-mint/30",
      dotBg: "bg-mint",
      emblemBorder: "border-mint/45",
      emblemText: "text-mint",
    };
  }
  if (normalized === "B1" || normalized === "B1+") {
    return {
      stripBg: "bg-tint-blue",
      stripBorder: "border-accent/30",
      dotBg: "bg-accent",
      emblemBorder: "border-accent/45",
      emblemText: "text-accent",
    };
  }
  if (normalized.startsWith("B2")) {
    return {
      stripBg: "bg-tint-sun",
      stripBorder: "border-sun/35",
      dotBg: "bg-sun",
      emblemBorder: "border-sun/50",
      emblemText: "text-sun",
    };
  }
  return {
    stripBg: "bg-tint-coral",
    stripBorder: "border-coral/30",
    dotBg: "bg-coral",
    emblemBorder: "border-coral/45",
    emblemText: "text-coral",
  };
}

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "short",
    day: "numeric",
  }).format(new Date(timestamp));
}

export function CourseCard({
  course,
  isPublicTab = false,
  isJoined = false,
  inPath = false,
}: CourseCardProps) {
  const { t } = useI18n();
  const completedCount = getCompletedModuleCount(
    course.progress?.completedModules,
    TOTAL_MODULES,
  );
  const completed = isCourseCompleted(course.progress?.completedModules);
  const hasProgress = course.progress != null;
  const isV2 = (course.schemaVersion ?? 1) >= 2;
  const totalMinutes = MODULE_TIMES.reduce((sum, mins) => sum + mins, 0);

  const completedSet = new Set(course.progress?.completedModules ?? []);
  const activeStation = completed
    ? TOTAL_MODULES
    : Math.min(TOTAL_MODULES, Math.max(1, course.progress?.currentModule ?? 1));

  const difficultyKey = course.difficulty as keyof typeof DIFFICULTY_CONFIG;
  const difficultyConfig = DIFFICULTY_CONFIG[difficultyKey];
  const cefrTheme = getCefrVisualTheme(course.difficulty);

  const courseUrl = isPublicTab
    ? `/course/${course._id}/preview`
    : `/course/${course._id}`;

  const stationLabel = t.playful.stationProgress
    .replace("{current}", String(completedCount))
    .replace("{total}", String(TOTAL_MODULES));

  const actionLabel =
    !isPublicTab && completed
      ? t.playful.reviewMission
      : !isPublicTab && (completedCount > 0 || (course.progress?.currentModule ?? 1) > 1)
        ? t.playful.continueMission
        : t.playful.startMission;

  const actionButtonClass =
    !isPublicTab && completed
      ? "bg-tint-mint border-mint/50 text-foreground group-hover:bg-mint group-hover:text-white group-hover:border-mint"
      : !isPublicTab && completedCount > 0
        ? "bg-tint-blue border-accent/45 text-accent group-hover:bg-accent group-hover:text-white group-hover:border-accent"
        : "bg-accent border-accent border-b-primary-800 text-white group-hover:bg-accent-600";

  return (
    <a href={courseUrl} className="block group h-full">
      <article
        className={`card-playful card-playful-interactive h-full flex flex-col overflow-hidden ${
          inPath ? "ring-2 ring-accent/25" : ""
        }`}
      >
        {/* Vibrant Top CEFR Color Cover Strip */}
        <div
          className={`px-5 py-3.5 border-b-2 ${cefrTheme.stripBg} ${cefrTheme.stripBorder} flex items-center justify-between gap-2`}
        >
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl bg-card border-2 ${cefrTheme.emblemBorder} px-2.5 py-1 text-xs font-extrabold text-foreground shadow-sm`}
          >
            <span className={`h-2 w-2 rounded-full ${cefrTheme.dotBg}`} />
            <span>{course.difficulty}</span>
            {difficultyConfig?.label && (
              <span className="hidden sm:inline font-semibold text-muted-foreground">
                · {difficultyConfig.label}
              </span>
            )}
          </span>

          <div className="flex items-center gap-1.5 text-[11px] font-bold text-foreground/85">
            <span className="inline-flex items-center gap-1 rounded-full bg-card/85 border border-border/80 px-2 py-0.5">
              <ClockIcon className="h-3 w-3 text-muted-foreground" />
              {totalMinutes}m
            </span>
            {isV2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-card border border-accent/35 px-2 py-0.5 text-[10px] font-extrabold text-accent">
                <SparklesIcon className="h-3 w-3" />
                {t.upgrade.badgeV2}
              </span>
            )}
          </div>
        </div>

        {/* Main Card Body */}
        <div className="flex-1 flex flex-col p-5">
          {/* Course Title */}
          <h3 className="text-lg sm:text-xl font-extrabold text-foreground leading-snug line-clamp-2 group-hover:text-accent transition-colors">
            {course.title}
          </h3>

          {/* Compact Status Badges */}
          {((!isPublicTab && course.isPublic) || (isPublicTab && isJoined)) && (
            <div className="mt-3 flex flex-wrap gap-2">
              {!isPublicTab && course.isPublic && (
                <span className="inline-flex items-center gap-1 rounded-full bg-tint-blue border border-accent/25 px-2.5 py-0.5 text-[11px] font-bold text-accent">
                  <GlobeIcon className="h-3 w-3" />
                  {t.common.public}
                </span>
              )}

              {isPublicTab && isJoined && (
                <span className="inline-flex items-center gap-1 rounded-full bg-tint-mint border border-mint/35 px-2.5 py-0.5 text-[11px] font-bold text-foreground">
                  <CheckCircleIcon className="h-3.5 w-3.5 text-mint" />
                  {t.course.joined}
                </span>
              )}
            </div>
          )}

          <div className="flex-1" />

          {/* Visual 5-Station Progress Track (My Courses) */}
          {!isPublicTab && (
            <div className="mt-5 pt-4 border-t border-border/70">
              <div className="mb-2.5 flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-foreground">
                  {completed ? (
                    <StarIcon className="h-3.5 w-3.5 text-mint" />
                  ) : (
                    <span className={`h-2 w-2 rounded-full ${cefrTheme.dotBg}`} />
                  )}
                  <span>{stationLabel}</span>
                </span>
                {course.progress?.lastStudiedAt && (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {formatDate(course.progress.lastStudiedAt)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                {Array.from({ length: TOTAL_MODULES }, (_, idx) => {
                  const station = idx + 1;
                  const isDone = completedSet.has(station);
                  const isActive = !isDone && hasProgress && station === activeStation;

                  return (
                    <div
                      key={station}
                      className={`flex items-center ${
                        station < TOTAL_MODULES ? "flex-1" : "shrink-0"
                      }`}
                    >
                      <div
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-extrabold ${
                          isDone
                            ? "bg-mint border-mint text-white"
                            : isActive
                              ? "bg-accent border-accent text-white ring-2 ring-accent/25"
                              : "bg-muted border-border text-muted-foreground"
                        }`}
                      >
                        {isDone ? (
                          <CheckIcon className="h-3.5 w-3.5" />
                        ) : (
                          station
                        )}
                      </div>
                      {station < TOTAL_MODULES && (
                        <div
                          className={`mx-1 h-1.5 flex-1 rounded-full ${
                            isDone ? "bg-mint" : "bg-border/75"
                          }`}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Public Explore Metadata Strip */}
          {isPublicTab && (
            <div className="mt-5 pt-3.5 border-t border-border/70 flex items-center gap-3 text-xs font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <ChartBarIcon className="h-3.5 w-3.5 text-accent" />
                {course.wordCount} {t.create.wordCount}
              </span>
              <span className="text-border">•</span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5 text-muted-foreground" />
                {formatDate(course._creationTime)}
              </span>
            </div>
          )}
        </div>

        {/* Unmissable Tactile Entry Footer Bar */}
        <div className="px-5 py-3.5 border-t-2 border-border/70 bg-surface flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <ChartBarIcon className="h-3.5 w-3.5 text-muted-foreground/80" />
            <span>
              {course.wordCount} {t.create.wordCount}
            </span>
          </div>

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
