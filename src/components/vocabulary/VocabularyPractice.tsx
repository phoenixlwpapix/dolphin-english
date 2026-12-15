"use client";

import { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  Button,
  MascotBuddy,
  ProgressBar,
  BookOpenIcon,
  VolumeHighIcon,
  ChevronRightIcon,
  ChevronLeftIcon,
  ChevronDownIcon,
  CheckFilledIcon,
  BrainIcon,
  LayersIcon,
  SparklesIcon,
  ClipboardListIcon,
  SearchIcon,
  ShuffleIcon,
  FlagIcon,
  LightbulbIcon,
  FilterIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { tts } from "@/lib/tts";
import { VocabQuizMode } from "./VocabQuizMode";
import type { Id } from "../../../convex/_generated/dataModel";
import type { VocabMasteryStatus } from "@/lib/schemas";

const PRONUNCIATION_RATE = 0.8;

type CategoryFilter = "all" | "essential" | "transferable" | "extended";
type StatusFilter = "all" | "shaky" | "learning" | "mastered";
type PracticeMode = "list" | "flashcard" | "quiz";

interface FlatVocabItem {
  word: string;
  pronunciation: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  definition: string;
  definitionCN?: string;
  originalSentence: string;
  collocations?: string[];
  memoryTip?: string;
  memoryTipZH?: string;
  category: "essential" | "transferable" | "extended";
  courseId: Id<"courses">;
  courseTitle: string;
  difficulty: string;
  schemaVersion: number;
  status: VocabMasteryStatus;
  mistakes: number;
  correctCount: number;
}

interface AiSentence {
  en: string;
  zh: string;
}

function vocabKey(courseId: string, word: string): string {
  return `${courseId}::${word.trim().toLowerCase()}`;
}

export function VocabularyPractice() {
  const { t, language } = useI18n();
  const vocabData = useQuery(api.courses.getMyVocabulary);
  const updateVocabState = useMutation(api.progress.updateVocabState);

  const [mode, setMode] = useState<PracticeMode>("list");
  const [listSearchQuery, setListSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [isShuffled, setIsShuffled] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [optimisticStatuses, setOptimisticStatuses] = useState<
    Record<string, VocabMasteryStatus>
  >({});

  // AI sentences state
  const [aiSentences, setAiSentences] = useState<AiSentence[]>([]);
  const [aiSentencesLoading, setAiSentencesLoading] = useState(false);
  const [aiSentencesWord, setAiSentencesWord] = useState<string | null>(null);
  const [aiSentencesError, setAiSentencesError] = useState(false);

  // Flatten all vocabulary with V2 mastery states
  const allWords: FlatVocabItem[] = useMemo(() => {
    if (!vocabData) return [];
    return vocabData.flatMap((course) => {
      const stateMap = new Map(
        (course.vocabStates ?? []).map((s) => [
          s.word.trim().toLowerCase(),
          s,
        ]),
      );
      const clicksSet = new Set(
        (course.vocabularyClicks ?? []).map((w) => w.trim().toLowerCase()),
      );

      return course.vocabulary.map((v) => {
        const normalized = v.word.trim().toLowerCase();
        const state = stateMap.get(normalized);
        const key = vocabKey(course.courseId, v.word);
        const serverStatus: VocabMasteryStatus = state
          ? state.status
          : clicksSet.has(normalized)
            ? "mastered"
            : "learning";

        return {
          ...v,
          courseId: course.courseId,
          courseTitle: course.courseTitle,
          difficulty: course.difficulty,
          schemaVersion: course.schemaVersion ?? 1,
          status: optimisticStatuses[key] ?? serverStatus,
          mistakes: state?.mistakes ?? 0,
          correctCount: state?.correctCount ?? 0,
        };
      });
    });
  }, [vocabData, optimisticStatuses]);

  // Available courses for filter
  const courses = useMemo(() => {
    if (!vocabData) return [];
    return vocabData.map((c) => ({
      id: c.courseId,
      title: c.courseTitle,
      difficulty: c.difficulty,
      count: c.vocabulary.length,
    }));
  }, [vocabData]);

  // Stats
  const totalWords = allWords.length;
  const shakyWordsCount = useMemo(
    () => allWords.filter((w) => w.status === "shaky").length,
    [allWords],
  );
  const masteredWordsCount = useMemo(
    () => allWords.filter((w) => w.status === "mastered").length,
    [allWords],
  );

  // Filtered words (shared across list, flashcard, and quiz)
  const filteredWords = useMemo(() => {
    let words = allWords;
    if (courseFilter !== "all") {
      words = words.filter((w) => w.courseId === courseFilter);
    }
    if (categoryFilter !== "all") {
      words = words.filter((w) => w.category === categoryFilter);
    }
    if (statusFilter !== "all") {
      words = words.filter((w) => w.status === statusFilter);
    }
    if (isShuffled) {
      words = [...words].sort(() => Math.random() - 0.5);
    }
    return words;
  }, [allWords, courseFilter, categoryFilter, statusFilter, isShuffled]);

  // Search filtered words (only for the word list tab)
  const searchedListWords = useMemo(() => {
    let words = filteredWords;
    if (listSearchQuery.trim() !== "") {
      const q = listSearchQuery.toLowerCase();
      words = words.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.definition.toLowerCase().includes(q) ||
          (w.definitionCN && w.definitionCN.toLowerCase().includes(q)) ||
          (w.collocations &&
            w.collocations.some((c) => c.toLowerCase().includes(q))),
      );
    }
    return words;
  }, [filteredWords, listSearchQuery]);

  const handleSetStatus = useCallback(
    async (
      item: FlatVocabItem,
      nextStatus: VocabMasteryStatus,
      e?: React.MouseEvent,
    ) => {
      e?.stopPropagation();
      const key = vocabKey(item.courseId, item.word);
      setOptimisticStatuses((prev) => ({ ...prev, [key]: nextStatus }));
      try {
        await updateVocabState({
          courseId: item.courseId,
          word: item.word,
          status: nextStatus,
        });
      } catch (err) {
        console.error("Failed to update vocab state:", err);
        setOptimisticStatuses((prev) => {
          const copy = { ...prev };
          delete copy[key];
          return copy;
        });
      }
    },
    [updateVocabState],
  );

  const safeIndex =
    filteredWords.length > 0 ? currentIndex % filteredWords.length : 0;
  const currentWord = filteredWords[safeIndex];

  const handleNext = useCallback(() => {
    if (filteredWords.length === 0) return;
    setIsFlipped(false);
    setAiSentences([]);
    setAiSentencesWord(null);
    setCurrentIndex((i) => (i + 1) % filteredWords.length);
  }, [filteredWords.length]);

  const handlePrev = useCallback(() => {
    if (filteredWords.length === 0) return;
    setIsFlipped(false);
    setAiSentences([]);
    setAiSentencesWord(null);
    setCurrentIndex((i) => (i - 1 + filteredWords.length) % filteredWords.length);
  }, [filteredWords.length]);

  const handleFlip = useCallback(() => {
    setIsFlipped((f) => !f);
  }, []);

  const handlePlayPronunciation = useCallback(
    (word: string, e?: React.MouseEvent) => {
      e?.stopPropagation();
      tts.speak(word, { rate: PRONUNCIATION_RATE });
    },
    [],
  );

  const handleShuffle = useCallback(() => {
    setIsShuffled((s) => !s);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const handleCourseFilter = useCallback((id: string) => {
    setCourseFilter(id);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const handleCategoryFilter = useCallback((cat: CategoryFilter) => {
    setCategoryFilter(cat);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const handleStatusFilter = useCallback((status: StatusFilter) => {
    setStatusFilter(status);
    setCurrentIndex(0);
    setIsFlipped(false);
  }, []);

  const handleGenerateSentences = useCallback(
    async (
      word: string,
      definition: string,
      difficulty: string,
      e?: React.MouseEvent,
    ) => {
      e?.stopPropagation();
      setAiSentencesLoading(true);
      setAiSentencesError(false);
      setAiSentencesWord(word);

      try {
        const res = await fetch("/api/vocab-sentences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ word, definition, difficulty }),
        });

        if (!res.ok) throw new Error("Failed");

        const data = await res.json();
        setAiSentences(data.sentences);
      } catch {
        setAiSentencesError(true);
        setAiSentences([]);
      } finally {
        setAiSentencesLoading(false);
      }
    },
    [],
  );

  const categoryLabels = {
    essential: {
      label: t.vocabulary.essential,
      badge: "bg-card text-accent border border-accent/30",
      headerTint: "bg-tint-blue border-b-2 border-accent/20",
    },
    transferable: {
      label: t.vocabulary.transferable,
      badge: "bg-card text-mint border border-mint/35",
      headerTint: "bg-tint-mint border-b-2 border-mint/25",
    },
    extended: {
      label: t.vocabulary.extended,
      badge: "bg-card text-sun border border-sun/35",
      headerTint: "bg-tint-sun border-b-2 border-sun/30",
    },
  };

  if (vocabData === undefined) {
    return (
      <div className="flex flex-col items-center justify-center py-32 animate-pulse">
        <div className="w-12 h-12 rounded-full border-4 border-accent/20 border-t-accent animate-spin mb-4" />
        <p className="text-muted-foreground text-sm font-semibold">
          {t.common.loading}
        </p>
      </div>
    );
  }

  if (allWords.length === 0) {
    return (
      <div className="bg-tint-blue bg-ocean-dots border-2 border-accent/25 border-b-4 rounded-2xl py-16 px-6 flex flex-col items-center text-center space-y-6 animate-slide-up">
        <MascotBuddy
          variant="mascot"
          size="lg"
          title={t.vocabPractice.noCourses}
          message={t.playful.emptyVocabSpeech}
          className="justify-center"
        />
        <p className="text-muted-foreground text-sm sm:text-base max-w-md">
          {t.vocabPractice.noCoursesDesc}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 animate-slide-up">
      {/* Vibrant Dolphin Vocab Vault Top Banner */}
      <section className="bg-tint-blue bg-ocean-dots border-2 border-accent/25 border-b-4 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-card border-2 border-accent/30 flex items-center justify-center shrink-0 p-1.5">
              <Image
                src="/dolphin-logo-2.png"
                alt="Dolphin Vocab Vault"
                width={56}
                height={56}
                className="w-12 h-12 object-contain"
              />
            </div>
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
                {t.playful.vocabVaultTitle}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">
                {t.playful.vocabVaultSubtitle}
              </p>
            </div>
          </div>

          {/* Colorful Tactile Stat Tiles */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setMode("list");
                handleStatusFilter("all");
              }}
              className={`btn-tactile flex flex-col items-center justify-center px-3.5 py-2.5 rounded-2xl border-2 cursor-pointer ${
                statusFilter === "all"
                  ? "bg-tint-sun border-sun text-foreground"
                  : "bg-card border-sun/40 text-foreground hover:bg-tint-sun"
              }`}
            >
              <span className="text-xl sm:text-2xl font-extrabold text-sun leading-none">
                {totalWords}
              </span>
              <span className="text-[11px] font-bold text-muted-foreground mt-1">
                {t.vocabPractice.totalWords}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("list");
                handleStatusFilter(statusFilter === "shaky" ? "all" : "shaky");
              }}
              className={`btn-tactile flex flex-col items-center justify-center px-3.5 py-2.5 rounded-2xl border-2 cursor-pointer ${
                statusFilter === "shaky"
                  ? "bg-coral text-white border-coral"
                  : "bg-tint-coral border-coral/40 text-coral hover:border-coral"
              }`}
            >
              <span className="text-xl sm:text-2xl font-extrabold leading-none flex items-center gap-1">
                <FlagIcon className="w-4 h-4" />
                {shakyWordsCount}
              </span>
              <span
                className={`text-[11px] font-bold mt-1 ${
                  statusFilter === "shaky"
                    ? "text-white/90"
                    : "text-muted-foreground"
                }`}
              >
                {t.vocabPractice.shakyWords}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("list");
                handleStatusFilter(
                  statusFilter === "mastered" ? "all" : "mastered",
                );
              }}
              className={`btn-tactile flex flex-col items-center justify-center px-3.5 py-2.5 rounded-2xl border-2 cursor-pointer ${
                statusFilter === "mastered"
                  ? "bg-mint text-white border-mint"
                  : "bg-tint-mint border-mint/40 text-mint hover:border-mint"
              }`}
            >
              <span className="text-xl sm:text-2xl font-extrabold leading-none flex items-center gap-1">
                <CheckFilledIcon className="w-4 h-4" />
                {masteredWordsCount}
              </span>
              <span
                className={`text-[11px] font-bold mt-1 ${
                  statusFilter === "mastered"
                    ? "text-white/90"
                    : "text-muted-foreground"
                }`}
              >
                {t.vocabPractice.masteredWords}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Mode Switcher + Actions */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex bg-card border-2 border-border p-1.5 rounded-2xl w-full sm:w-auto gap-1.5">
          <button
            type="button"
            onClick={() => setMode("list")}
            className={`btn-tactile flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
              mode === "list"
                ? "bg-accent text-white border-accent"
                : "bg-surface text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <ClipboardListIcon className="w-4 h-4" />
            {t.vocabPractice.listMode}
          </button>
          <button
            type="button"
            onClick={() => setMode("flashcard")}
            className={`btn-tactile flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
              mode === "flashcard"
                ? "bg-accent text-white border-accent"
                : "bg-surface text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <LayersIcon className="w-4 h-4" />
            {t.vocabPractice.flashcardMode}
          </button>
          <button
            type="button"
            onClick={() => setMode("quiz")}
            className={`btn-tactile flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
              mode === "quiz"
                ? "bg-accent text-white border-accent"
                : "bg-surface text-muted-foreground border-transparent hover:text-foreground"
            }`}
          >
            <BrainIcon className="w-4 h-4" />
            {t.vocabPractice.quizMode}
          </button>
        </div>

        {mode === "flashcard" && (
          <button
            type="button"
            onClick={handleShuffle}
            className={`btn-tactile flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
              isShuffled
                ? "bg-tint-blue text-accent border-accent"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            <ShuffleIcon className="w-4 h-4" />
            {t.vocabPractice.shuffleMode}
          </button>
        )}
      </div>

      {/* Filters (shared between list & flashcard modes) */}
      {mode !== "quiz" && (
        <div className="card-playful p-4 sm:p-5 space-y-3.5">
          <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
            {mode === "list" ? (
              <div className="relative flex-1 max-w-sm">
                <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder={t.vocabPractice.searchWords}
                  value={listSearchQuery}
                  onChange={(e) => setListSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-surface border-2 border-border rounded-xl focus:outline-none focus:border-accent text-foreground placeholder:text-muted-foreground transition-colors"
                />
              </div>
            ) : (
              <div className="flex-1" />
            )}

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={courseFilter}
                onChange={(e) => handleCourseFilter(e.target.value)}
                className="px-3.5 py-2.5 text-sm font-semibold bg-surface border-2 border-border rounded-xl focus:outline-none focus:border-accent text-foreground transition-colors cursor-pointer min-w-[160px]"
              >
                <option value="all">
                  {t.vocabPractice.allCourses} ({totalWords})
                </option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    [{course.difficulty}] {course.title} ({course.count})
                  </option>
                ))}
              </select>

              <div className="h-6 w-0.5 bg-border hidden md:block" />

              {/* Category filter pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                <button
                  type="button"
                  onClick={() => handleCategoryFilter("all")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border-2 transition-colors cursor-pointer ${
                    categoryFilter === "all"
                      ? "bg-accent text-white border-accent"
                      : "bg-surface text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {t.vocabPractice.allCategories}
                </button>
                {(["essential", "transferable", "extended"] as const).map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryFilter(cat)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border-2 transition-colors cursor-pointer ${
                        categoryFilter === cat
                          ? "bg-accent text-white border-accent"
                          : "bg-surface text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      {categoryLabels[cat].label}
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>

          {/* Mastery status filter row */}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t-2 border-border/50">
            <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted-foreground mr-1">
              <FilterIcon className="w-3.5 h-3.5" />
              {t.vocabPractice.masteryStatus}:
            </span>
            {(
              [
                { id: "all", label: t.vocabPractice.statusAll },
                { id: "shaky", label: t.vocabPractice.shakyFilter },
                { id: "learning", label: t.vocabPractice.learningFilter },
                { id: "mastered", label: t.vocabPractice.masteredFilter },
              ] as const
            ).map((item) => {
              const isActive = statusFilter === item.id;
              const activeClass =
                item.id === "shaky"
                  ? "bg-coral text-white border-coral"
                  : item.id === "mastered"
                    ? "bg-mint text-white border-mint"
                    : "bg-accent text-white border-accent";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleStatusFilter(item.id)}
                  className={`px-3.5 py-1 rounded-full text-xs font-extrabold border-2 transition-colors cursor-pointer ${
                    isActive
                      ? activeClass
                      : "bg-surface text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {item.label}
                  {item.id === "shaky" && shakyWordsCount > 0
                    ? ` (${shakyWordsCount})`
                    : ""}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quiz Mode */}
      {mode === "quiz" && (
        <VocabQuizMode
          words={filteredWords.map((w) => ({
            word: w.word,
            definition: w.definition,
            definitionCN: w.definitionCN,
            category: w.category,
            difficulty: w.cefrLevel ?? w.difficulty,
            partOfSpeech: w.partOfSpeech,
            collocations: w.collocations,
            originalSentence: w.originalSentence,
            courseId: w.courseId,
            status: w.status,
            mistakes: w.mistakes,
          }))}
          courseFilter={courseFilter}
          categoryFilter={categoryFilter}
          courses={courses}
          onBack={() => setMode("flashcard")}
        />
      )}

      {/* Word List Mode */}
      {mode === "list" && (
        <div className="space-y-4">
          {searchedListWords.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2">
              {searchedListWords.map((vocab) => {
                const isShaky = vocab.status === "shaky";
                const isMastered = vocab.status === "mastered";
                const tipText =
                  language === "zh"
                    ? vocab.memoryTipZH || vocab.memoryTip
                    : vocab.memoryTip || vocab.memoryTipZH;

                return (
                  <div
                    key={`${vocab.courseId}-${vocab.word}`}
                    className={`card-playful overflow-hidden flex flex-col justify-between transition-colors ${
                      isShaky
                        ? "border-coral"
                        : isMastered
                          ? "border-mint/70"
                          : ""
                    }`}
                  >
                    {/* Tinted Top Strip */}
                    <div
                      className={`px-5 py-3.5 flex items-start justify-between gap-3 ${
                        isShaky
                          ? "bg-tint-coral border-b-2 border-coral/30"
                          : categoryLabels[vocab.category].headerTint
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-baseline gap-2">
                          <h4 className="text-2xl font-extrabold text-foreground tracking-tight">
                            {vocab.word}
                          </h4>
                          {vocab.partOfSpeech && (
                            <span className="px-2 py-0.5 rounded-full bg-card border border-border text-muted-foreground text-xs font-bold">
                              {vocab.partOfSpeech}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                          {vocab.pronunciation}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => handlePlayPronunciation(vocab.word, e)}
                        className="btn-tactile p-2.5 rounded-xl bg-card border-2 border-border hover:border-accent text-accent cursor-pointer shrink-0"
                        title={t.vocabulary.playPronunciation}
                        aria-label={t.vocabulary.playPronunciation}
                      >
                        <VolumeHighIcon className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Body */}
                    <div className="p-5 space-y-4 flex-1">
                      {/* Tags */}
                      <div className="flex flex-wrap items-center gap-1.5 text-xs">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-bold ${categoryLabels[vocab.category].badge}`}
                        >
                          {categoryLabels[vocab.category].label}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-surface border border-border text-[10px] font-extrabold text-muted-foreground uppercase">
                          {vocab.cefrLevel ?? vocab.difficulty}
                        </span>
                        {vocab.mistakes > 0 && (
                          <span className="px-2.5 py-0.5 rounded-full bg-tint-coral text-coral border border-coral/30 font-bold">
                            {t.vocabPractice.mistakesCount.replace(
                              "{count}",
                              String(vocab.mistakes),
                            )}
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-muted-foreground bg-surface border border-border px-2.5 py-0.5 rounded-full font-semibold">
                          <BookOpenIcon className="w-3.5 h-3.5 shrink-0" />
                          <span
                            className="truncate max-w-[130px]"
                            title={vocab.courseTitle}
                          >
                            {vocab.courseTitle}
                          </span>
                        </span>
                      </div>

                      {/* Definitions */}
                      <div className="space-y-1">
                        {vocab.definitionCN && (
                          <p className="text-base text-foreground font-bold leading-snug">
                            {vocab.definitionCN}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground font-medium leading-snug">
                          {vocab.definition}
                        </p>
                      </div>

                      {/* V2 Collocations */}
                      {vocab.collocations && vocab.collocations.length > 0 && (
                        <div className="space-y-1.5">
                          <p className="text-[10px] text-muted-foreground uppercase font-extrabold tracking-wider">
                            {t.vocabPractice.collocations}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {vocab.collocations.map((col, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={(e) => handlePlayPronunciation(col, e)}
                                className="px-2.5 py-1 rounded-full bg-tint-blue text-accent border border-accent/20 hover:border-accent text-xs font-bold transition-colors cursor-pointer"
                              >
                                {col}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Sunny Memory Tip */}
                      {tipText && (
                        <div className="p-3.5 rounded-xl bg-tint-sun border-2 border-sun/35 flex items-start gap-2.5">
                          <LightbulbIcon className="w-4 h-4 text-sun shrink-0 mt-0.5" />
                          <div className="space-y-0.5">
                            <p className="text-[10px] text-sun uppercase font-extrabold tracking-wider">
                              {t.vocabPractice.memoryTip}
                            </p>
                            <p className="text-xs text-foreground font-medium leading-relaxed">
                              {tipText}
                            </p>
                          </div>
                        </div>
                      )}

                      {/* Example sentence */}
                      <div className="p-3.5 bg-surface rounded-xl border border-border">
                        <p className="text-[10px] text-muted-foreground uppercase font-extrabold tracking-wider mb-1">
                          {t.vocabulary.example}
                        </p>
                        <p className="text-sm text-foreground italic leading-relaxed">
                          &ldquo;{vocab.originalSentence}&rdquo;
                        </p>
                      </div>

                      {/* AI sentences container */}
                      <div className="pt-1">
                        {aiSentencesWord === vocab.word &&
                        aiSentences.length > 0 ? (
                          <div className="space-y-2 border-t-2 border-dashed border-border pt-3 animate-slide-up">
                            {aiSentences.map((s, i) => (
                              <div
                                key={i}
                                className="p-3 bg-tint-blue/70 rounded-xl border border-accent/20"
                              >
                                <p className="text-xs text-foreground font-semibold mb-0.5">
                                  {s.en}
                                </p>
                                <p className="text-[11px] text-muted-foreground font-medium">
                                  {s.zh}
                                </p>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                handleGenerateSentences(
                                  vocab.word,
                                  vocab.definition,
                                  vocab.difficulty,
                                )
                              }
                              disabled={aiSentencesLoading}
                              className="text-xs text-accent hover:underline font-bold flex items-center gap-1 cursor-pointer disabled:opacity-50"
                            >
                              <SparklesIcon className="w-3.5 h-3.5" />
                              {aiSentencesLoading
                                ? t.vocabPractice.aiSentencesLoading
                                : t.vocabPractice.moreSentences}
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              handleGenerateSentences(
                                vocab.word,
                                vocab.definition,
                                vocab.difficulty,
                              )
                            }
                            disabled={
                              aiSentencesLoading &&
                              aiSentencesWord === vocab.word
                            }
                            className="flex items-center gap-1.5 text-xs font-bold text-accent hover:underline cursor-pointer disabled:opacity-50"
                          >
                            <SparklesIcon className="w-3.5 h-3.5" />
                            {aiSentencesLoading &&
                            aiSentencesWord === vocab.word
                              ? t.vocabPractice.aiSentencesLoading
                              : t.vocabPractice.aiSentences}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Chunky Footer Mastery Controls */}
                    <div className="px-5 py-3.5 bg-surface/80 border-t-2 border-border/60 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-muted-foreground font-bold">
                        {t.vocabPractice.masteryStatus}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) =>
                            handleSetStatus(
                              vocab,
                              isShaky ? "learning" : "shaky",
                              e,
                            )
                          }
                          className={`btn-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                            isShaky
                              ? "bg-coral text-white border-coral"
                              : "bg-card text-muted-foreground border-border hover:border-coral hover:text-coral"
                          }`}
                        >
                          <FlagIcon className="w-3.5 h-3.5" />
                          {t.vocabPractice.shaky}
                        </button>
                        <button
                          type="button"
                          onClick={(e) =>
                            handleSetStatus(
                              vocab,
                              isMastered ? "learning" : "mastered",
                              e,
                            )
                          }
                          className={`btn-tactile inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                            isMastered
                              ? "bg-tint-mint text-mint border-mint"
                              : "bg-card text-muted-foreground border-border hover:border-mint hover:text-mint"
                          }`}
                        >
                          <CheckFilledIcon className="w-3.5 h-3.5" />
                          {t.vocabPractice.mastered}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="card-playful text-center py-16 px-6 space-y-3">
              <SearchIcon className="w-10 h-10 text-muted-foreground/50 mx-auto" />
              <p className="text-muted-foreground font-semibold">
                {t.home.noResults}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Flashcard Mode */}
      {mode === "flashcard" && (
        <div className="max-w-2xl mx-auto w-full">
          {filteredWords.length > 0 && currentWord ? (
            <div className="space-y-4">
              {/* Progress indicator */}
              <div className="flex items-center justify-between text-sm text-muted-foreground font-bold">
                <span>
                  {safeIndex + 1} / {filteredWords.length}
                </span>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${categoryLabels[currentWord.category].badge}`}
                  >
                    {categoryLabels[currentWord.category].label}
                  </span>
                  {currentWord.status === "shaky" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-tint-coral text-coral border border-coral/35">
                      <FlagIcon className="w-3 h-3" />
                      {t.vocabPractice.shaky}
                    </span>
                  )}
                  <span className="text-xs font-semibold">
                    {t.vocabPractice.fromCourse}: {currentWord.courseTitle}
                  </span>
                </div>
              </div>

              <ProgressBar
                value={((safeIndex + 1) / filteredWords.length) * 100}
                size="md"
              />

              {/* Playful Tactile Flashcard */}
              <div
                className={`card-playful overflow-hidden transition-colors ${
                  isFlipped ? "border-accent" : "hover:border-accent/50"
                }`}
              >
                <div
                  className="bg-tint-blue/50 flex items-center gap-4 py-6 px-6 sm:px-8 cursor-pointer select-none"
                  onClick={handleFlip}
                >
                  <div className="flex-1 flex flex-wrap items-center gap-3">
                    <h3 className="text-3xl font-extrabold text-foreground font-handwriting">
                      {currentWord.word}
                    </h3>
                    {currentWord.partOfSpeech && (
                      <span className="px-2.5 py-0.5 rounded-full bg-card border border-border text-muted-foreground text-xs font-bold">
                        {currentWord.partOfSpeech}
                      </span>
                    )}
                    <p className="text-sm text-muted-foreground font-mono">
                      {currentWord.pronunciation}
                    </p>
                    {currentWord.status === "mastered" && (
                      <CheckFilledIcon className="w-5 h-5 text-mint" />
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(e) =>
                      handlePlayPronunciation(currentWord.word, e)
                    }
                    className="btn-tactile p-2.5 rounded-xl bg-card border-2 border-border hover:border-accent text-accent shrink-0 cursor-pointer"
                    aria-label={t.vocabulary.playPronunciation}
                  >
                    <VolumeHighIcon className="w-5 h-5" />
                  </button>
                  <ChevronDownIcon
                    className={`w-5 h-5 text-muted-foreground transition-transform duration-300 shrink-0 ${
                      isFlipped ? "rotate-180" : ""
                    }`}
                  />
                </div>

                {/* Expandable details */}
                <div
                  className={`grid transition-[grid-template-rows] duration-300 ${
                    isFlipped ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-6 sm:px-8 pb-6 space-y-4 border-t-2 border-border pt-5">
                      {/* Definition */}
                      <div className="text-center space-y-1">
                        {currentWord.definitionCN && (
                          <p className="text-xl font-extrabold text-foreground">
                            {currentWord.definitionCN}
                          </p>
                        )}
                        <p className="text-base font-medium text-muted-foreground">
                          {currentWord.definition}
                        </p>
                      </div>

                      {/* Collocations */}
                      {currentWord.collocations &&
                        currentWord.collocations.length > 0 && (
                          <div className="flex flex-wrap justify-center gap-2">
                            {currentWord.collocations.map((col, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={(e) => handlePlayPronunciation(col, e)}
                                className="px-3 py-1 rounded-full bg-tint-blue text-accent border border-accent/25 text-xs font-bold cursor-pointer"
                              >
                                {col}
                              </button>
                            ))}
                          </div>
                        )}

                      {/* Sunny Memory Tip */}
                      {(currentWord.memoryTipZH || currentWord.memoryTip) && (
                        <div className="p-3.5 bg-tint-sun border-2 border-sun/35 rounded-xl flex items-start gap-2.5 text-left">
                          <LightbulbIcon className="w-4 h-4 text-sun shrink-0 mt-0.5" />
                          <p className="text-xs text-foreground font-medium leading-relaxed">
                            {language === "zh"
                              ? currentWord.memoryTipZH || currentWord.memoryTip
                              : currentWord.memoryTip ||
                                currentWord.memoryTipZH}
                          </p>
                        </div>
                      )}

                      {/* Original sentence */}
                      <div className="p-4 bg-surface border border-border rounded-xl text-center">
                        <p className="text-xs text-muted-foreground uppercase mb-1 font-extrabold">
                          {t.vocabulary.example}
                        </p>
                        <p className="text-foreground font-medium italic">
                          &ldquo;{currentWord.originalSentence}&rdquo;
                        </p>
                      </div>

                      {/* AI Sentences Button */}
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            handleGenerateSentences(
                              currentWord.word,
                              currentWord.definition,
                              currentWord.difficulty,
                            )
                          }
                          disabled={aiSentencesLoading}
                          className="btn-tactile flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-tint-blue text-accent border-2 border-accent/25 hover:border-accent disabled:opacity-50 cursor-pointer"
                        >
                          <SparklesIcon className="w-3.5 h-3.5" />
                          {aiSentencesLoading
                            ? t.vocabPractice.aiSentencesLoading
                            : aiSentencesWord === currentWord.word &&
                                aiSentences.length > 0
                              ? t.vocabPractice.moreSentences
                              : t.vocabPractice.aiSentences}
                        </button>
                      </div>

                      {aiSentencesWord === currentWord.word &&
                        aiSentences.length > 0 && (
                          <div className="space-y-2 animate-slide-up">
                            {aiSentences.map((s, i) => (
                              <div
                                key={i}
                                className="p-3.5 bg-tint-blue/60 rounded-xl border border-accent/20 text-left"
                              >
                                <p className="text-sm font-semibold text-foreground mb-1">
                                  {s.en}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {s.zh}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}

                      {aiSentencesError &&
                        aiSentencesWord === currentWord.word && (
                          <p className="text-xs text-coral font-bold text-center">
                            {t.vocabPractice.aiSentencesError}
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Chunky Controls */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <Button variant="secondary" onClick={handlePrev} size="sm">
                  <ChevronLeftIcon className="w-4 h-4" />
                  {t.vocabPractice.prevWord}
                </Button>

                <button
                  type="button"
                  onClick={() =>
                    handleSetStatus(
                      currentWord,
                      currentWord.status === "shaky" ? "learning" : "shaky",
                    )
                  }
                  className={`btn-tactile inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                    currentWord.status === "shaky"
                      ? "bg-coral text-white border-coral"
                      : "bg-tint-coral text-coral border-coral/40 hover:border-coral"
                  }`}
                >
                  <FlagIcon className="w-4 h-4" />
                  {t.vocabPractice.markShaky}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleSetStatus(
                      currentWord,
                      currentWord.status === "mastered"
                        ? "learning"
                        : "mastered",
                    )
                  }
                  className={`btn-tactile inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-extrabold border-2 cursor-pointer ${
                    currentWord.status === "mastered"
                      ? "bg-tint-mint text-mint border-mint"
                      : "bg-mint text-white border-mint"
                  }`}
                >
                  <CheckFilledIcon className="w-4 h-4" />
                  {currentWord.status === "mastered"
                    ? t.vocabPractice.mastered
                    : t.vocabPractice.markMastered}
                </button>

                <Button variant="secondary" onClick={handleNext} size="sm">
                  {t.vocabPractice.nextWord}
                  <ChevronRightIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="card-playful text-center py-16">
              <p className="text-muted-foreground font-semibold">
                {t.home.noResults}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
