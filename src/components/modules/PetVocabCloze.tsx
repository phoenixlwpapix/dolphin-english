"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import {
  Card,
  CardContent,
  Button,
  PuzzleIcon,
  CheckIcon,
  CheckFilledIcon,
  XFilledIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightIcon,
  RotateCwIcon,
  RefreshCwIcon,
  VolumeHighIcon,
  LightbulbIcon,
  FlagIcon,
  HelpCircleIcon,
  AwardIcon,
} from "@/components/ui";
import { ArticleReference } from "@/components/course";
import { useI18n } from "@/lib/i18n";
import { tts } from "@/lib/tts";
import { MODULE_TIMES } from "@/lib/constants";
import {
  isV2Analysis,
  type ClozeBlank,
  type ClozeResult,
  type ClozeSkill,
  type ClozeTest,
  type VocabContextResult,
  type VocabContextStyle,
  type VocabInContextQuestion,
} from "@/lib/schemas";
import type { WarmupVocabItem } from "./VocabWarmup";

interface PetVocabClozeProps {
  analyzedData: {
    schemaVersion?: number;
    clozeTest?: ClozeTest;
    vocabInContext?: VocabInContextQuestion[];
    vocabulary: WarmupVocabItem[];
  };
  articleContent: string;
  canUpgrade: boolean;
  onRequestUpgrade?: () => void;
  onSaveClozeResults: (results: ClozeResult[]) => void | Promise<void>;
  onSaveVocabContextResults: (
    results: VocabContextResult[],
  ) => void | Promise<void>;
  onComplete: () => void;
}

