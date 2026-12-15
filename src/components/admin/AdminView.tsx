"use client";

import { useState, useMemo } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { useI18n } from "@/lib/i18n";
import { DIFFICULTY_CONFIG, CEFR_LEVELS } from "@/lib/constants";
import type { CourseAnalysis } from "@/lib/schemas";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";
import {
  Button,
  Card,
  CardContent,
  ShieldIcon,
  PlusIcon,
  EditIcon,
  XIcon,
  TrashIcon,
  SearchIcon,
  UsersIcon,
  RouteIcon,
  LibraryIcon,
  BookOpenIcon,
  CheckIcon,
  RefreshCwIcon,
  SparklesIcon,
} from "@/components/ui";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

type AdminSubTab = "courses" | "paths";

interface AdminViewProps {
  onCreateCourse: () => void;
  onCreatePath: () => void;
  onEditPath: (pathId: string) => void;
}

interface UpgradeCourseTarget {
  id: Id<"courses">;
  title: string;
  content: string;
  difficulty: string;
}

export function AdminView({
  onCreateCourse,
  onCreatePath,
  onEditPath,
}: AdminViewProps) {
  const { t, language } = useI18n();
  const currentUser = useQuery(api.users.getCurrentUser);
  const publicCoursesWithStats = useQuery(api.courses.listPublicWithStats);
  const pathsWithStats = useQuery(api.learningPaths.listPublicWithStats);
  const adminTrends = useQuery(api.analytics.getAdminTrends);
  const removeCourse = useMutation(api.courses.remove);
  const updateMeta = useMutation(api.courses.updateMeta);
  const updateAnalysis = useMutation(api.courses.updateAnalysis);
  const removePath = useMutation(api.learningPaths.remove);

  const [subTab, setSubTab] = useState<AdminSubTab>("courses");
  const [searchQuery, setSearchQuery] = useState("");
  const [coursePathFilter, setCoursePathFilter] = useState<
    "all" | "in-path" | "no-path"
  >("all");
  const [editingCourseId, setEditingCourseId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDifficulty, setEditDifficulty] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "course" | "path";
    id: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // V1 -> V2 Upgrade states
  const [upgradeTarget, setUpgradeTarget] =
    useState<UpgradeCourseTarget | null>(null);
  const [confirmBatchUpgrade, setConfirmBatchUpgrade] = useState(false);
  const [upgradingCourseId, setUpgradingCourseId] = useState<string | null>(
    null,
  );
  const [batchProgress, setBatchProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);
  const [upgradeNotice, setUpgradeNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const courseIdsInPaths = useMemo(() => {
    if (!pathsWithStats) return new Set<string>();
    return new Set(pathsWithStats.flatMap((p) => p.courseIds as string[]));
  }, [pathsWithStats]);

  const legacyCourses = useMemo(() => {
    if (!publicCoursesWithStats) return [];
    return publicCoursesWithStats.filter((c) => (c.schemaVersion ?? 1) < 2);
  }, [publicCoursesWithStats]);

  const filteredCourses = useMemo(() => {
    if (!publicCoursesWithStats) return [];
    let result = publicCoursesWithStats;
    if (coursePathFilter === "in-path") {
      result = result.filter((c) => courseIdsInPaths.has(c._id));
    } else if (coursePathFilter === "no-path") {
      result = result.filter((c) => !courseIdsInPaths.has(c._id));
    }
    if (!searchQuery.trim()) return result;
    const query = searchQuery.toLowerCase();
    return result.filter((c) => c.title.toLowerCase().includes(query));
  }, [
    publicCoursesWithStats,
    searchQuery,
    coursePathFilter,
    courseIdsInPaths,
  ]);

  const filteredPaths = useMemo(() => {
    if (!pathsWithStats) return [];
    if (!searchQuery.trim()) return pathsWithStats;
    const query = searchQuery.toLowerCase();
    return pathsWithStats.filter(
      (p) =>
        p.titleEn.toLowerCase().includes(query) ||
        p.titleZh.toLowerCase().includes(query),
    );
  }, [pathsWithStats, searchQuery]);

  const totalEnrollments = useMemo(() => {
    const courseEnrollments =
      publicCoursesWithStats?.reduce((sum, c) => sum + c.enrollmentCount, 0) ??
      0;
    const pathEnrollments =
      pathsWithStats?.reduce((sum, p) => sum + p.enrollmentCount, 0) ?? 0;
    return courseEnrollments + pathEnrollments;
  }, [publicCoursesWithStats, pathsWithStats]);

  function startEditCourse(
    courseId: string,
    title: string,
    difficulty: string,
  ) {
    setEditingCourseId(courseId);
    setEditTitle(title);
    setEditDifficulty(difficulty);
  }

  async function saveEditCourse() {
    if (!editingCourseId) return;
    await updateMeta({
      id: editingCourseId as Id<"courses">,
      title: editTitle.trim() || undefined,
      difficulty: editDifficulty as (typeof CEFR_LEVELS)[number],
    });
    setEditingCourseId(null);
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      if (deleteTarget.type === "course") {
        await removeCourse({ id: deleteTarget.id as Id<"courses"> });
      } else {
        await removePath({ id: deleteTarget.id as Id<"learningPaths"> });
      }
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  }

  const sleep = (ms: number) =>
    new Promise<void>((resolve) => {
      setTimeout(resolve, ms);
    });

  async function analyzeCourseWithRetry(
    content: string,
    difficulty: string,
    maxRetries = 2,
  ): Promise<CourseAnalysis> {
    let attempt = 0;
    while (true) {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: content,
          difficulty,
          isPublic: true,
        }),
      });

      if (response.status === 429 && attempt < maxRetries) {
        attempt++;
        await sleep(5000);
        continue;
      }

      if (!response.ok) {
        throw new Error(`Analysis request failed (${response.status})`);
      }

      const data = (await response.json()) as { analyzedData: CourseAnalysis };
      return data.analyzedData;
    }
  }

  async function upgradeSingleCourse(target: UpgradeCourseTarget) {
    setUpgradingCourseId(target.id);
    setUpgradeNotice(null);
    try {
      const analyzedData = await analyzeCourseWithRetry(
        target.content,
        target.difficulty,
      );
      await updateAnalysis({
        id: target.id,
        analyzedData,
        resetProgress: false,
      });

      setUpgradeNotice({
        type: "success",
        message: `${target.title}: ${t.upgrade.upgradeSuccess}`,
      });
    } catch (error) {
      console.error("Failed to upgrade course:", error);
      setUpgradeNotice({
        type: "error",
        message: `${target.title}: ${t.upgrade.upgradeError}`,
      });
    } finally {
      setUpgradingCourseId(null);
      setUpgradeTarget(null);
    }
  }

  async function handleBatchUpgrade() {
    if (legacyCourses.length === 0) return;
    setConfirmBatchUpgrade(false);
    setUpgradeNotice(null);

    const queue = [...legacyCourses];
    let succeeded = 0;
    let failed = 0;

    setBatchProgress({ current: 0, total: queue.length });

    for (let i = 0; i < queue.length; i++) {
      const course = queue[i];
      setBatchProgress({ current: i + 1, total: queue.length });
      setUpgradingCourseId(course._id);

      try {
        const analyzedData = await analyzeCourseWithRetry(
          course.content,
          course.difficulty,
        );
        await updateAnalysis({
          id: course._id,
          analyzedData,
          resetProgress: false,
        });
        succeeded++;
      } catch (err) {
        console.error(`Batch upgrade failed for ${course._id}:`, err);
        failed++;
      }

      if (i < queue.length - 1) {
        await sleep(500);
      }
    }

    setUpgradingCourseId(null);
    setBatchProgress(null);
    setUpgradeNotice({
      type: failed === 0 ? "success" : "error",
      message:
        language === "zh"
          ? `批量升级完成：成功 ${succeeded} 门${failed > 0 ? `，失败 ${failed} 门` : ""}。`
          : `Batch upgrade finished: ${succeeded} upgraded${failed > 0 ? `, ${failed} failed` : ""}.`,
    });
  }

  function formatDate(timestamp: number): string {
    return new Intl.DateTimeFormat(language === "zh" ? "zh-CN" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(timestamp));
  }

  const isLoading =
    subTab === "courses"
      ? publicCoursesWithStats === undefined
      : pathsWithStats === undefined;

  if (currentUser === undefined) return null;
  if (currentUser?.role !== "admin") return null;

  return (
    <>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-primary-100 text-primary-700">
            <ShieldIcon className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">
            {t.admin.title}
          </h2>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <LibraryIcon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {publicCoursesWithStats?.length ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.admin.totalPublicCourses}
                </p>
              </div>
            </div>
            <AdminSparkline
              data={adminTrends?.courseTrend}
              gradientId="spark-courses"
            />
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <RouteIcon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {pathsWithStats?.length ?? 0}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.admin.totalPaths}
                </p>
              </div>
            </div>
            <AdminSparkline
              data={adminTrends?.pathTrend}
              gradientId="spark-paths"
            />
          </CardContent>
        </Card>
        <Card className="border-border">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 rounded-lg bg-accent/10">
                <UsersIcon className="w-5 h-5 text-accent" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {totalEnrollments}
                </p>
                <p className="text-xs text-muted-foreground">
                  {t.admin.totalEnrollments}
                </p>
              </div>
            </div>
            <AdminSparkline
              data={adminTrends?.enrollmentTrend}
              gradientId="spark-enrollments"
            />
          </CardContent>
        </Card>
      </div>

      {/* Upgrade Feedback Notice */}
      {upgradeNotice && (
        <div
          className={`mb-6 px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between gap-3 ${
            upgradeNotice.type === "success"
              ? "bg-success/10 border-success/25 text-success"
              : "bg-error/10 border-error/25 text-error"
          }`}
        >
          <span>{upgradeNotice.message}</span>
          <button
            onClick={() => setUpgradeNotice(null)}
            className="p-1 rounded-lg hover:bg-muted/50 cursor-pointer"
            aria-label={t.common.cancel}
          >
            <XIcon className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center gap-4 mb-6">
        <div className="flex bg-muted/50 p-1 rounded-xl">
          <button
            onClick={() => {
              setSubTab("courses");
              setSearchQuery("");
              setCoursePathFilter("all");
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              subTab === "courses"
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              <BookOpenIcon className="w-4 h-4" />
              {t.admin.courses}
            </span>
          </button>
          <button
            onClick={() => {
              setSubTab("paths");
              setSearchQuery("");
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              subTab === "paths"
                ? "bg-surface text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <span className="flex items-center gap-2">
              <RouteIcon className="w-4 h-4" />
              {t.admin.paths}
            </span>
          </button>
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t.home.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-muted border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 text-foreground placeholder:text-muted-foreground"
          />
        </div>

        {/* Path filter (courses only) */}
        {subTab === "courses" && (
          <div className="flex bg-muted/50 p-1 rounded-xl gap-0.5">
            {(["all", "in-path", "no-path"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setCoursePathFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  coursePathFilter === f
                    ? "bg-surface text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f === "all"
                  ? language === "zh"
                    ? "全部"
                    : "All"
                  : f === "in-path"
                    ? language === "zh"
                      ? "在路径中"
                      : "In path"
                    : language === "zh"
                      ? "未入路径"
                      : "No path"}
              </button>
            ))}
          </div>
        )}

        {/* Right actions: Batch Upgrade V1 + Create */}
        <div className="ml-auto flex items-center gap-2">
          {subTab === "courses" && legacyCourses.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              disabled={batchProgress !== null || upgradingCourseId !== null}
              onClick={() => setConfirmBatchUpgrade(true)}
              className="rounded-xl flex items-center gap-1.5"
            >
              <SparklesIcon className="w-4 h-4 text-accent" />
              {batchProgress
                ? t.upgrade.batchUpgrading
                    .replace("{current}", String(batchProgress.current))
                    .replace("{total}", String(batchProgress.total))
                : t.upgrade.batchUpgrade.replace(
                    "{count}",
                    String(legacyCourses.length),
                  )}
            </Button>
          )}
          <Button
            onClick={subTab === "courses" ? onCreateCourse : onCreatePath}
            size="sm"
            className="rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <PlusIcon className="w-4 h-4" />
            {subTab === "courses" ? t.home.newCourse : t.paths.createPath}
          </Button>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 animate-pulse">
          <div className="w-12 h-12 rounded-full border-4 border-accent/20 border-t-accent animate-spin mb-4" />
          <p className="text-muted-foreground text-sm">{t.common.loading}</p>
        </div>
      ) : subTab === "courses" ? (
        filteredCourses.length === 0 ? (
          <div className="text-center py-20 bg-surface rounded-2xl border border-dashed border-border">
            <LibraryIcon className="w-10 h-10 text-muted-foreground/50 mx-auto mb-4" />
            <p className="text-muted-foreground">{t.admin.noCourses}</p>
          </div>
        ) : (
          <div className="bg-surface rounded-2xl border border-border overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="text-left text-xs font-semibold text-muted-foreground px-5 py-3">
                    {t.admin.courseTitle}
                  </th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-3 py-3 w-24">
                    {t.admin.format}
                  </th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-3 py-3 w-20">
                    {t.home.difficulty}
                  </th>
                  <th className="text-center text-xs font-semibold text-muted-foreground px-3 py-3 w-20">
                    {t.create.wordCount}
                  </th>
                  <th className="text-center text-xs font-semibold text-muted-foreground px-3 py-3 w-24">
                    <span className="flex items-center justify-center gap-1">
                      <UsersIcon className="w-3.5 h-3.5" />
                      {t.admin.enrollments}
                    </span>
                  </th>
                  <th className="text-left text-xs font-semibold text-muted-foreground px-3 py-3 w-28">
                    {t.admin.created}
                  </th>
                  <th className="text-right text-xs font-semibold text-muted-foreground px-5 py-3 w-36">
                    {t.admin.actions}
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredCourses.map((course) => {
                  const isEditing = editingCourseId === course._id;
                  const isV2 = (course.schemaVersion ?? 1) >= 2;
                  const isRowUpgrading = upgradingCourseId === course._id;
                  const diffConfig =
                    DIFFICULTY_CONFIG[
                      course.difficulty as keyof typeof DIFFICULTY_CONFIG
                    ];
                  return (
                    <tr
                      key={course._id}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-2 py-1 text-sm bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 text-foreground"
                            autoFocus
                          />
                        ) : (
                          <span className="text-sm font-medium text-foreground line-clamp-1">
                            {course.title}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        {isV2 ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-success/15 text-success whitespace-nowrap">
                            {t.upgrade.badgeV2}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-warning/15 text-warning whitespace-nowrap">
                            {t.upgrade.badgeV1}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5">
                        {isEditing ? (
                          <select
                            value={editDifficulty}
                            onChange={(e) => setEditDifficulty(e.target.value)}
                            className="px-2 py-1 text-xs bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/50 text-foreground"
                          >
                            {CEFR_LEVELS.map((level) => (
                              <option key={level} value={level}>
                                {level}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${diffConfig?.color ?? "text-muted-foreground"}`}
                          >
                            {course.difficulty}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <span className="text-sm text-muted-foreground">
                          {course.wordCount}
                        </span>
                      </td>
                      <td className="px-3 py-3.5 text-center">
                        <span className="inline-flex items-center gap-1 text-sm text-foreground font-medium">
                          {course.enrollmentCount}
                        </span>
                      </td>
                      <td className="px-3 py-3.5">
                        <span className="text-xs text-muted-foreground">
                          {formatDate(course._creationTime)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => setEditingCourseId(null)}
                                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                title={t.common.cancel}
                              >
                                <XIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={saveEditCourse}
                                className="p-1.5 rounded-lg hover:bg-primary/10 text-primary transition-colors"
                                title={t.common.save}
                              >
                                <CheckIcon className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <>
                              {!isV2 && (
                                <button
                                  onClick={() =>
                                    setUpgradeTarget({
                                      id: course._id,
                                      title: course.title,
                                      content: course.content,
                                      difficulty: course.difficulty,
                                    })
                                  }
                                  disabled={
                                    isRowUpgrading || batchProgress !== null
                                  }
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-accent/10 hover:bg-accent/20 text-accent text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
                                  title={t.admin.upgradeToV2}
                                >
                                  <RefreshCwIcon
                                    className={`w-3.5 h-3.5 ${isRowUpgrading ? "animate-spin" : ""}`}
                                  />
                                  <span className="hidden sm:inline">
                                    {isRowUpgrading
                                      ? t.admin.upgrading
                                      : t.admin.upgradeToV2}
                                  </span>
                                </button>
                              )}
                              <button
                                onClick={() =>
                                  startEditCourse(
                                    course._id,
                                    course.title,
                                    course.difficulty,
                                  )
                                }
                                className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                title={t.admin.editMeta}
                              >
                                <EditIcon className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "course",
                                    id: course._id,
                                  })
                                }
                                className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                title={t.common.delete}
                              >
                                <TrashIcon className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : filteredPaths.length === 0 ? (
        <div className="text-center py-20 bg-surface rounded-2xl border border-dashed border-border">
          <RouteIcon className="w-10 h-10 text-muted-foreground/50 mx-auto mb-4" />
          <p className="text-muted-foreground">{t.admin.noPaths}</p>
        </div>
      ) : (
        <div className="bg-surface rounded-2xl border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="text-left text-xs font-semibold text-muted-foreground px-5 py-3">
                  {language === "zh" ? "路径名称" : "Path Name"}
                </th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-3 py-3 w-20">
                  {t.home.difficulty}
                </th>
                <th className="text-center text-xs font-semibold text-muted-foreground px-3 py-3 w-20">
                  {t.paths.courses}
                </th>
                <th className="text-center text-xs font-semibold text-muted-foreground px-3 py-3 w-24">
                  <span className="flex items-center justify-center gap-1">
                    <UsersIcon className="w-3.5 h-3.5" />
                    {t.admin.enrollments}
                  </span>
                </th>
                <th className="text-left text-xs font-semibold text-muted-foreground px-3 py-3 w-28">
                  {t.admin.created}
                </th>
                <th className="text-right text-xs font-semibold text-muted-foreground px-5 py-3 w-28">
                  {t.admin.actions}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredPaths.map((path) => {
                const title = language === "zh" ? path.titleZh : path.titleEn;
                const diffConfig =
                  DIFFICULTY_CONFIG[
                    path.difficulty as keyof typeof DIFFICULTY_CONFIG
                  ];
                return (
                  <tr
                    key={path._id}
                    className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                  >
                    <td className="px-5 py-3.5">
                      <span className="text-sm font-medium text-foreground line-clamp-1">
                        {title}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${diffConfig?.color ?? "text-muted-foreground"}`}
                      >
                        {path.difficulty}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span className="text-sm text-muted-foreground">
                        {path.courseIds.length}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-center">
                      <span className="text-sm text-foreground font-medium">
                        {path.enrollmentCount}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="text-xs text-muted-foreground">
                        {formatDate(path._creationTime)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => onEditPath(path._id)}
                          className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                          title={t.admin.editPath}
                        >
                          <EditIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() =>
                            setDeleteTarget({ type: "path", id: path._id })
                          }
                          className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                          title={t.common.delete}
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title={
          deleteTarget?.type === "course"
            ? t.common.deleteCourse
            : t.paths.deletePath
        }
        description={
          deleteTarget?.type === "course"
            ? t.common.deleteConfirm
            : t.paths.deletePathConfirm
        }
        variant="destructive"
        isLoading={isDeleting}
      />

      {/* Single Course V2 Upgrade Confirm Modal */}
      <ConfirmModal
        isOpen={upgradeTarget !== null}
        onClose={() => {
          if (!upgradingCourseId) setUpgradeTarget(null);
        }}
        onConfirm={() => {
          if (upgradeTarget) void upgradeSingleCourse(upgradeTarget);
        }}
        title={t.upgrade.confirmTitle}
        description={
          upgradeTarget
            ? `${upgradeTarget.title} — ${t.upgrade.confirmDesc}`
            : t.upgrade.confirmDesc
        }
        confirmText={t.upgrade.upgradeButton}
        cancelText={t.common.cancel}
        isLoading={upgradingCourseId !== null}
      />

      {/* Batch V2 Upgrade Confirm Modal */}
      <ConfirmModal
        isOpen={confirmBatchUpgrade}
        onClose={() => setConfirmBatchUpgrade(false)}
        onConfirm={() => void handleBatchUpgrade()}
        title={t.upgrade.batchUpgrade.replace(
          "{count}",
          String(legacyCourses.length),
        )}
        description={t.upgrade.confirmDesc}
        confirmText={t.upgrade.upgradeButton}
        cancelText={t.common.cancel}
        isLoading={batchProgress !== null}
      />
    </>
  );
}

// ── Sparkline chart for stat cards ───────────────────────────────────────────

function AdminSparkline({
  data,
  gradientId,
}: {
  data?: number[];
  gradientId: string;
}) {
  if (!data) {
    return <div className="h-12 rounded bg-muted/30 animate-pulse" />;
  }

  const chartData = data.map((v, i) => ({ i, v }));
  const hasActivity = data.some((v) => v > 0);

  return (
    <ResponsiveContainer width="100%" height={48}>
      <AreaChart data={chartData} margin={{ top: 2, right: 0, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop
              offset="5%"
              stopColor="var(--color-accent)"
              stopOpacity={hasActivity ? 0.35 : 0.1}
            />
            <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Tooltip
          content={({ active, payload }) => {
            if (!active || !payload?.length) return null;
            return (
              <div
                style={{
                  background: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: "8px",
                  fontSize: "12px",
                  padding: "3px 8px",
                }}
              >
                {payload[0].value}
              </div>
            );
          }}
        />
        <Area
          type="monotone"
          dataKey="v"
          stroke="var(--color-accent)"
          fill={`url(#${gradientId})`}
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, fill: "var(--color-accent)" }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
