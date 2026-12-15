"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  Button,
  ProgressBar,
  MascotBuddy,
  BookAIcon,
  TargetIcon,
  VolumeHighIcon,
  LightbulbIcon,
  FlagIcon,
  CheckIcon,
  FilterIcon,
  ArrowRightIcon,
  SparklesIcon,
} from "@/components/ui";
import { useI18n } from "@/lib/i18n";
import { tts } from "@/lib/tts";
import { DIFFICULTY_CONFIG, MODULE_TIMES } from "@/lib/constants";
import type {
  BilingualObjective,
  CefrLevel,
  VocabMasteryState,
  VocabMasteryStatus,
} from "@/lib/schemas";

export interface WarmupVocabItem {
  word: string;
  pronunciation: string;
  definition: string;
  definitionCN?: string;
  originalSentence: string;
  category: "essential" | "transferable" | "extended";
  partOfSpeech?: string;
  cefrLevel?: CefrLevel;
  collocations?: string[];
  memoryTip?: string;
  memoryTipZH?: string;
  synonyms?: string[];
}

interface VocabWarmupProps {
  objectives: BilingualObjective[];
  vocabulary: WarmupVocabItem[];
  vocabStates: VocabMasteryState[];
  onUpdateVocabState: (
    word: string,
    status: VocabMasteryStatus,
  ) => void | Promise<void>;
  onComplete: () => void;
}