function normalizeKey(word: string): string {
  return word.trim().toLowerCase();
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightTargetInSentence(sentence: string, targetWord: string) {
  const trimmed = targetWord.trim();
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

  return parts.map((part, idx) => {
    if (
      part &&
      (part.toLowerCase().startsWith(trimmed.toLowerCase()) ||
        part.toLowerCase().startsWith(stem.toLowerCase()))
    ) {
      return (
        <span
          key={idx}
          className="bg-accent/15 text-accent font-semibold px-1.5 py-0.5 rounded"
        >
          {part}
        </span>
      );
    }
    return part;
  });
}

export function PetVocabCloze({
  analyzedData,
  articleContent,
  canUpgrade,
  onRequestUpgrade,
  onSaveClozeResults,
  onSaveVocabContextResults,
  onComplete,
}: PetVocabClozeProps) {
  const { t, language } = useI18n();
  const isV2 = isV2Analysis(analyzedData);

  const [activePart, setActivePart] = useState<"partA" | "partB">("partA");
  const [partACompleted, setPartACompleted] = useState(false);

  useEffect(() => {
    return () => {
      tts.stop();
    };
  }, []);

  // Legacy V1 graceful fallback
  if (
    !isV2 ||
    !analyzedData.clozeTest ||
    !analyzedData.vocabInContext ||
    analyzedData.vocabInContext.length === 0
  ) {
    return (
      <Card>
        <CardContent className="py-10 text-center space-y-5 max-w-xl mx-auto">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-warning/15 flex items-center justify-center">
            <PuzzleIcon className="w-8 h-8 text-warning" />
          </div>
          <div className="space-y-2">
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-warning/15 text-warning">
              {t.upgrade.badgeV1}
            </span>
            <h2 className="text-xl font-bold text-foreground">
              {t.cloze.legacyTitle}
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {t.cloze.legacyDesc}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            {canUpgrade && onRequestUpgrade && (
              <Button onClick={onRequestUpgrade} size="md">
                <RefreshCwIcon className="w-4 h-4" />
                {t.upgrade.upgradeButton}
              </Button>
            )}
            <Button variant="secondary" onClick={onComplete} size="md">
              {t.cloze.skipForNow}
              <ArrowRightIcon className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Sub-Stepper */}
      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center shrink-0">
                <PuzzleIcon className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground">
                  {t.cloze.title}
                </h2>
                <p className="text-sm text-muted-foreground">
                  {t.course.module} 3 · {MODULE_TIMES[2]} {t.course.minutes} ·{" "}
                  {t.cloze.subtitle}
                </p>
              </div>
            </div>
            <ArticleReference content={articleContent} />
          </div>

          {/* 2-Part Sub-Stepper */}
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setActivePart("partA")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
                activePart === "partA"
                  ? "bg-accent text-white"
                  : partACompleted
                    ? "bg-success/15 text-success hover:bg-success/25"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {partACompleted && activePart !== "partA" && (
                <CheckIcon className="w-4 h-4" />
              )}
              {t.cloze.partATab}
            </button>
            <button
              type="button"
              onClick={() => partACompleted && setActivePart("partB")}
              disabled={!partACompleted}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
                activePart === "partB"
                  ? "bg-accent text-white cursor-pointer"
                  : partACompleted
                    ? "bg-muted text-foreground hover:bg-accent/15 cursor-pointer"
                    : "bg-muted text-muted-foreground opacity-60 cursor-not-allowed"
              }`}
            >
              {t.cloze.partBTab}
            </button>
          </div>
        </CardContent>
      </Card>

      {activePart === "partA" ? (
        <ClozePartA
          clozeTest={analyzedData.clozeTest}
          language={language}
          t={t}
          onSaveClozeResults={onSaveClozeResults}
          onContinueToPartB={() => {
            setPartACompleted(true);
            setActivePart("partB");
          }}
        />
      ) : (
        <VocabInContextPartB
          questions={analyzedData.vocabInContext}
          vocabulary={analyzedData.vocabulary}
          language={language}
          t={t}
          onSaveVocabContextResults={onSaveVocabContextResults}
          onComplete={onComplete}
        />
      )}
    </div>
  );
}

/* ============================================================================
 * Part A: PET Part 5 Multiple-Choice Cloze
 * ========================================================================== */

interface ClozePartAProps {
  clozeTest: ClozeTest;
  language: "zh" | "en";
  t: ReturnType<typeof useI18n>["t"];
  onSaveClozeResults: (results: ClozeResult[]) => void | Promise<void>;
  onContinueToPartB: () => void;
}

function ClozePartA({
  clozeTest,
  language,
  t,
  onSaveClozeResults,
  onContinueToPartB,
}: ClozePartAProps) {
  const sortedBlanks = useMemo(
    () => [...clozeTest.blanks].sort((a, b) => a.number - b.number),
    [clozeTest.blanks],
  );

  const blankByNumber = useMemo(() => {
    const map = new Map<number, ClozeBlank>();
    for (const blank of sortedBlanks) {
      map.set(blank.number, blank);
    }
    return map;
  }, [sortedBlanks]);

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [lockedCorrectNumbers, setLockedCorrectNumbers] = useState<Set<number>>(
    () => new Set(),
  );
  const [isGraded, setIsGraded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeBlankNumber, setActiveBlankNumber] = useState<number>(
    () => sortedBlanks[0]?.number ?? 1,
  );

  const skillLabels: Record<ClozeSkill, string> = {
    collocation: t.cloze.skills.collocation,
    meaning: t.cloze.skills.meaning,
    "phrasal-verb": t.cloze.skills.phrasalVerb,
    "grammar-link": t.cloze.skills.grammarLink,
  };

  const filledCount = sortedBlanks.filter(
    (b) => answers[b.number] !== undefined,
  ).length;
  const allFilled = filledCount === sortedBlanks.length;

  const missedBlanks = useMemo(() => {
    if (!isGraded) return [];
    return sortedBlanks.filter((b) => answers[b.number] !== b.correctAnswer);
  }, [isGraded, sortedBlanks, answers]);

  const correctCount = isGraded
    ? sortedBlanks.length - missedBlanks.length
    : 0;

  const activeBlank = blankByNumber.get(activeBlankNumber) ?? sortedBlanks[0];

  const handleSelectOption = useCallback(
    (blankNumber: number, optionIndex: number) => {
      if (isGraded || lockedCorrectNumbers.has(blankNumber)) return;

      const next = { ...answers, [blankNumber]: optionIndex };
      setAnswers(next);

      // Auto-advance to the next unfilled editable blank
      const currentIdx = sortedBlanks.findIndex(
        (b) => b.number === blankNumber,
      );
      const orderedAfter = [
        ...sortedBlanks.slice(currentIdx + 1),
        ...sortedBlanks.slice(0, currentIdx),
      ];
      const nextUnfilled = orderedAfter.find(
        (b) =>
          !lockedCorrectNumbers.has(b.number) && next[b.number] === undefined,
      );
      if (nextUnfilled) {
        setActiveBlankNumber(nextUnfilled.number);
      }
    },
    [answers, isGraded, lockedCorrectNumbers, sortedBlanks],
  );

  const handleCheckAll = async () => {
    if (!allFilled) return;
    setIsSaving(true);
    try {
      const results: ClozeResult[] = sortedBlanks.map((blank) => {
        const selected = answers[blank.number] ?? -1;
        return {
          blankNumber: blank.number,
          selectedAnswer: selected,
          isCorrect: selected === blank.correctAnswer,
          targetWord: blank.targetWord,
        };
      });

      await onSaveClozeResults(results);
      setIsGraded(true);

      const firstWrong = results.find((r) => !r.isCorrect);
      if (firstWrong) {
        setActiveBlankNumber(firstWrong.blankNumber);
      } else if (sortedBlanks[0]) {
        setActiveBlankNumber(sortedBlanks[0].number);
      }
    } catch (error) {
      console.error("Failed to save cloze results:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleRetryMissed = () => {
    const newLocked = new Set(lockedCorrectNumbers);
    const nextAnswers: Record<number, number> = {};

    for (const blank of sortedBlanks) {
      if (answers[blank.number] === blank.correctAnswer) {
        newLocked.add(blank.number);
        nextAnswers[blank.number] = answers[blank.number];
      }
    }

    setLockedCorrectNumbers(newLocked);
    setAnswers(nextAnswers);
    setIsGraded(false);

    const firstRetryBlank = sortedBlanks.find((b) => !newLocked.has(b.number));
    if (firstRetryBlank) {
      setActiveBlankNumber(firstRetryBlank.number);
    }
  };

  const handleStepBlank = (delta: -1 | 1) => {
    const idx = sortedBlanks.findIndex((b) => b.number === activeBlankNumber);
    if (idx === -1) return;
    const nextIdx =
      (idx + delta + sortedBlanks.length) % sortedBlanks.length;
    setActiveBlankNumber(sortedBlanks[nextIdx].number);
  };

  const passageParagraphs = useMemo(
    () =>
      clozeTest.passage
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean),
    [clozeTest.passage],
  );

  const renderClozeParagraph = (paragraph: string, pIdx: number) => {
    const tokens = paragraph.split(/(\{\{\d+\}\})/g);

    return (
      <p key={pIdx} className="mb-5 last:mb-0 leading-loose">
        {tokens.map((token, tIdx) => {
          const match = /^\{\{(\d+)\}\}$/.exec(token);
          if (!match) return <span key={tIdx}>{token}</span>;

          const num = Number(match[1]);
          const blank = blankByNumber.get(num);
          if (!blank) return <span key={tIdx}>{token}</span>;

          const pickedIndex = answers[num];
          const pickedWord =
            pickedIndex !== undefined ? blank.options[pickedIndex] : undefined;
          const correctWord = blank.options[blank.correctAnswer];
          const isSelected = activeBlankNumber === num;
          const isLockedCorrect = lockedCorrectNumbers.has(num);

          if (isGraded) {
            const isRight = pickedIndex === blank.correctAnswer;
            return (
              <button
                key={tIdx}
                type="button"
                onClick={() => setActiveBlankNumber(num)}
                className={`inline-flex items-center gap-1 mx-1 px-2.5 py-0.5 rounded-lg text-base font-semibold border align-baseline transition-all cursor-pointer ${
                  isRight
                    ? "bg-success/15 text-success border-success/40"
                    : "bg-error/15 text-error border-error/40"
                } ${isSelected ? "ring-2 ring-accent" : ""}`}
              >
                <span className="text-xs opacity-75">{num}.</span>
                {isRight ? (
                  <>
                    <span>{correctWord}</span>
                    <CheckIcon className="w-3.5 h-3.5 shrink-0" />
                  </>
                ) : (
                  <>
                    {pickedWord && (
                      <span className="line-through opacity-75 mr-1">
                        {pickedWord}
                      </span>
                    )}
                    <span className="text-success font-bold">{correctWord}</span>
                  </>
                )}
              </button>
            );
          }

          return (
            <button
              key={tIdx}
              type="button"
              onClick={() => setActiveBlankNumber(num)}
              className={`inline-flex items-center gap-1 mx-1 px-2.5 py-0.5 rounded-lg text-base align-baseline transition-all cursor-pointer ${
                isLockedCorrect
                  ? "bg-success/15 text-success border border-success/40 font-semibold"
                  : isSelected
                    ? "ring-2 ring-accent bg-accent/10 text-accent font-semibold border border-accent/40"
                    : pickedWord
                      ? "bg-accent/10 text-foreground font-semibold border border-accent/35 hover:border-accent"
                      : "bg-muted text-muted-foreground border-b-2 border-dashed border-accent/60 hover:bg-accent/10"
              }`}
            >
              <span className="text-xs font-bold opacity-80">{num}.</span>
              <span>{pickedWord ?? "____"}</span>
            </button>
          );
        })}
      </p>
    );
  };

  return (
    <div className="space-y-5">
      {/* Passage Card */}
      <Card>
        <CardContent className="space-y-5">
          {/* Instruction & Progress */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border/60">
            <div>
              {clozeTest.title && (
                <h3 className="text-base font-bold text-foreground mb-0.5">
                  {clozeTest.title}
                </h3>
              )}
              <p className="text-sm text-muted-foreground">
                {language === "zh"
                  ? clozeTest.instructionZh
                  : clozeTest.instructionEn}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-muted text-xs font-semibold text-foreground">
              {t.cloze.filledProgress
                .replace("{filled}", String(filledCount))
                .replace("{total}", String(sortedBlanks.length))}
            </span>
          </div>

          {!isGraded && (
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <HelpCircleIcon className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>{t.cloze.selectBlankHint}</span>
            </p>
          )}

          {/* Cloze Passage */}
          <div className="rounded-xl bg-muted/40 border border-border p-5 sm:p-6 text-lg text-foreground">
            {passageParagraphs.map((para, idx) =>
              renderClozeParagraph(para, idx),
            )}
          </div>

          {/* Grading Summary Banner */}
          {isGraded && (
            <div
              className={`rounded-xl p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                missedBlanks.length === 0
                  ? "bg-success/10 border-success/35"
                  : "bg-warning/10 border-warning/35"
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  {missedBlanks.length === 0 ? (
                    <CheckFilledIcon className="w-5 h-5 text-success shrink-0" />
                  ) : (
                    <FlagIcon className="w-5 h-5 text-warning shrink-0" />
                  )}
                  <span>
                    {missedBlanks.length === 0
                      ? t.cloze.allBlanksCorrect
                      : t.cloze.scoreSummary
                          .replace("{score}", String(correctCount))
                          .replace("{total}", String(sortedBlanks.length))}
                  </span>
                </div>
                {missedBlanks.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {t.cloze.autoFlaggedShaky}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {missedBlanks.length > 0 && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleRetryMissed}
                  >
                    <RotateCwIcon className="w-4 h-4" />
                    {t.cloze.retryMissed.replace(
                      "{count}",
                      String(missedBlanks.length),
                    )}
                  </Button>
                )}
                <Button
                  size="sm"
                  variant={missedBlanks.length === 0 ? "primary" : "outline"}
                  onClick={onContinueToPartB}
                >
                  {t.cloze.continueToPartB}
                  <ArrowRightIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Docked A/B/C/D Choice Tray (pre-grading) */}
      {!isGraded && activeBlank && (
        <div className="sticky bottom-4 z-20 rounded-2xl bg-card border-2 border-accent/35 p-4 sm:p-5 shadow-lg space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-accent text-white text-xs font-bold">
                {t.cloze.blankLabel.replace("{num}", String(activeBlank.number))}
              </span>
              {lockedCorrectNumbers.has(activeBlank.number) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success/15 text-success text-xs font-semibold">
                  <CheckIcon className="w-3.5 h-3.5" />
                  {t.quiz.correct}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStepBlank(-1)}
                aria-label={t.common.previous}
                className="p-1.5 rounded-lg border border-border bg-surface text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepBlank(1)}
                aria-label={t.common.next}
                className="p-1.5 rounded-lg border border-border bg-surface text-foreground hover:bg-muted transition-colors cursor-pointer"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4 Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {activeBlank.options.map((opt, idx) => {
              const isPicked = answers[activeBlank.number] === idx;
              const isLocked = lockedCorrectNumbers.has(activeBlank.number);

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectOption(activeBlank.number, idx)}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                    isLocked && isPicked
                      ? "bg-success/15 border-success/50 text-foreground cursor-default"
                      : isPicked
                        ? "bg-accent/15 border-accent text-foreground ring-1 ring-accent cursor-pointer"
                        : isLocked
                          ? "bg-muted/40 border-border text-muted-foreground opacity-60 cursor-not-allowed"
                          : "bg-surface border-border text-foreground hover:border-accent/60 hover:bg-accent/5 cursor-pointer"
                  }`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isPicked
                        ? "bg-accent text-white"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-base font-medium">{opt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end pt-1">
            <Button
              onClick={handleCheckAll}
              disabled={!allFilled}
              isLoading={isSaving}
              size="md"
            >
              <CheckIcon className="w-4 h-4" />
              {t.cloze.checkAll}
            </Button>
          </div>
        </div>
      )}

      {/* Bilingual PET Coaching Card (post-grading) */}
      {isGraded && activeBlank && (
        <Card className="border-accent/30">
          <CardContent className="space-y-4">
            {/* Blank selector pills */}
            <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <LightbulbIcon className="w-4 h-4 text-accent" />
                <h3 className="text-sm font-bold text-foreground">
                  {t.cloze.coachingTitle}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {sortedBlanks.map((b) => {
                  const isRight = answers[b.number] === b.correctAnswer;
                  const isActive = b.number === activeBlank.number;
                  return (
                    <button
                      key={b.number}
                      type="button"
                      onClick={() => setActiveBlankNumber(b.number)}
                      className={`w-8 h-8 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                        isRight
                          ? "bg-success/15 text-success border-success/40"
                          : "bg-error/15 text-error border-error/40"
                      } ${isActive ? "ring-2 ring-accent scale-105" : ""}`}
                    >
                      {b.number}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Coaching Metadata */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-accent/15 text-accent text-xs font-bold">
                {t.cloze.blankLabel.replace("{num}", String(activeBlank.number))}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-info/15 text-info text-xs font-semibold">
                {skillLabels[activeBlank.testedSkill]}
              </span>
              <button
                type="button"
                onClick={() => tts.speak(activeBlank.targetWord, { rate: 0.9 })}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-muted text-foreground hover:bg-accent/15 hover:text-accent text-xs font-semibold transition-colors cursor-pointer"
              >
                <span>
                  {t.cloze.targetWord}: {activeBlank.targetWord}
                </span>
                <VolumeHighIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Options Review */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {activeBlank.options.map((opt, idx) => {
                const isCorrectOpt = idx === activeBlank.correctAnswer;
                const isUserWrong =
                  idx === answers[activeBlank.number] && !isCorrectOpt;
                return (
                  <div
                    key={idx}
                    className={`px-3 py-2 rounded-lg border text-sm font-medium flex items-center gap-2 ${
                      isCorrectOpt
                        ? "bg-success/15 border-success/45 text-success font-semibold"
                        : isUserWrong
                          ? "bg-error/15 border-error/45 text-error line-through"
                          : "bg-muted/40 border-border text-muted-foreground"
                    }`}
                  >
                    <span className="text-xs font-bold">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="truncate">{opt}</span>
                  </div>
                );
              })}
            </div>

            {/* Bilingual Explanation */}
            <div className="rounded-xl bg-muted/50 border border-border p-4 space-y-2">
              <p className="text-sm font-medium text-foreground leading-relaxed">
                {language === "zh"
                  ? activeBlank.explanationZH
                  : activeBlank.explanation}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === "zh"
                  ? activeBlank.explanation
                  : activeBlank.explanationZH}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

/* ============================================================================
 * Part B: Word-in-Context MCQ
 * ========================================================================== */

interface VocabInContextPartBProps {
  questions: VocabInContextQuestion[];
  vocabulary: WarmupVocabItem[];
  language: "zh" | "en";
  t: ReturnType<typeof useI18n>["t"];
  onSaveVocabContextResults: (
    results: VocabContextResult[],
  ) => void | Promise<void>;
  onComplete: () => void;
}

function VocabInContextPartB({
  questions,
  vocabulary,
  language,
  t,
  onSaveVocabContextResults,
  onComplete,
}: VocabInContextPartBProps) {
  const [activeIds, setActiveIds] = useState<string[]>(() =>
    questions.map((q) => q.id),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [wrongInRound, setWrongInRound] = useState<string[]>([]);
  const [allResults, setAllResults] = useState<Map<string, VocabContextResult>>(
    () => new Map(),
  );
  const [round, setRound] = useState(1);
  const [showRetryCard, setShowRetryCard] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const vocabByWord = useMemo(() => {
    const map = new Map<string, WarmupVocabItem>();
    for (const item of vocabulary) {
      map.set(normalizeKey(item.word), item);
    }
    return map;
  }, [vocabulary]);

  const activeQuestions = useMemo(
    () => questions.filter((q) => activeIds.includes(q.id)),
    [questions, activeIds],
  );

  const question = activeQuestions[currentIndex];
  const isLast = currentIndex === activeQuestions.length - 1;
  const isCorrect = selectedAnswer === question?.correctAnswer;

  const styleLabels: Record<VocabContextStyle, string> = {
    synonym: t.cloze.styles.synonym,
    definition: t.cloze.styles.definition,
    "usage-match": t.cloze.styles.usageMatch,
  };

  const handleCheck = () => {
    if (selectedAnswer === null || !question) return;
    setIsChecked(true);

    const result: VocabContextResult = {
      questionId: question.id,
      targetWord: question.targetWord,
      selectedAnswer,
      isCorrect: selectedAnswer === question.correctAnswer,
    };

    setAllResults((prev) => {
      const next = new Map(prev);
      next.set(question.id, result);
      return next;
    });

    if (!result.isCorrect) {
      setWrongInRound((prev) =>
        prev.includes(question.id) ? prev : [...prev, question.id],
      );
    }
  };

  const handleNext = async () => {
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsChecked(false);
      return;
    }

    setIsSaving(true);
    try {
      const resultsArray = Array.from(allResults.values());
      await onSaveVocabContextResults(resultsArray);
    } catch (error) {
      console.error("Failed to save vocab context results:", error);
    } finally {
      setIsSaving(false);
    }

    if (wrongInRound.length > 0) {
      setShowRetryCard(true);
    } else {
      setIsFinished(true);
    }
  };

  const handleRetryWrong = () => {
    setActiveIds(wrongInRound);
    setWrongInRound([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsChecked(false);
    setShowRetryCard(false);
    setRound((prev) => prev + 1);
  };

  if (showRetryCard) {
    return (
      <Card>
        <CardContent className="py-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-warning/15 flex items-center justify-center">
            <FlagIcon className="w-8 h-8 text-warning" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-bold text-foreground">
              {t.quiz.needsRetry}
            </h3>
            <p className="text-sm text-muted-foreground">
              {t.cloze.autoFlaggedShaky}
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={handleRetryWrong} size="md">
              <RotateCwIcon className="w-4 h-4" />
              {t.cloze.retryWrongContext.replace(
                "{count}",
                String(wrongInRound.length),
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isFinished) {
    return (
      <Card>
        <CardContent className="py-10 text-center space-y-5">
          <div className="w-16 h-16 mx-auto rounded-full bg-success/15 flex items-center justify-center">
            <AwardIcon className="w-8 h-8 text-success" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-2xl font-bold text-foreground">
              {t.cloze.partBComplete}
            </h3>
            <p className="text-sm text-muted-foreground">
              {t.quiz.score}: {questions.length} / {questions.length}
            </p>
          </div>
          <Button onClick={onComplete} size="lg">
            {t.cloze.proceedToReadingQuiz}
            <ArrowRightIcon className="w-5 h-5" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!question) return null;

  const matchedVocab = vocabByWord.get(normalizeKey(question.targetWord));
  const memoryTipText =
    language === "zh"
      ? matchedVocab?.memoryTipZH || matchedVocab?.memoryTip
      : matchedVocab?.memoryTip || matchedVocab?.memoryTipZH;

  return (
    <Card>
      <CardContent className="space-y-5">
        {/* Top Progress & Style Badge */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            {round > 1 && (
              <span className="px-2 py-0.5 rounded-full bg-warning/15 text-warning text-xs font-semibold">
                {t.quiz.round}
                {round}
                {t.quiz.roundSuffix}
              </span>
            )}
            <span className="font-medium">
              {t.quiz.question} {currentIndex + 1} {t.quiz.of}{" "}
              {activeQuestions.length}
            </span>
          </div>

          <span className="px-3 py-1 rounded-full bg-info/15 text-info text-xs font-semibold">
            {styleLabels[question.questionStyle]}
          </span>
        </div>

        {/* Article Sentence with Target Word Highlighted + TTS */}
        <div className="rounded-xl bg-muted/50 border border-border p-4 sm:p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              {t.cloze.sentenceFromArticle}
            </span>
            <button
              type="button"
              onClick={() => tts.speak(question.sentence, { rate: 0.95 })}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-card border border-border text-xs font-semibold text-foreground hover:border-accent hover:text-accent transition-colors cursor-pointer"
            >
              <VolumeHighIcon className="w-3.5 h-3.5" />
              {t.vocabulary.playPronunciation}
            </button>
          </div>
          <p className="text-lg sm:text-xl leading-relaxed text-foreground">
            &ldquo;
            {highlightTargetInSentence(question.sentence, question.targetWord)}
            &rdquo;
          </p>
        </div>

        {/* Bilingual Question Prompt */}
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-foreground">
            {language === "zh" ? question.questionZh : question.questionEn}
          </h3>
          <p className="text-sm text-muted-foreground">
            {language === "zh" ? question.questionEn : question.questionZh}
          </p>
        </div>

        {/* 4 Options */}
        <div className="space-y-2.5">
          {question.options.map((option, idx) => {
            let optionStyle =
              "border-border bg-surface hover:border-accent/60 hover:bg-accent/5";
            if (isChecked) {
              if (idx === question.correctAnswer) {
                optionStyle = "border-success bg-success/10";
              } else if (idx === selectedAnswer && !isCorrect) {
                optionStyle = "border-error bg-error/10";
              }
            } else if (selectedAnswer === idx) {
              optionStyle = "border-accent bg-accent/10 ring-1 ring-accent";
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={isChecked}
                onClick={() => !isChecked && setSelectedAnswer(idx)}
                className={`w-full p-4 rounded-xl border text-left transition-all ${optionStyle} ${
                  isChecked ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isChecked && idx === question.correctAnswer
                        ? "bg-success text-white"
                        : isChecked && idx === selectedAnswer && !isCorrect
                          ? "bg-error text-white"
                          : selectedAnswer === idx
                            ? "bg-accent text-white"
                            : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-base text-foreground">{option}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Instant Feedback + Bilingual Explanation + Memory Tip */}
        {isChecked && (
          <div
            className={`rounded-xl p-4 border space-y-3 ${
              isCorrect
                ? "bg-success/10 border-success/35"
                : "bg-error/10 border-error/35"
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {isCorrect ? (
                <>
                  <CheckFilledIcon className="w-5 h-5 text-success" />
                  <span className="text-success">{t.quiz.correct}</span>
                </>
              ) : (
                <>
                  <XFilledIcon className="w-5 h-5 text-error" />
                  <span className="text-error">{t.quiz.incorrect}</span>
                </>
              )}
            </div>

            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground leading-relaxed">
                {language === "zh"
                  ? question.explanationZH
                  : question.explanation}
              </p>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {language === "zh"
                  ? question.explanation
                  : question.explanationZH}
              </p>
            </div>

            {memoryTipText && (
              <div className="rounded-lg bg-card border border-border/80 p-3 flex items-start gap-2 text-xs">
                <LightbulbIcon className="w-4 h-4 text-warning shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-foreground mr-1">
                    {t.warmup.memoryTip}:
                  </span>
                  <span className="text-foreground">{memoryTipText}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="flex justify-end pt-1">
          {!isChecked ? (
            <Button onClick={handleCheck} disabled={selectedAnswer === null}>
              {t.quiz.checkAnswer}
            </Button>
          ) : (
            <Button onClick={handleNext} isLoading={isSaving}>
              {isLast ? t.common.complete : t.common.next}
              <ChevronRightIcon className="w-4 h-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
