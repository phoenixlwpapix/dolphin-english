"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Image from "next/image";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { api } from "../../../convex/_generated/api";
import { type NavTab } from "@/components/layout";
import {
  ArrowRightIcon,
  BookOpenIcon,
  Button,
  CheckCircleIcon,
  CompassIcon,
  FlameIcon,
  LogOutIcon,
  MapIcon,
  MascotBuddy,
  PlusIcon,
  SearchIcon,
  SettingsIcon,
  SortIcon,
  SparklesIcon,
  StarIcon,
  UserIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { CEFR_LEVELS, TOTAL_MODULES } from "@/lib/constants";
import {
  getCompletedModuleCount,
  isCourseCompleted,
} from "@/lib/progressService";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { VocabularyPractice } from "@/components/vocabulary";
import { AdminView } from "@/components/admin";
import { PathCard } from "@/components/paths";
import { CourseCard, type CourseWithProgress } from "./CourseCard";
import { MyCoursesView } from "./MyCoursesView";

type SortOrder = "lastStudied" | "addedDate";

interface DashboardProps {
  activeTab: NavTab;
  onCreateCourse: () => void;
  onCreatePath?: () => void;
  onEditPath?: (pathId: string) => void;
}

function getCefrPillClasses(level: string, isActive: boolean): string {
  const normalized = level.toUpperCase();
  if (normalized.startsWith("A")) {
    return isActive
      ? "bg-mint text-white border-mint shadow-sm"
      : "bg-tint-mint/70 text-foreground border-mint/30 hover:border-mint/70";
  }
  if (normalized === "B1" || normalized === "B1+") {
    return isActive
      ? "bg-accent text-white border-accent shadow-sm"
      : "bg-tint-blue/70 text-foreground border-accent/30 hover:border-accent/70";
  }
  if (normalized.startsWith("B2")) {
    return isActive
      ? "bg-tint-sun text-foreground border-sun ring-2 ring-sun/35 shadow-sm"
      : "bg-tint-sun/60 text-foreground border-sun/30 hover:border-sun/70";
  }
  return isActive
    ? "bg-coral text-white border-coral shadow-sm"
    : "bg-tint-coral/70 text-foreground border-coral/30 hover:border-coral/70";
}

export function Dashboard({
  activeTab,
  onCreateCourse,
  onCreatePath,
  onEditPath,
}: DashboardProps) {
  const { t, language } = useI18n();
  const { signOut } = useAuthActions();
  const currentUser = useQuery(api.users.getCurrentUser);
  const publicCourses = useQuery(api.courses.listPublic);
  const myCourses = useQuery(api.userCourses.listMyCourses);
  const myPaths = useQuery(api.learningPaths.listMyPaths);
  const publicPathsList = useQuery(api.learningPaths.listPublic);

  const [isSigningOut, setIsSigningOut] = useState(false);

  // Filter / sort state
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>("lastStudied");

  const handleClearFilters = () => {
    setSearchQuery("");
    setDifficultyFilter(null);
  };

  // Joined course / path sets (for "joined" badges on explore tab)
  const joinedCourseIds = useMemo(() => {
    if (!myCourses) return new Set<string>();
    return new Set(myCourses.map((c) => c._id));
  }, [myCourses]);

  const pathCourseIds = useMemo(() => {
    if (!myPaths) return new Set<string>();
    const ids = new Set<string>();
    for (const path of myPaths) {
      for (const courseId of path.courseIds) ids.add(courseId.toString());
    }
    return ids;
  }, [myPaths]);

  const explorePathCourseIds = useMemo(() => {
    if (!publicPathsList) return new Set<string>();
    const ids = new Set<string>();
    for (const path of publicPathsList) {
      for (const courseId of path.courseIds) ids.add(courseId.toString());
    }
    return ids;
  }, [publicPathsList]);

  const joinedPathIds = useMemo(() => {
    if (!myPaths) return new Set<string>();
    return new Set(myPaths.map((p) => p._id));
  }, [myPaths]);

  // Quick stats & most recent in-progress course for My Courses Welcome Banner
  const { totalMyCount, completedMyCount, inProgressMyCount, resumeCourse } =
    useMemo(() => {
      const list = myCourses ?? [];
      let completedCount = 0;
      const activeList: CourseWithProgress[] = [];
      for (const course of list) {
        if (isCourseCompleted(course.progress?.completedModules)) {
          completedCount += 1;
        } else {
          activeList.push(course);
        }
      }
      activeList.sort((a, b) => {
        const aTime =
          a.progress?.lastStudiedAt ??
          a.progress?._creationTime ??
          a.addedAt ??
          a._creationTime;
        const bTime =
          b.progress?.lastStudiedAt ??
          b.progress?._creationTime ??
          b.addedAt ??
          b._creationTime;
        return bTime - aTime;
      });
      return {
        totalMyCount: list.length,
        completedMyCount: completedCount,
        inProgressMyCount: activeList.length,
        resumeCourse: activeList[0] ?? null,
      };
    }, [myCourses]);

  // Difficulty levels for filter bar (derived from active tab's courses)
  const difficulties = useMemo(() => {
    const allCourses = [...(myCourses ?? []), ...(publicCourses ?? [])];
    const unique = [...new Set(allCourses.map((c) => c.difficulty))];
    return unique.sort((a, b) => {
      const ia = CEFR_LEVELS.indexOf(a);
      const ib = CEFR_LEVELS.indexOf(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
  }, [myCourses, publicCourses]);

  // Base course list per tab
  const currentCourses = useMemo(() => {
    if (activeTab === "my") return myCourses ?? [];
    if (activeTab === "explore")
      return publicCourses?.map((c) => ({ ...c, progress: null })) ?? [];
    return [];
  }, [activeTab, myCourses, publicCourses]);

  // Filtered + sorted courses
  const filteredCourses = useMemo(() => {
    let result = [...currentCourses];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((c) => c.title.toLowerCase().includes(q));
    }
    if (difficultyFilter) {
      result = result.filter((c) => c.difficulty === difficultyFilter);
    }
    result.sort((a, b) => {
      if (sortOrder === "lastStudied") {
        const aTime = a.progress?.lastStudiedAt ?? a.progress?._creationTime ?? 0;
        const bTime = b.progress?.lastStudiedAt ?? b.progress?._creationTime ?? 0;
        if (aTime === 0 && bTime === 0) return b._creationTime - a._creationTime;
        if (aTime === 0) return 1;
        if (bTime === 0) return -1;
        return bTime - aTime;
      } else {
        const aTime = (a as { addedAt?: number }).addedAt ?? a._creationTime;
        const bTime = (b as { addedAt?: number }).addedAt ?? b._creationTime;
        return bTime - aTime;
      }
    });
    return result;
  }, [currentCourses, searchQuery, difficultyFilter, sortOrder]);

  // Explore tab: filter paths
  const filteredExplorePaths = useMemo(() => {
    if (!publicPathsList) return [];
    let result = [...publicPathsList];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const titleMap = new Map(
        (publicCourses ?? []).map((c) => [c._id as string, c.title.toLowerCase()]),
      );
      result = result.filter(
        (p) =>
          p.titleEn.toLowerCase().includes(q) ||
          p.titleZh.toLowerCase().includes(q) ||
          p.courseIds.some((id) => titleMap.get(id as string)?.includes(q)),
      );
    }
    if (difficultyFilter)
      result = result.filter((p) => p.difficulty === difficultyFilter);
    return result;
  }, [publicPathsList, publicCourses, searchQuery, difficultyFilter]);

  // Explore tab: standalone courses (not in any path)
  const standaloneExploreCourses = useMemo(
    () => filteredCourses.filter((c) => !explorePathCourseIds.has(c._id)),
    [filteredCourses, explorePathCourseIds],
  );

  // My tab: split standalone courses by progress state
  const { inProgressCourses, completedCourses, standaloneCourses } = useMemo(() => {
    const standalone = filteredCourses.filter((c) => !pathCourseIds.has(c._id));
    const inProgress: typeof standalone = [];
    const completed: typeof standalone = [];
    for (const c of standalone) {
      if (isCourseCompleted(c.progress?.completedModules)) completed.push(c);
      else inProgress.push(c);
    }
    return {
      inProgressCourses: inProgress,
      completedCourses: completed,
      standaloneCourses: standalone,
    };
  }, [filteredCourses, pathCourseIds]);

  // My tab: map path -> its filtered courses
  const pathCoursesMap = useMemo(() => {
    if (!myPaths || !myCourses)
      return new Map<string, typeof filteredCourses>();
    const courseMap = new Map(filteredCourses.map((c) => [c._id as string, c]));
    const map = new Map<string, typeof filteredCourses>();
    for (const path of myPaths) {
      const courses = path.courseIds
        .map((id) => courseMap.get(id as string))
        .filter((c): c is NonNullable<typeof c> => c != null);
      map.set(path._id, courses);
    }
    return map;
  }, [myPaths, myCourses, filteredCourses]);

  const isLoading =
    activeTab === "my"
      ? myCourses === undefined
      : publicCourses === undefined;
  const hasFilters = searchQuery.trim().length > 0 || difficultyFilter !== null;
  const hasNoMyCoursesAtAll =
    !isLoading &&
    (myCourses?.length ?? 0) === 0 &&
    (!myPaths || myPaths.length === 0);

  const displayName =
    currentUser?.email?.split("@")[0] ??
    (language === "zh" ? "探险家" : "Explorer");

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  const resumeCompletedCount = resumeCourse
    ? getCompletedModuleCount(
        resumeCourse.progress?.completedModules,
        TOTAL_MODULES,
      )
    : 0;

  return (
    <div className="relative isolate min-h-[calc(100vh-64px)] bg-background">
      <main className="relative z-10 container mx-auto px-4 py-7 max-w-7xl animate-slide-up">
        {/* Tab content routing */}
        {activeTab === "admin" && currentUser?.role === "admin" ? (
          <AdminView
            onCreateCourse={onCreateCourse}
            onCreatePath={onCreatePath ?? (() => {})}
            onEditPath={onEditPath ?? (() => {})}
          />
        ) : activeTab === "vocab" ? (
          <VocabularyPractice />
        ) : activeTab === "analytics" ? (
          <AnalyticsDashboard />
        ) : activeTab === "settings" ? (
          <SettingsView
            currentUser={currentUser}
            onSignOut={handleSignOut}
            isSigningOut={isSigningOut}
          />
        ) : activeTab === "my" ? (
          <>
            {/* Adventure Welcome Banner */}
            <section className="mb-7 rounded-2xl bg-tint-blue bg-ocean-dots border-2 border-accent/25 border-b-4 p-5 sm:p-6">
              <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
                {/* Left: Mascot + Greeting + Quick Stats */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative h-20 w-20 sm:h-24 sm:w-24 shrink-0 rounded-2xl bg-card border-2 border-accent/25 border-b-4 p-1.5 shadow-sm">
                    <Image
                      src="/dolphin-1-mascot.png"
                      alt="Dolphin mascot"
                      fill
                      sizes="96px"
                      className="object-contain p-1"
                    />
                  </div>

                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-sun border border-sun/45 px-3 py-0.5 text-xs font-bold text-foreground">
                      <SparklesIcon className="h-3.5 w-3.5 text-sun" />
                      {t.playful.welcomeTag}
                    </span>

                    <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-foreground leading-tight truncate">
                      {t.playful.welcomeTitle.replace("{name}", displayName)}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.playful.welcomeSubtitle}
                    </p>

                    {!isLoading && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-card border border-border px-3 py-1 text-xs font-bold text-foreground">
                          <BookOpenIcon className="h-3.5 w-3.5 text-accent" />
                          {totalMyCount} {t.paths.courses}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-sun border border-sun/40 px-3 py-1 text-xs font-bold text-foreground">
                          <FlameIcon className="h-3.5 w-3.5 text-sun" />
                          {inProgressMyCount} {t.analytics.coursesInProgress}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-mint border border-mint/40 px-3 py-1 text-xs font-bold text-foreground">
                          <StarIcon className="h-3.5 w-3.5 text-mint" />
                          {completedMyCount} {t.home.completedCourses}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: 1-Click Continue Quest Card + Create CTA */}
                <div className="flex flex-col gap-3">
                  {resumeCourse && (
                    <a
                      href={`/course/${resumeCourse._id}`}
                      className="group block rounded-2xl bg-card border-2 border-accent/35 border-b-4 p-4 transition-transform duration-200 hover:-translate-y-0.5 hover:border-accent"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-tint-coral border border-coral/35 px-2.5 py-0.5 text-[11px] font-extrabold text-foreground">
                          <FlameIcon className="h-3 w-3 text-coral" />
                          {t.playful.resumeQuest}
                        </span>
                        <span className="rounded-full bg-tint-blue border border-accent/30 px-2 py-0.5 text-[11px] font-extrabold text-accent">
                          {resumeCourse.difficulty}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="truncate text-base font-extrabold text-foreground group-hover:text-accent transition-colors">
                            {resumeCourse.title}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-muted-foreground">
                            {t.playful.stationProgress
                              .replace("{current}", String(resumeCompletedCount))
                              .replace("{total}", String(TOTAL_MODULES))}
                          </p>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
                          <ArrowRightIcon className="h-4 w-4" />
                        </span>
                      </div>
                    </a>
                  )}

                  <Button
                    onClick={onCreateCourse}
                    className="btn-tactile w-full rounded-xl bg-accent hover:bg-accent-600 text-white border-accent border-b-primary-800 py-3 font-bold flex items-center justify-center gap-2 shadow-md shadow-accent/15"
                  >
                    <PlusIcon className="h-4 w-4" />
                    <span>{t.playful.quickCreate}</span>
                  </Button>
                </div>
              </div>
            </section>

            {/* Empty State with MascotBuddy OR FilterBar + Courses */}
            {hasNoMyCoursesAtAll ? (
              <div className="rounded-3xl bg-tint-blue bg-ocean-dots border-2 border-accent/25 border-b-4 px-6 py-12 sm:py-16 flex flex-col items-center text-center animate-slide-up">
                <MascotBuddy
                  variant="mascot"
                  size="lg"
                  title={t.home.noCourses}
                  message={t.playful.emptyCoursesSpeech}
                  className="flex-col sm:flex-row"
                />
                <Button
                  size="lg"
                  onClick={onCreateCourse}
                  className="btn-tactile mt-8 rounded-2xl bg-accent hover:bg-accent-600 text-white border-accent border-b-primary-800 px-8 py-4 font-bold shadow-lg shadow-accent/20"
                >
                  <PlusIcon className="w-5 h-5 mr-2" />
                  {t.playful.quickCreate}
                </Button>
              </div>
            ) : (
              <>
                <PlayfulFilterBar
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  difficultyFilter={difficultyFilter}
                  onDifficultyChange={setDifficultyFilter}
                  difficulties={difficulties}
                  sortOrder={sortOrder}
                  onSortChange={setSortOrder}
                  showSort={true}
                />

                <MyCoursesView
                  myPaths={myPaths as MyPath[] | undefined}
                  pathCoursesMap={pathCoursesMap}
                  inProgressCourses={inProgressCourses}
                  completedCourses={completedCourses}
                  standaloneCourses={standaloneCourses}
                  isLoading={isLoading}
                  hasFilters={hasFilters}
                  onCreateCourse={onCreateCourse}
                  onClearFilters={handleClearFilters}
                />
              </>
            )}
          </>
        ) : (
          /* Explore Tab */
          <>
            <section className="mb-7 rounded-2xl bg-tint-mint bg-ocean-dots border-2 border-mint/35 border-b-4 p-5 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-card border-2 border-mint/45 border-b-4 text-mint shadow-sm">
                    <CompassIcon className="h-7 w-7" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2.5">
                      <h2 className="truncate text-2xl sm:text-3xl font-extrabold text-foreground">
                        {t.sidebar.explore}
                      </h2>
                      {!isLoading && (
                        <span className="shrink-0 rounded-full bg-card border border-mint/40 px-2.5 py-0.5 text-xs font-extrabold text-foreground">
                          {publicCourses?.length ?? 0}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.playful.adventureMapSubtitle}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={onCreateCourse}
                  variant="secondary"
                  className="btn-tactile shrink-0 rounded-xl bg-card border-2 border-border border-b-border font-bold flex items-center gap-2"
                >
                  <PlusIcon className="h-4 w-4 text-accent" />
                  <span>{t.playful.quickCreate}</span>
                </Button>
              </div>
            </section>

            <PlayfulFilterBar
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              difficultyFilter={difficultyFilter}
              onDifficultyChange={setDifficultyFilter}
              difficulties={difficulties}
              sortOrder={sortOrder}
              onSortChange={setSortOrder}
              showSort={false}
            />

            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-28 animate-pulse">
                <div className="w-12 h-12 rounded-full border-4 border-accent/20 border-t-accent animate-spin mb-4" />
                <p className="text-muted-foreground text-sm font-medium">
                  {t.home.loadingCourses}
                </p>
              </div>
            ) : filteredExplorePaths.length === 0 &&
              standaloneExploreCourses.length === 0 ? (
              <div className="rounded-3xl bg-surface border-2 border-dashed border-border px-6 py-14 flex flex-col items-center text-center animate-slide-up">
                <MascotBuddy
                  variant="dolphin"
                  size="lg"
                  title={hasFilters ? t.home.noResults : t.home.noCourses}
                  message={
                    hasFilters
                      ? t.home.tryAdjusting
                      : t.playful.emptyCoursesSpeech
                  }
                  className="flex-col sm:flex-row"
                />
                {hasFilters ? (
                  <Button
                    variant="secondary"
                    onClick={handleClearFilters}
                    className="btn-tactile mt-7 rounded-xl px-6 font-bold"
                  >
                    {t.home.clearFilters}
                  </Button>
                ) : (
                  <Button
                    onClick={onCreateCourse}
                    className="btn-tactile mt-7 rounded-xl px-7 font-bold"
                  >
                    <PlusIcon className="h-4 w-4 mr-1.5" />
                    {t.playful.quickCreate}
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-9">
                {/* Public Learning Paths */}
                {filteredExplorePaths.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint-blue border-2 border-accent/30 text-accent">
                        <MapIcon className="h-4 w-4" />
                      </div>
                      <h3 className="text-lg font-extrabold text-foreground">
                        {t.sidebar.learningPaths}
                      </h3>
                      <span className="rounded-full bg-tint-blue border border-accent/30 px-2.5 py-0.5 text-xs font-extrabold text-accent">
                        {filteredExplorePaths.length}
                      </span>
                      <div className="h-0.5 flex-1 bg-border/60 rounded-full" />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {filteredExplorePaths.map((path, index) => (
                        <div
                          key={path._id}
                          className="animate-slide-up"
                          style={{ animationDelay: `${index * 45}ms` }}
                        >
                          <PathCard
                            path={path}
                            isJoined={joinedPathIds.has(path._id)}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* Standalone Public Quests */}
                {standaloneExploreCourses.length > 0 && (
                  <section className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-tint-mint border-2 border-mint/35 text-mint">
                        <CompassIcon className="h-4 w-4" />
                      </div>
                      <h3 className="text-lg font-extrabold text-foreground">
                        {t.home.standaloneCourses}
                      </h3>
                      <span className="rounded-full bg-tint-mint border border-mint/35 px-2.5 py-0.5 text-xs font-extrabold text-foreground">
                        {standaloneExploreCourses.length}
                      </span>
                      <div className="h-0.5 flex-1 bg-border/60 rounded-full" />
                    </div>

                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {standaloneExploreCourses.map((course, index) => (
                        <div
                          key={course._id}
                          className="animate-slide-up"
                          style={{ animationDelay: `${index * 45}ms` }}
                        >
                          <CourseCard
                            course={course}
                            isPublicTab
                            isJoined={joinedCourseIds.has(course._id)}
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

// ── Playful Filter Bar with Colorful CEFR Pills ─────────────────────────────

interface PlayfulFilterBarProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  difficultyFilter: string | null;
  onDifficultyChange: (d: string | null) => void;
  difficulties: string[];
  sortOrder: SortOrder;
  onSortChange: (s: SortOrder) => void;
  showSort: boolean;
}

function PlayfulFilterBar({
  searchQuery,
  onSearchChange,
  difficultyFilter,
  onDifficultyChange,
  difficulties,
  sortOrder,
  onSortChange,
  showSort,
}: PlayfulFilterBarProps) {
  const { t } = useI18n();
  const [isSortOpen, setIsSortOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="card-playful mb-7 p-4 space-y-3.5 md:space-y-0 md:flex md:items-center md:gap-4 flex-wrap">
      {/* Search Input */}
      <div className="relative flex-1 min-w-[210px]">
        <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          placeholder={t.home.searchPlaceholder || "Search..."}
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 text-sm font-medium bg-surface border-2 border-border rounded-xl focus:outline-none focus:border-accent text-foreground placeholder:text-muted-foreground transition-colors"
        />
      </div>

      {/* Colorful CEFR Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
        <button
          type="button"
          onClick={() => onDifficultyChange(null)}
          className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border-2 transition-colors cursor-pointer ${
            difficultyFilter === null
              ? "bg-accent text-white border-accent shadow-sm"
              : "bg-surface text-muted-foreground border-border hover:border-accent/50 hover:text-foreground"
          }`}
        >
          {t.home.allDifficulties || "All"}
        </button>
        {difficulties.map((diff) => {
          const isActive = difficultyFilter === diff;
          return (
            <button
              key={diff}
              type="button"
              onClick={() => onDifficultyChange(isActive ? null : diff)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border-2 transition-colors cursor-pointer ${getCefrPillClasses(
                diff,
                isActive,
              )}`}
            >
              {diff}
            </button>
          );
        })}
      </div>

      {/* Sort Dropdown — only for My Courses */}
      {showSort && (
        <div className="md:ml-auto flex items-center gap-2">
          <div className="relative" ref={sortRef}>
            <button
              type="button"
              onClick={() => setIsSortOpen(!isSortOpen)}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-foreground bg-surface border-2 border-border rounded-xl hover:border-accent/50 transition-colors cursor-pointer"
            >
              <SortIcon className="w-4 h-4 text-accent" />
              <span>
                {sortOrder === "lastStudied"
                  ? t.home.sortByLastStudied || "Last Studied"
                  : t.home.sortByAddedDate || "Added Date"}
              </span>
            </button>

            {isSortOpen && (
              <div className="absolute right-0 top-full pt-2 w-48 z-20">
                <div className="bg-card border-2 border-border border-b-4 rounded-xl shadow-xl overflow-hidden">
                  <div className="p-1.5 space-y-1">
                    <button
                      type="button"
                      onClick={() => {
                        onSortChange("lastStudied");
                        setIsSortOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-sm rounded-lg transition-colors cursor-pointer flex items-center justify-between ${
                        sortOrder === "lastStudied"
                          ? "text-accent font-bold bg-tint-blue"
                          : "text-foreground font-medium hover:bg-muted"
                      }`}
                    >
                      <span>{t.home.sortByLastStudied || "Last Studied"}</span>
                      {sortOrder === "lastStudied" && (
                        <CheckCircleIcon className="h-4 w-4 text-accent" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSortChange("addedDate");
                        setIsSortOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-sm rounded-lg transition-colors cursor-pointer flex items-center justify-between ${
                        sortOrder === "addedDate"
                          ? "text-accent font-bold bg-tint-blue"
                          : "text-foreground font-medium hover:bg-muted"
                      }`}
                    >
                      <span>{t.home.sortByAddedDate || "Added Date"}</span>
                      {sortOrder === "addedDate" && (
                        <CheckCircleIcon className="h-4 w-4 text-accent" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Local types for prop casting ────────────────────────────────────────────

type MyPath = {
  _id: string;
  titleEn: string;
  titleZh: string;
  descriptionEn: string;
  descriptionZh: string;
  difficulty: string;
  courseIds: string[];
  coverGradient?: string;
  _creationTime: number;
  completedCourses: number;
  totalCourses: number;
  addedAt: number;
};

// ── Settings view ────────────────────────────────────────────────────────────

interface SettingsViewProps {
  currentUser: { email?: string; role?: string } | null | undefined;
  onSignOut: () => void;
  isSigningOut: boolean;
}

function SettingsView({
  currentUser,
  onSignOut,
  isSigningOut,
}: SettingsViewProps) {
  const { t } = useI18n();
  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-slide-up">
      <div className="flex items-center gap-3">
        <div className="bg-tint-blue border-2 border-accent/30 p-2.5 rounded-xl text-accent">
          <SettingsIcon className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-extrabold text-foreground">
          {t.sidebar.settings}
        </h2>
      </div>

      <div className="card-playful overflow-hidden">
        <div className="p-6 bg-tint-blue bg-ocean-dots border-b-2 border-border">
          <h3 className="text-lg font-extrabold text-foreground mb-1">
            {t.auth?.signInTitle || "Account"}
          </h3>
          <p className="text-sm text-muted-foreground">
            {t.home.accountSettings}
          </p>
        </div>

        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4 p-4 bg-surface rounded-2xl border-2 border-border">
            <div className="w-12 h-12 rounded-2xl bg-accent flex items-center justify-center text-white font-extrabold text-lg shadow-sm">
              {currentUser?.email?.charAt(0).toUpperCase() || (
                <UserIcon className="w-6 h-6" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t.auth?.email}
              </p>
              <p className="text-foreground font-bold text-base sm:text-lg truncate">
                {currentUser?.email}
              </p>
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-border">
            <Button
              variant="secondary"
              className="btn-tactile text-destructive hover:text-destructive hover:bg-tint-coral border-coral/35 transition-colors font-bold"
              onClick={onSignOut}
              isLoading={isSigningOut}
            >
              <LogOutIcon className="w-4 h-4 mr-2" />
              {t.auth?.signOut || "Sign Out"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
