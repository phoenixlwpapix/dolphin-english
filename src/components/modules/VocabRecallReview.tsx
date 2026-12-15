"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Card,
  CardContent,
  Button,
  ProgressBar,
  AwardIcon,
  CheckIcon,
  CheckCircleIcon,
  FlagIcon,
  EyeIcon,
  EyeOffIcon,
  VolumeHighIcon,
  LightbulbIcon,
  FishIcon,
  ArrowRightIcon,
  BookAIcon,
  HomeIcon,
  SparklesIcon,
} from "@/components/ui";
import { ArticleReference } from "@/components/course";
import { useI18n } from "@/lib/i18n";
import { tts } from "@/lib/tts";
import { DIFFICULTY_CONFIG, MODULE_TIMES } from "@/lib/constants";
import type {
  ClozeResult,
  RetellBeat,
  VocabMasteryState,
  VocabMasteryStatus,
} from "@/lib/schemas";
import type { WarmupVocabItem } from "./VocabWarmup";
import type { QuizResultItem } from "./PetReadingQuiz";

interface VocabRecallReviewProps {
  vocabulary: WarmupVocabItem[];
  vocabStates: VocabMasteryState[];
  retellPrompts?: RetellBeat[];
  dolphinSummary?: string;
  dolphinSummaryEN?: string;
  articleContent: string;
  clozeResults?: ClozeResult[];
  quizResults?: QuizResultItem[];
  onUpdateVocabState: (
    word: string,
    status: VocabMasteryStatus,
  ) => void | Promise<void>;
  onComplete: () => void | Promise<void>;
  onPracticeShaky: () => void;
  onBackToHome: () => void;
}