function normalizeKey(word: string): string {
  return word.trim().toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function renderSentenceWithHighlight(sentence: string, word: string) {
  const trimmed = word.trim();
  if (!trimmed) return sentence;

  const parts = sentence.split(
    new RegExp(`(${escapeRegExp(trimmed)}\\w*)`, "gi"),
  );

  return parts.map((part, idx) =>
    part.toLowerCase().startsWith(trimmed.toLowerCase()) ? (
      <span
        key={idx}
        className="font-bold text-accent bg-tint-blue px-1.5 py-0.5 rounded-md"
      >
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export function VocabWarmup({
  objectives,
  vocabulary,
  vocabStates,
  onUpdateVocabState,
  onComplete,
}: VocabWarmupProps) {
  const { t, language } = useI18n();
  const [filter, setFilter] = useState<"all" | "shaky">("all");
  const [optimisticStatuses, setOptimisticStatuses] = useState<
    Record<string, VocabMasteryStatus>
  >({});
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      tts.stop();
    };
  }, []);

  const statusByWord = useMemo(() => {
    const map = new Map<string, VocabMasteryStatus>();
    for (const entry of vocabStates) {
      map.set(normalizeKey(entry.word), entry.status);
    }
    for (const [key, status] of Object.entries(optimisticStatuses)) {
      map.set(key, status);
    }
    return map;
  }, [vocabStates, optimisticStatuses]);

  const sortedVocabulary = useMemo(() => {
    const order: Record<WarmupVocabItem["category"], number> = {
      essential: 0,
      transferable: 1,
      extended: 2,
    };
    return [...vocabulary].sort((a, b) => order[a.category] - order[b.category]);
  }, [vocabulary]);

  const shakyCount = useMemo(
    () =>
      sortedVocabulary.filter(
        (item) => statusByWord.get(normalizeKey(item.word)) === "shaky",
      ).length,
    [sortedVocabulary, statusByWord],
  );

  const reviewedCount = useMemo(
    () =>
      sortedVocabulary.filter((item) => statusByWord.has(normalizeKey(item.word)))
        .length,
    [sortedVocabulary, statusByWord],
  );

  const visibleVocabulary = useMemo(() => {
    if (filter === "shaky") {
      return sortedVocabulary.filter(
        (item) => statusByWord.get(normalizeKey(item.word)) === "shaky",
      );
    }
    return sortedVocabulary;
  }, [filter, sortedVocabulary, statusByWord]);

  const progressPercent =
    sortedVocabulary.length > 0
      ? Math.round((reviewedCount / sortedVocabulary.length) * 100)
      : 0;

  const categoryConfig: Record<
    WarmupVocabItem["category"],
    { label: string; headerTint: string; badgeClass: string }
  > = {
    essential: {
      label: t.warmup.coreWords,
      headerTint: "bg-tint-blue border-b-2 border-accent/20",
      badgeClass: "bg-card text-accent border border-accent/30",
    },
    transferable: {
      label: t.warmup.usefulWords,
      headerTint: "bg-tint-mint border-b-2 border-mint/25",
      badgeClass: "bg-card text-mint border border-mint/35",
    },
    extended: {
      label: t.warmup.extendedWords,
      headerTint: "bg-tint-sun border-b-2 border-sun/30",
      badgeClass: "bg-card text-sun border border-sun/35",
    },
  };

  const handleSpeak = (word: string) => {
    setSpeakingWord(word);
    tts.speak(word, { rate: 0.9 }, (event) => {
      if (event === "end") {
        setSpeakingWord((prev) => (prev === word ? null : prev));
      }
    });
  };

  const handleSetStatus = async (word: string, status: VocabMasteryStatus) => {
    const key = normalizeKey(word);
    setOptimisticStatuses((prev) => ({ ...prev, [key]: status }));
    try {
      await onUpdateVocabState(word, status);
    } catch (error) {
      console.error("Failed to update vocab status:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Module Header, Mascot Cheer & Objectives Card */}
      <div className="card-playful overflow-hidden">
        <div className="bg-tint-blue bg-ocean-dots border-b-2 border-accent/20 p-5 sm:p-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-card border-2 border-accent/30 flex items-center justify-center shrink-0">
                <BookAIcon className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                  {t.warmup.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t.course.module} 1 · {MODULE_TIMES[0]} {t.course.minutes} ·{" "}
                  {t.warmup.subtitle}
                </p>
              </div>
            </div>

            <MascotBuddy
              variant="dolphin"
              size="sm"
              message={t.playful.mascotCheering}
              className="md:max-w-xs"
            />
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Compact Bilingual Learning Objectives Strip */}
          {objectives.length > 0 && (
            <div className="rounded-2xl bg-surface border-2 border-border p-4">
              <div className="flex items-center gap-2 mb-3">
                <TargetIcon className="w-4 h-4 text-accent shrink-0" />
                <h3 className="text-sm font-extrabold text-foreground">
                  {t.warmup.goalsTitle}
                </h3>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {objectives.map((obj, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2.5 rounded-xl bg-card border-2 border-border/80 px-3.5 py-2.5"
                  >
                    <span className="w-6 h-6 rounded-full bg-tint-blue text-accent border border-accent/25 text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-foreground leading-snug">
                        {language === "zh" ? obj.zh : obj.en}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-snug">
                        {language === "zh" ? obj.en : obj.zh}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Filter & Progress Bar */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FilterIcon className="w-4 h-4 text-muted-foreground" />
                <button
                  type="button"
                  onClick={() => setFilter("all")}
                  className={`btn-tactile px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                    filter === "all"
                      ? "bg-accent text-white border-accent"
                      : "bg-surface text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {t.warmup.filterAll} ({sortedVocabulary.length})
                </button>
                <button
                  type="button"
                  onClick={() => setFilter("shaky")}
                  className={`btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border-2 cursor-pointer ${
                    filter === "shaky"
                      ? "bg-coral text-white border-coral"
                      : "bg-tint-coral text-coral border-coral/35 hover:border-coral"
                  }`}
                >
                  <FlagIcon className="w-3.5 h-3.5" />
                  {t.warmup.filterShaky} ({shakyCount})
                </button>
              </div>

              <div className="flex items-center gap-2.5 text-xs font-bold">
                <span className="text-muted-foreground">
                  {t.warmup.progressLabel
                    .replace("{reviewed}", String(reviewedCount))
                    .replace("{total}", String(sortedVocabulary.length))}
                </span>
                {shakyCount > 0 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-tint-coral text-coral border border-coral/30">
                    <FlagIcon className="w-3 h-3" />
                    {t.warmup.shakyCount.replace("{count}", String(shakyCount))}
                  </span>
                )}
              </div>
            </div>

            <ProgressBar
              value={progressPercent}
              size="md"
              variant={progressPercent === 100 ? "success" : "default"}
            />

            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <SparklesIcon className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>{t.warmup.tapHint}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Vocabulary Cards Grid */}
      {visibleVocabulary.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center space-y-3">
            <p className="text-sm font-semibold text-muted-foreground">
              {t.warmup.shakyCount.replace("{count}", "0")}
            </p>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFilter("all")}
            >
              {t.warmup.filterAll} ({sortedVocabulary.length})
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleVocabulary.map((item) => {
            const key = normalizeKey(item.word);
            const currentStatus = statusByWord.get(key);
            const isShaky = currentStatus === "shaky";
            const isKnown =
              currentStatus === "learning" || currentStatus === "mastered";
            const cat = categoryConfig[item.category];
            const cefrStyle = item.cefrLevel
              ? DIFFICULTY_CONFIG[item.cefrLevel]?.color
              : undefined;
            const memoryHookPrimary =
              language === "zh"
                ? item.memoryTipZH || item.memoryTip
                : item.memoryTip || item.memoryTipZH;
            const memoryHookSecondary =
              language === "zh"
                ? item.memoryTip && item.memoryTipZH
                  ? item.memoryTip
                  : undefined
                : item.memoryTip && item.memoryTipZH
                  ? item.memoryTipZH
                  : undefined;

            return (
              <div
                key={item.word}
                className={`card-playful overflow-hidden flex flex-col justify-between transition-colors ${
                  isShaky
                    ? "border-coral"
                    : isKnown
                      ? "border-mint/70"
                      : ""
                }`}
              >
                {/* Tinted Category Header Strip */}
                <div
                  className={`px-5 py-3.5 flex items-center justify-between gap-2 flex-wrap ${
                    isShaky
                      ? "bg-tint-coral border-b-2 border-coral/30"
                      : cat.headerTint
                  }`}
                >
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${cat.badgeClass}`}
                    >
                      {cat.label}
                    </span>
                    {item.cefrLevel && cefrStyle && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${cefrStyle}`}
                      >
                        {item.cefrLevel}
                      </span>
                    )}
                    {item.partOfSpeech && (
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-card text-muted-foreground border border-border">
                        {item.partOfSpeech}
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSpeak(item.word)}
                    aria-label={t.vocabulary.playPronunciation}
                    className={`btn-tactile inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border-2 cursor-pointer ${
                      speakingWord === item.word
                        ? "bg-accent text-white border-accent"
                        : "bg-card text-foreground border-border hover:border-accent hover:text-accent"
                    }`}
                  >
                    <VolumeHighIcon className="w-3.5 h-3.5" />
                    {item.pronunciation && (
                      <span className="font-mono">{item.pronunciation}</span>
                    )}
                  </button>
                </div>

                {/* Card Body */}
                <div className="p-5 space-y-4 flex-1">
                  {/* Word + Definitions */}
                  <div>
                    <h3 className="text-2xl font-extrabold text-foreground tracking-tight">
                      {item.word}
                    </h3>
                    {item.definitionCN && (
                      <p className="text-base font-bold text-foreground mt-1">
                        {item.definitionCN}
                      </p>
                    )}
                    <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">
                      {item.definition}
                    </p>
                  </div>

                  {/* Collocations Pills */}
                  {item.collocations && item.collocations.length > 0 && (
                    <div>
                      <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                        {t.warmup.collocations}
                      </span>
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {item.collocations.map((col, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleSpeak(col)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-tint-blue text-accent border border-accent/20 hover:border-accent transition-colors cursor-pointer"
                          >
                            <span>{col}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Synonyms */}
                  {item.synonyms && item.synonyms.length > 0 && (
                    <div className="flex items-center flex-wrap gap-1.5 text-xs">
                      <span className="font-bold text-muted-foreground">
                        {t.warmup.synonyms}:
                      </span>
                      {item.synonyms.map((syn, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-0.5 rounded-full bg-surface border border-border text-foreground font-semibold"
                        >
                          {syn}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Cozy Sunny Memory Tip Callout */}
                  {memoryHookPrimary && (
                    <div className="rounded-xl bg-tint-sun border-2 border-sun/35 p-3.5">
                      <div className="flex items-start gap-2.5">
                        <LightbulbIcon className="w-4 h-4 text-sun shrink-0 mt-0.5" />
                        <div className="min-w-0 text-xs leading-relaxed">
                          <span className="font-extrabold text-foreground mr-1">
                            {t.warmup.memoryTip}:
                          </span>
                          <span className="text-foreground font-medium">
                            {memoryHookPrimary}
                          </span>
                          {memoryHookSecondary && (
                            <p className="text-muted-foreground mt-1">
                              {memoryHookSecondary}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Original Sentence */}
                  {item.originalSentence && (
                    <div className="rounded-xl bg-surface border border-border p-3.5">
                      <span className="block text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1">
                        {t.warmup.exampleSentence}
                      </span>
                      <p className="text-sm text-foreground leading-relaxed italic">
                        &ldquo;
                        {renderSentenceWithHighlight(
                          item.originalSentence,
                          item.word,
                        )}
                        &rdquo;
                      </p>
                    </div>
                  )}
                </div>

                {/* Chunky Tactile 2-State Self-Tag Footer */}
                <div className="grid grid-cols-2 gap-2.5 px-5 py-4 bg-surface/70 border-t-2 border-border/60">
                  <button
                    type="button"
                    onClick={() => handleSetStatus(item.word, "learning")}
                    className={`btn-tactile inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                      isKnown
                        ? "bg-tint-mint text-mint border-mint"
                        : "bg-card text-foreground border-border hover:border-mint hover:text-mint"
                    }`}
                  >
                    <CheckIcon className="w-4 h-4" />
                    {t.warmup.knowIt}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetStatus(item.word, "shaky")}
                    className={`btn-tactile inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-extrabold border-2 cursor-pointer ${
                      isShaky
                        ? "bg-coral/15 text-coral border-coral"
                        : "bg-card text-foreground border-border hover:border-coral hover:text-coral"
                    }`}
                  >
                    <FlagIcon className="w-4 h-4" />
                    {isShaky ? t.warmup.markedShaky : t.warmup.markShaky}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Bottom Advance CTA */}
      <div className="flex justify-end pt-2">
        <Button onClick={onComplete} size="lg">
          {t.warmup.startReading}
          <ArrowRightIcon className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
