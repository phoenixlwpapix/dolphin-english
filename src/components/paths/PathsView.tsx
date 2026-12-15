"use client";

import { useState, useMemo } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useI18n } from "@/lib/i18n";
import {
  Button,
  MapIcon,
  MascotBuddy,
  PlusIcon,
  SearchIcon,
} from "@/components/ui";
import { PathCard } from "./PathCard";

const CEFR_ORDER = [
  "A1",
  "A1+",
  "A2",
  "A2+",
  "B1",
  "B1+",
  "B2",
  "B2+",
  "C1",
  "C1+",
  "C2",
];

interface PathsViewProps {
  onCreatePath?: () => void;
  isAdmin?: boolean;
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

export function PathsView({ onCreatePath, isAdmin }: PathsViewProps) {
  const { t } = useI18n();
  const publicPaths = useQuery(api.learningPaths.listPublic);
  const myPaths = useQuery(api.learningPaths.listMyPaths);
  const [searchQuery, setSearchQuery] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState<string | null>(null);

  const isLoading = publicPaths === undefined;

  // Build set of joined path IDs for quick lookup
  const joinedPathIds = useMemo(() => {
    if (!myPaths) return new Set<string>();
    return new Set(myPaths.map((p) => p._id));
  }, [myPaths]);

  // Get unique difficulty levels from paths
  const difficulties = useMemo(() => {
    if (!publicPaths) return [];
    const uniqueLevels = [...new Set(publicPaths.map((p) => p.difficulty))];
    return uniqueLevels.sort((a, b) => {
      const indexA = CEFR_ORDER.indexOf(a);
      const indexB = CEFR_ORDER.indexOf(b);
      if (indexA === -1) return 1;
      if (indexB === -1) return -1;
      return indexA - indexB;
    });
  }, [publicPaths]);

  // Filter paths
  const filteredPaths = useMemo(() => {
    if (!publicPaths) return [];
    let result = [...publicPaths];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.titleEn.toLowerCase().includes(query) ||
          p.titleZh.toLowerCase().includes(query),
      );
    }

    if (difficultyFilter) {
      result = result.filter((p) => p.difficulty === difficultyFilter);
    }

    return result;
  }, [publicPaths, searchQuery, difficultyFilter]);

  // Merge progress data from myPaths into publicPaths for joined paths
  const pathsWithProgress = useMemo(() => {
    return filteredPaths.map((p) => {
      const myPath = myPaths?.find((mp) => mp._id === p._id);
      if (myPath) {
        return {
          ...p,
          completedCourses: myPath.completedCourses,
          totalCourses: myPath.totalCourses,
        };
      }
      return p;
    });
  }, [filteredPaths, myPaths]);

  const hasFilters = Boolean(searchQuery.trim() || difficultyFilter);

  return (
    <>
      {/* Playful Header Banner */}
      <div className="mb-7 rounded-2xl bg-tint-blue bg-ocean-dots border-2 border-accent/25 border-b-4 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-card border-2 border-accent/35 border-b-4 text-accent shadow-sm">
            <MapIcon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-2xl font-extrabold text-foreground">
                {t.sidebar.learningPaths}
              </h2>
              {!isLoading && (
                <span className="px-2.5 py-0.5 text-xs font-extrabold text-accent bg-card border border-accent/30 rounded-full">
                  {publicPaths?.length ?? 0}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {t.playful.adventureMapSubtitle}
            </p>
          </div>
        </div>

        {isAdmin && onCreatePath && (
          <Button
            onClick={onCreatePath}
            size="sm"
            className="btn-tactile shrink-0 rounded-xl font-bold"
          >
            <PlusIcon className="w-4 h-4 mr-1.5" />
            {t.paths.createPath}
          </Button>
        )}
      </div>

      {/* Search + Colorful CEFR Filter */}
      <div className="card-playful mb-7 p-4 space-y-3.5 md:space-y-0 md:flex md:items-center md:gap-4 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder={t.home.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-sm font-medium bg-surface border-2 border-border rounded-xl focus:outline-none focus:border-accent text-foreground placeholder:text-muted-foreground transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <button
            type="button"
            onClick={() => setDifficultyFilter(null)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border-2 transition-colors cursor-pointer ${
              difficultyFilter === null
                ? "bg-accent text-white border-accent shadow-sm"
                : "bg-surface text-muted-foreground border-border hover:border-accent/50 hover:text-foreground"
            }`}
          >
            {t.home.allDifficulties}
          </button>
          {difficulties.map((diff) => {
            const isActive = difficultyFilter === diff;
            return (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficultyFilter(isActive ? null : diff)}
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
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-28 animate-pulse">
          <div className="w-12 h-12 rounded-full border-4 border-accent/20 border-t-accent animate-spin mb-4" />
          <p className="text-muted-foreground text-sm font-medium">
            {t.home.loadingCourses}
          </p>
        </div>
      ) : filteredPaths.length === 0 ? (
        <div className="rounded-3xl bg-tint-blue bg-ocean-dots border-2 border-accent/25 border-b-4 px-6 py-14 flex flex-col items-center text-center animate-slide-up">
          <MascotBuddy
            variant="mascot"
            size="lg"
            title={hasFilters ? t.home.noResults : t.paths.noPaths}
            message={hasFilters ? t.home.tryAdjusting : t.paths.noPathsDesc}
            className="flex-col sm:flex-row"
          />
          {hasFilters && (
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery("");
                setDifficultyFilter(null);
              }}
              className="btn-tactile mt-7 rounded-xl px-6 font-bold"
            >
              {t.home.clearFilters}
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pathsWithProgress.map((path, index) => (
            <div
              key={path._id}
              className="animate-slide-up"
              style={{ animationDelay: `${index * 45}ms` }}
            >
              <PathCard path={path} isJoined={joinedPathIds.has(path._id)} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