function normalizeKey(word: string): string {
  return word.trim().toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildFirstLetterHint(word: string): string {
  const tokens = word.trim().split(/\s+/);
  return tokens
    .map((token) => {
      if (token.length <= 1) return token;
      return `${token[0]}${"_".repeat(Math.min(token.length - 1, 6))}`;
    })
    .join(" ");
}

function renderBlankedSentence(
  sentence: string,
  targetWord: string,
  showFirstLetter: boolean,
) {
  const trimmed = targetWord.trim();
  const blankText = showFirstLetter ? buildFirstLetterHint(trimmed) : "______";

  if (!trimmed) return sentence;

  const stem =
    trimmed.length > 4 && /e$/i.test(trimmed)
      ? trimmed.slice(0, -1)
      : trimmed.length > 4 && /[^aeiou]y$/i.test(trimmed)
        ? trimmed.slice(0, -1)
        : trimmed;

  const pattern = new RegExp(
    `(\\b(?:${escapeRegExp(trimmed)}|${escapeRegExp(stem)})[a-zA-Z]*\\b)`,
    "gi",
  );
  const parts = sentence.split(pattern);

  let replaced = false;
  const nodes = parts.map((part, idx) => {
    if (
      !replaced &&
      part &&
      (part.toLowerCase().startsWith(trimmed.toLowerCase()) ||
        part.toLowerCase().startsWith(stem.toLowerCase()))
    ) {
      replaced = true;
      return (
        <span
          key={idx}
          className="inline-block mx-1 px-3 py-0.5 rounded-lg bg-accent/15 text-accent border border-dashed border-accent/50 font-mono font-bold tracking-wider"
        >
          {blankText}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });

  if (!replaced) {
    return (
      <>
        <span>{sentence}</span>
        <span className="inline-block ml-2 px-3 py-0.5 rounded-lg bg-accent/15 text-accent border border-dashed border-accent/50 font-mono font-bold">
          {blankText}
        </span>
      </>
    );
  }

  return nodes;
}

export function VocabRecallReview({
  vocabulary,
  vocabStates,
  retellPrompts,
  dolphinSummary,
  dolphinSummaryEN,
  articleContent,
  clozeResults = [],
  quizResults = [],
  onUpdateVocabState,
  onComplete,
  onPracticeShaky,
  onBackToHome,
}: VocabRecallReviewProps) {
  const { t, language } = useI18n();

  // Build prioritized initial deck ONCE so mid-sprint Convex mutations don't reshuffle
  const initialPriorities = useMemo(() => {
    const stateMap = new Map<string, VocabMasteryState>();
    for (const s of vocabStates) {
      stateMap.set(normalizeKey(s.word), s);
    }

    const shakyKeys = new Set<string>();
    const ranked = [...vocabulary].sort((a, b) => {
      const sa = stateMap.get(normalizeKey(a.word));
      const sb = stateMap.get(normalizeKey(b.word));

      const rankOf = (s?: VocabMasteryState) => {
        if (s && (s.status === "shaky" || s.mistakes > 0)) return 0;
        if (!s || s.status === "learning") return 1;
        return 2; // mastered last
      };

      return rankOf(sa) - rankOf(sb);
    });

    for (const item of ranked) {
      const st = stateMap.get(normalizeKey(item.word));
      if (st && (st.status === "shaky" || st.mistakes > 0)) {
        shakyKeys.add(normalizeKey(item.word));
      }
    }

    return { ranked, shakyKeys };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [vocabulary]);

  const [activeStep, setActiveStep] = useState<"sprint" | "retell">(() =>
    initialPriorities.ranked.length > 0 ? "sprint" : "retell",
  );
  const [queue, setQueue] = useState<WarmupVocabItem[]>(
    () => initialPriorities.ranked,
  );
  const [clearedWords, setClearedWords] = useState<Set<string>>(
    () => new Set(),
  );
  const [flaggedInSession, setFlaggedInSession] = useState<Set<string>>(
    () => new Set(initialPriorities.shakyKeys),
  );
  const [isRevealed, setIsRevealed] = useState(false);
  const [showFirstLetter, setShowFirstLetter] = useState(false);
  const [usedRetellWords, setUsedRetellWords] = useState<Set<string>>(
    () => new Set(),
  );
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  useEffect(() => {
    return () => {
      tts.stop();
    };
  }, []);

  const currentCard = queue[0];
  const totalDeckSize = initialPriorities.ranked.length;
  const sprintDone = queue.length === 0;
  const sprintProgress =
    totalDeckSize > 0
      ? Math.round((clearedWords.size / totalDeckSize) * 100)
      : 100;

  const sortedBeats = useMemo(() => {
    if (!retellPrompts || retellPrompts.length === 0) return [];
    return [...retellPrompts].sort((a, b) => a.order - b.order);
  }, [retellPrompts]);

  const fallbackKeywords = useMemo(() => {
    const essential = vocabulary
      .filter((v) => v.category === "essential")
      .map((v) => v.word);
    const transferable = vocabulary
      .filter((v) => v.category === "transferable")
      .map((v) => v.word);
    return [...essential, ...transferable].slice(0, 8);
  }, [vocabulary]);

  const totalRetellKeywords = useMemo(() => {
    if (sortedBeats.length > 0) {
      const unique = new Set<string>();
      for (const beat of sortedBeats) {
        for (const kw of beat.keywords) unique.add(normalizeKey(kw));
      }
      return unique.size;
    }
    return fallbackKeywords.length;
  }, [sortedBeats, fallbackKeywords]);

  const handleReveal = () => {
    if (!currentCard) return;
    setIsRevealed(true);
    tts.speak(currentCard.word, { rate: 0.9 });
  };

  const handleStillShaky = async () => {
    if (!currentCard) return;
    const key = normalizeKey(currentCard.word);
    setFlaggedInSession((prev) => new Set(prev).add(key));
    // Re-queue current card to the end of the sprint
    setQueue((prev) => [...prev.slice(1), prev[0]]);
    setIsRevealed(false);
    setShowFirstLetter(false);
    try {
      await onUpdateVocabState(currentCard.word, "shaky");
    } catch (error) {
      console.error("Failed to mark shaky:", error);
    }
  };

  const handleMastered = async () => {
    if (!currentCard) return;
    const key = normalizeKey(currentCard.word);
    setClearedWords((prev) => new Set(prev).add(key));
    setFlaggedInSession((prev) => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    setQueue((prev) => prev.slice(1));
    setIsRevealed(false);
    setShowFirstLetter(false);
    try {
      await onUpdateVocabState(currentCard.word, "mastered");
    } catch (error) {
      console.error("Failed to mark mastered:", error);
    }
  };

  const handleTapKeyword = (kw: string) => {
    tts.speak(kw, { rate: 0.9 });
    const key = normalizeKey(kw);
    setUsedRetellWords((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleFinishLesson = async () => {
    setIsFinishing(true);
    try {
      await onComplete();
      setIsCelebrating(true);
    } catch (error) {
      console.error("Failed to finish course:", error);
    } finally {
      setIsFinishing(false);
    }
  };

  // Compute completion stats from Convex progress + current session
  const celebrationStats = useMemo(() => {
    const masteredCount = Math.max(
      clearedWords.size,
      vocabStates.filter((s) => s.status === "mastered").length,
    );
    const shakyCount = Math.max(
      flaggedInSession.size,
      vocabStates.filter((s) => s.status === "shaky").length,
    );

    const clozeScoreText =
      clozeResults.length > 0
        ? `${Math.round(
            (clozeResults.filter((r) => r.isCorrect).length /
              clozeResults.length) *
              100,
          )}%`
        : "—";

    const readingScoreText =
      quizResults.length > 0
        ? `${Math.round(
            (quizResults.filter((r) => r.isCorrect).length /
              quizResults.length) *
              100,
          )}%`
        : "—";

    return {
      masteredCount,
      shakyCount,
      clozeScoreText,
      readingScoreText,
    };
  }, [clearedWords.size, flaggedInSession.size, vocabStates, clozeResults, quizResults]);

  // Course Completion Celebration View
  if (isCelebrating) {
    return (
      <Card>
        <CardContent className="py-10 sm:py-12 text-center space-y-6">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-success/15 flex items-center justify-center">
            <AwardIcon className="w-10 h-10 text-success" />
          </div>

          <div className="space-y-2 max-w-lg mx-auto">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              {t.recall.celebrationTitle}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t.recall.celebrationDesc}
            </p>
          </div>

          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto pt-2">
            <div className="rounded-xl bg-success/10 border border-success/25 p-4 text-center">
              <div className="text-2xl font-bold text-success">
                {celebrationStats.masteredCount}
              </div>
              <div className="text-xs font-medium text-muted-foreground mt-1">
                {t.recall.statsMastered}
              </div>
            </div>
            <div className="rounded-xl bg-warning/10 border border-warning/25 p-4 text-center">
              <div className="text-2xl font-bold text-warning">
                {celebrationStats.shakyCount}
              </div>
              <div className="text-xs font-medium text-muted-foreground mt-1">
                {t.recall.statsShakySaved}
              </div>
            </div>
            <div className="rounded-xl bg-accent/10 border border-accent/25 p-4 text-center">
              <div className="text-2xl font-bold text-accent">
                {celebrationStats.clozeScoreText}
              </div>
              <div className="text-xs font-medium text-muted-foreground mt-1">
                {t.recall.statsClozeScore}
              </div>
            </div>
            <div className="rounded-xl bg-info/10 border border-info/25 p-4 text-center">
              <div className="text-2xl font-bold text-info">
                {celebrationStats.readingScoreText}
              </div>
              <div className="text-xs font-medium text-muted-foreground mt-1">
                {t.recall.statsReadingScore}
              </div>
            </div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Button onClick={onPracticeShaky} size="lg">
              <BookAIcon className="w-5 h-5" />
              {t.recall.practiceShakyCta}
            </Button>
            <Button variant="secondary" onClick={onBackToHome} size="lg">
              <HomeIcon className="w-5 h-5" />
              {t.recall.backToHome}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeDolphinNote =
    language === "zh"
      ? dolphinSummary || dolphinSummaryEN
      : dolphinSummaryEN || dolphinSummary;
  const dolphinParagraphs = activeDolphinNote
    ? activeDolphinNote
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="space-y-5">
      {/* Header & Sub-Stepper */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center shrink-0">
                <AwardIcon className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {t.recall.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t.course.module} 5 · {MODULE_TIMES[4]} {t.course.minutes} ·{" "}
                  {t.recall.subtitle}
                </p>
              </div>
            </div>
            <ArticleReference content={articleContent} />
          </div>

          {/* Sub-Stepper Tabs */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveStep("sprint")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                activeStep === "sprint"
                  ? "bg-accent text-white"
                  : sprintDone
                    ? "bg-success/15 text-success"
                    : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {sprintDone && activeStep !== "sprint" && (
                <CheckIcon className="w-4 h-4" />
              )}
              {t.recall.partATab}
            </button>
            <button
              type="button"
              onClick={() => setActiveStep("retell")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                activeStep === "retell"
                  ? "bg-accent text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.recall.partBTab}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Part A: Rapid Active Recall Sprint */}
      {activeStep === "sprint" && (
        <Card>
          <CardContent className="space-y-5">
            {sprintDone ? (
              <div className="py-10 text-center space-y-5">
                <div className="w-16 h-16 mx-auto rounded-full bg-success/15 flex items-center justify-center">
                  <CheckCircleIcon className="w-8 h-8 text-success" />
                </div>
                <div className="space-y-1.5 max-w-md mx-auto">
                  <h3 className="text-2xl font-bold text-foreground">
                    {t.recall.sprintComplete}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {t.recall.sprintCompleteDesc}
                  </p>
                </div>
                <Button onClick={() => setActiveStep("retell")} size="lg">
                  {t.recall.continueToRetell}
                  <ArrowRightIcon className="w-5 h-5" />
                </Button>
              </div>
            ) : (
              currentCard && (
                <>
                  {/* Progress Header */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                      <span className="text-muted-foreground">
                        {t.recall.cardProgress
                          .replace("{remaining}", String(queue.length))
                          .replace("{cleared}", String(clearedWords.size))
                          .replace("{total}", String(totalDeckSize))}
                      </span>

                      {flaggedInSession.has(normalizeKey(currentCard.word)) && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-warning/15 text-warning">
                          <FlagIcon className="w-3.5 h-3.5" />
                          {t.recall.shakyPriorityBadge}
                        </span>
                      )}
                    </div>
                    <ProgressBar
                      value={sprintProgress}
                      size="sm"
                      variant={sprintProgress === 100 ? "success" : "default"}
                    />
                  </div>

                  {/* Active Recall Card */}
                  <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 space-y-5">
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <SparklesIcon className="w-3.5 h-3.5 text-accent shrink-0" />
                      <span>{t.recall.fillRecallHint}</span>
                    </p>

                    {/* Cloze Sentence Prompt */}
                    <div className="rounded-xl bg-muted/50 border border-border p-4 sm:p-5">
                      <p className="text-lg sm:text-xl leading-relaxed text-foreground">
                        &ldquo;
                        {isRevealed
                          ? currentCard.originalSentence
                          : renderBlankedSentence(
                              currentCard.originalSentence,
                              currentCard.word,
                              showFirstLetter,
                            )}
                        &rdquo;
                      </p>
                    </div>

                    {/* Meaning & Grammar Hint */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center flex-wrap gap-2">
                        {currentCard.partOfSpeech && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground">
                            {currentCard.partOfSpeech}
                          </span>
                        )}
                        {currentCard.cefrLevel && (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              DIFFICULTY_CONFIG[currentCard.cefrLevel]?.color ??
                              ""
                            }`}
                          >
                            {currentCard.cefrLevel}
                          </span>
                        )}
                        <span className="text-base font-bold text-foreground">
                          {currentCard.definitionCN || currentCard.definition}
                        </span>
                      </div>

                      {!isRevealed && (
                        <button
                          type="button"
                          onClick={() => setShowFirstLetter((prev) => !prev)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                            showFirstLetter
                              ? "bg-accent/15 text-accent border-accent/35"
                              : "bg-muted text-muted-foreground border-border hover:text-foreground"
                          }`}
                        >
                          {showFirstLetter ? (
                            <EyeOffIcon className="w-3.5 h-3.5" />
                          ) : (
                            <EyeIcon className="w-3.5 h-3.5" />
                          )}
                          {t.recall.showFirstLetter}
                        </button>
                      )}
                    </div>

                    {/* Revealed Answer Details */}
                    {isRevealed ? (
                      <div className="space-y-4 pt-4 border-t border-border">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-2xl sm:text-3xl font-bold text-accent">
                              {currentCard.word}
                            </div>
                            {currentCard.pronunciation && (
                              <span className="text-sm font-mono text-muted-foreground">
                                {currentCard.pronunciation}
                              </span>
                            )}
                          </div>

                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() =>
                              tts.speak(currentCard.word, { rate: 0.9 })
                            }
                          >
                            <VolumeHighIcon className="w-4 h-4" />
                            {t.vocabulary.playPronunciation}
                          </Button>
                        </div>

                        <p className="text-sm text-muted-foreground">
                          {currentCard.definition}
                        </p>

                        {currentCard.collocations &&
                          currentCard.collocations.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {currentCard.collocations.map((col, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => tts.speak(col, { rate: 0.9 })}
                                  className="px-2.5 py-1 rounded-full text-xs font-medium bg-accent/10 text-accent hover:bg-accent/20 transition-colors cursor-pointer"
                                >
                                  {col}
                                </button>
                              ))}
                            </div>
                          )}

                        {(currentCard.memoryTipZH || currentCard.memoryTip) && (
                          <div className="rounded-lg bg-warning/10 border border-warning/25 p-3 flex items-start gap-2 text-xs leading-relaxed">
                            <LightbulbIcon className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold text-foreground mr-1">
                                {t.warmup.memoryTip}:
                              </span>
                              <span className="text-foreground">
                                {language === "zh"
                                  ? currentCard.memoryTipZH ||
                                    currentCard.memoryTip
                                  : currentCard.memoryTip ||
                                    currentCard.memoryTipZH}
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Self-Rate Buttons */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                          <button
                            type="button"
                            onClick={handleStillShaky}
                            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border-2 border-warning/60 bg-warning/10 text-warning font-bold text-sm hover:bg-warning hover:text-white transition-colors cursor-pointer"
                          >
                            <FlagIcon className="w-4 h-4" />
                            {t.recall.stillShaky}
                          </button>
                          <button
                            type="button"
                            onClick={handleMastered}
                            className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border-2 border-success bg-success text-white font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            <CheckCircleIcon className="w-4 h-4" />
                            {t.recall.gotItMastered}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-center pt-2">
                        <Button onClick={handleReveal} size="lg">
                          <EyeIcon className="w-5 h-5" />
                          {t.recall.revealAnswer}
                        </Button>
                      </div>
                    )}
                  </div>
                </>
              )
            )}
          </CardContent>
        </Card>
      )}

      {/* Part B: Keyword Retell & Dolphin Notes */}
      {activeStep === "retell" && (
        <div className="space-y-5">
          {/* Keyword Retell Card */}
          <Card>
            <CardContent className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-lg font-bold text-foreground">
                    {t.recall.retellTitle}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-0.5">
                    {t.recall.retellHint}
                  </p>
                </div>
                {totalRetellKeywords > 0 && (
                  <span className="px-3 py-1 rounded-full bg-accent/15 text-accent text-xs font-semibold">
                    {t.recall.usedWordsCount
                      .replace("{used}", String(usedRetellWords.size))
                      .replace("{total}", String(totalRetellKeywords))}
                  </span>
                )}
              </div>

              {sortedBeats.length > 0 ? (
                <div className="space-y-3">
                  {sortedBeats.map((beat) => (
                    <div
                      key={beat.order}
                      className="rounded-xl bg-muted/40 border border-border p-4 space-y-3"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-7 h-7 rounded-full bg-accent text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {beat.order}
                        </span>
                        <div className="space-y-0.5">
                          <p className="text-base font-semibold text-foreground">
                            {language === "zh" ? beat.cueZh : beat.cueEn}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {language === "zh" ? beat.cueEn : beat.cueZh}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pl-10">
                        {beat.keywords.map((kw, idx) => {
                          const isUsed = usedRetellWords.has(normalizeKey(kw));
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleTapKeyword(kw)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                                isUsed
                                  ? "bg-success/15 text-success border-success/45"
                                  : "bg-card text-foreground border-border hover:border-accent hover:text-accent"
                              }`}
                            >
                              {isUsed ? (
                                <CheckIcon className="w-3.5 h-3.5" />
                              ) : (
                                <VolumeHighIcon className="w-3.5 h-3.5 text-muted-foreground" />
                              )}
                              <span>{kw}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 p-4 rounded-xl bg-muted/40 border border-border">
                  {fallbackKeywords.map((kw, idx) => {
                    const isUsed = usedRetellWords.has(normalizeKey(kw));
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleTapKeyword(kw)}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold border transition-colors cursor-pointer ${
                          isUsed
                            ? "bg-success/15 text-success border-success/45"
                            : "bg-card text-foreground border-border hover:border-accent hover:text-accent"
                        }`}
                      >
                        {isUsed ? (
                          <CheckIcon className="w-3.5 h-3.5" />
                        ) : (
                          <VolumeHighIcon className="w-3.5 h-3.5 text-muted-foreground" />
                        )}
                        <span>{kw}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dolphin Tutor Handwritten Summary */}
          {dolphinParagraphs.length > 0 && (
            <Card>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3.5 rounded-xl bg-accent/10 border border-accent/20 p-4">
                  <div className="w-11 h-11 rounded-full bg-accent text-white flex items-center justify-center shrink-0">
                    <FishIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-foreground text-base">
                      {t.recall.dolphinNotesTitle}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {t.recall.dolphinNotesDesc}
                    </p>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-2xl bg-warning/10 border-2 border-dashed border-warning/35 p-5 sm:p-7">
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-warning/50" />
                  <div
                    className={`space-y-3.5 pl-3 text-foreground ${
                      language === "zh"
                        ? "font-handwriting-zh text-lg sm:text-xl tracking-wide"
                        : "font-handwriting text-lg sm:text-xl"
                    }`}
                  >
                    {dolphinParagraphs.map((para, idx) => {
                      const isBullet =
                        para.startsWith("-") || para.startsWith("•");
                      const cleanText = isBullet
                        ? para.substring(1).trim()
                        : para;

                      if (isBullet) {
                        return (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-accent shrink-0 mt-1">•</span>
                            <span className="leading-relaxed">{cleanText}</span>
                          </div>
                        );
                      }

                      return (
                        <p key={idx} className="leading-relaxed">
                          {para}
                        </p>
                      );
                    })}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Finish Course CTA */}
          <div className="flex justify-end pt-1">
            <Button
              onClick={handleFinishLesson}
              isLoading={isFinishing}
              size="lg"
            >
              <AwardIcon className="w-5 h-5" />
              {t.recall.finishCourse}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
