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
          className="bg-card text-accent border-2 border-accent/30 font-extrabold px-2 py-0.5 rounded-lg"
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
      <div className="card-playful p-8 sm:p-10 text-center space-y-5 max-w-xl mx-auto">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-tint-sun border-2 border-sun/35 flex items-center justify-center">
          <PuzzleIcon className="w-8 h-8 text-sun" />
        </div>
        <div className="space-y-2">
          <span className="inline-block px-3 py-0.5 rounded-full text-xs font-extrabold bg-tint-sun text-sun border border-sun/35">
            {t.upgrade.badgeV1}
          </span>
          <h2 className="text-xl font-extrabold text-foreground">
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
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header & Sub-Stepper */}
      <div className="card-playful p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-tint-coral border-2 border-coral/30 flex items-center justify-center shrink-0">
              <PuzzleIcon className="w-6 h-6 text-coral" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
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
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => setActivePart("partA")}
            className={`btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-extrabold border-2 cursor-pointer ${
              activePart === "partA"
                ? "bg-accent text-white border-accent"
                : partACompleted
                  ? "bg-tint-mint text-mint border-mint/45"
                  : "bg-surface text-muted-foreground border-border"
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
            className={`btn-tactile inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-extrabold border-2 ${
              activePart === "partB"
                ? "bg-accent text-white border-accent cursor-pointer"
                : partACompleted
                  ? "bg-surface text-foreground border-border hover:border-accent cursor-pointer"
                  : "bg-surface text-muted-foreground border-border opacity-55 cursor-not-allowed"
            }`}
          >
            {t.cloze.partBTab}
          </button>
        </div>
      </div>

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
      <p key={pIdx} className="mb-5 last:mb-0 leading-[2.1]">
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
                className={`inline-flex items-center gap-1 mx-1 border-2 border-b-[3px] rounded-lg px-2.5 py-0.5 text-base font-semibold align-baseline transition-colors cursor-pointer ${
                  isRight
                    ? "bg-tint-mint text-mint border-mint"
                    : "bg-tint-coral text-coral border-coral"
                } ${isSelected ? "ring-2 ring-accent ring-offset-1 ring-offset-card" : ""}`}
              >
                <span className="text-xs font-extrabold opacity-80">
                  {num}.
                </span>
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
                    <span className="text-mint font-extrabold">
                      {correctWord}
                    </span>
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
              className={`inline-flex items-center gap-1.5 mx-1 border-2 border-b-[3px] rounded-lg px-2.5 py-0.5 text-base font-semibold align-baseline transition-colors cursor-pointer ${
                isLockedCorrect
                  ? "bg-tint-mint text-mint border-mint"
                  : isSelected
                    ? "bg-tint-blue text-accent border-accent ring-2 ring-accent/30"
                    : pickedWord
                      ? "bg-card text-accent border-accent/55 hover:border-accent"
                      : "bg-card text-muted-foreground border-border hover:border-accent/60 hover:bg-tint-blue/50"
              }`}
            >
              <span
                className={`w-5 h-5 rounded-full text-[11px] font-extrabold inline-flex items-center justify-center ${
                  isSelected
                    ? "bg-accent text-white"
                    : isLockedCorrect
                      ? "bg-mint text-white"
                      : "bg-muted text-muted-foreground"
                }`}
              >
                {num}
              </span>
              <span>{pickedWord ?? "____"}</span>
            </button>
          );
        })}
      </p>
    );
  };

  const activeBlankIsCorrect =
    isGraded && activeBlank
      ? answers[activeBlank.number] === activeBlank.correctAnswer
      : false;

  return (
    <div className="space-y-5">
      {/* Passage Card */}
      <div className="card-playful p-5 sm:p-6 space-y-5">
        {/* Instruction & Progress */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-border/60">
          <div>
            {clozeTest.title && (
              <h3 className="text-base font-extrabold text-foreground mb-0.5">
                {clozeTest.title}
              </h3>
            )}
            <p className="text-sm text-muted-foreground">
              {language === "zh"
                ? clozeTest.instructionZh
                : clozeTest.instructionEn}
            </p>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-tint-blue text-accent border border-accent/25 text-xs font-extrabold">
            {t.cloze.filledProgress
              .replace("{filled}", String(filledCount))
              .replace("{total}", String(sortedBlanks.length))}
          </span>
        </div>

        {!isGraded && (
          <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <HelpCircleIcon className="w-4 h-4 text-accent shrink-0" />
            <span>{t.cloze.selectBlankHint}</span>
          </p>
        )}

        {/* Cloze Passage */}
        <div className="rounded-2xl bg-surface border-2 border-border p-5 sm:p-6 text-lg text-foreground">
          {passageParagraphs.map((para, idx) => renderClozeParagraph(para, idx))}
        </div>

        {/* Grading Summary Banner */}
        {isGraded && (
          <div
            className={`rounded-2xl p-4 sm:p-5 border-2 border-b-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              missedBlanks.length === 0
                ? "bg-tint-mint border-mint/45"
                : "bg-tint-coral border-coral/45"
            }`}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-extrabold text-foreground">
                {missedBlanks.length === 0 ? (
                  <CheckFilledIcon className="w-5 h-5 text-mint shrink-0" />
                ) : (
                  <FlagIcon className="w-5 h-5 text-coral shrink-0" />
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
                <p className="text-xs font-medium text-muted-foreground">
                  {t.cloze.autoFlaggedShaky}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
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
      </div>

      {/* Duolingo-style Docked A/B/C/D Choice Tray (pre-grading) */}
      {!isGraded && activeBlank && (
        <div className="sticky bottom-4 z-20 rounded-2xl bg-card border-2 border-accent/45 border-b-4 p-4 sm:p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full bg-accent text-white text-xs font-extrabold">
                {t.cloze.blankLabel.replace("{num}", String(activeBlank.number))}
              </span>
              {lockedCorrectNumbers.has(activeBlank.number) && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-tint-mint text-mint border border-mint/35 text-xs font-bold">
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
                className="btn-tactile p-2 rounded-xl border-2 border-border bg-surface text-foreground hover:border-accent hover:text-accent cursor-pointer"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleStepBlank(1)}
                aria-label={t.common.next}
                className="btn-tactile p-2 rounded-xl border-2 border-border bg-surface text-foreground hover:border-accent hover:text-accent cursor-pointer"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 4 Tactile Keycap Option Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeBlank.options.map((opt, idx) => {
              const isPicked = answers[activeBlank.number] === idx;
              const isLocked = lockedCorrectNumbers.has(activeBlank.number);

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={isLocked}
                  onClick={() => handleSelectOption(activeBlank.number, idx)}
                  className={`btn-tactile flex items-center gap-3 p-3.5 rounded-xl border-2 text-left ${
                    isLocked && isPicked
                      ? "bg-tint-mint border-mint text-foreground cursor-default"
                      : isPicked
                        ? "bg-tint-blue border-accent text-foreground cursor-pointer"
                        : isLocked
                          ? "bg-muted/40 border-border text-muted-foreground opacity-55 cursor-not-allowed"
                          : "bg-surface border-border text-foreground hover:border-accent/60 hover:bg-tint-blue/40 cursor-pointer"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      isLocked && isPicked
                        ? "bg-mint text-white border-mint"
                        : isPicked
                          ? "bg-accent text-white border-accent"
                          : "bg-card text-foreground border-border"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-base font-bold">{opt}</span>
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

      {/* Lively Bilingual PET Coaching Card (post-grading) */}
      {isGraded && activeBlank && (
        <div
          className={`card-playful overflow-hidden ${
            activeBlankIsCorrect ? "border-mint/60" : "border-coral/60"
          }`}
        >
          {/* Tinted Header Bar */}
          <div
            className={`px-5 py-4 flex items-center justify-between flex-wrap gap-3 border-b-2 ${
              activeBlankIsCorrect
                ? "bg-tint-mint border-mint/30"
                : "bg-tint-coral border-coral/30"
            }`}
          >
            <div className="flex items-center gap-2">
              <LightbulbIcon
                className={`w-5 h-5 ${
                  activeBlankIsCorrect ? "text-mint" : "text-coral"
                }`}
              />
              <h3 className="text-sm font-extrabold text-foreground">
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
                    className={`btn-tactile w-8 h-8 rounded-lg text-xs font-extrabold border-2 cursor-pointer ${
                      isRight
                        ? "bg-card text-mint border-mint"
                        : "bg-card text-coral border-coral"
                    } ${isActive ? "ring-2 ring-accent scale-105" : ""}`}
                  >
                    {b.number}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Coaching Body */}
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-tint-blue text-accent border border-accent/25 text-xs font-extrabold">
                {t.cloze.blankLabel.replace("{num}", String(activeBlank.number))}
              </span>
              <span className="px-3 py-1 rounded-full bg-tint-sun text-sun border border-sun/35 text-xs font-bold">
                {skillLabels[activeBlank.testedSkill]}
              </span>
              <button
                type="button"
                onClick={() => tts.speak(activeBlank.targetWord, { rate: 0.9 })}
                className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface text-foreground border-2 border-border hover:border-accent hover:text-accent text-xs font-bold cursor-pointer"
              >
                <span>
                  {t.cloze.targetWord}: {activeBlank.targetWord}
                </span>
                <VolumeHighIcon className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Options Review */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {activeBlank.options.map((opt, idx) => {
                const isCorrectOpt = idx === activeBlank.correctAnswer;
                const isUserWrong =
                  idx === answers[activeBlank.number] && !isCorrectOpt;
                return (
                  <div
                    key={idx}
                    className={`px-3 py-2.5 rounded-xl border-2 text-sm font-bold flex items-center gap-2 ${
                      isCorrectOpt
                        ? "bg-tint-mint border-mint text-mint"
                        : isUserWrong
                          ? "bg-tint-coral border-coral text-coral line-through"
                          : "bg-surface border-border text-muted-foreground"
                    }`}
                  >
                    <span className="text-xs font-extrabold">
                      {String.fromCharCode(65 + idx)}.
                    </span>
                    <span className="truncate">{opt}</span>
                  </div>
                );
              })}
            </div>

            {/* Bilingual Explanation */}
            <div className="rounded-xl bg-surface border-2 border-border p-4 space-y-2">
              <p className="text-sm font-semibold text-foreground leading-relaxed">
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
          </div>
        </div>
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
          <div className="w-16 h-16 mx-auto rounded-2xl bg-tint-coral border-2 border-coral/35 flex items-center justify-center">
            <FlagIcon className="w-8 h-8 text-coral" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-xl font-extrabold text-foreground">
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
      <div className="card-playful bg-tint-mint bg-ocean-dots border-mint/45 p-8 sm:p-10 text-center space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-card border-2 border-mint/40 flex items-center justify-center">
          <AwardIcon className="w-8 h-8 text-mint" />
        </div>
        <div className="space-y-1.5">
          <h3 className="text-2xl font-extrabold text-foreground">
            {t.cloze.partBComplete}
          </h3>
          <p className="text-sm font-bold text-muted-foreground">
            {t.quiz.score}: {questions.length} / {questions.length}
          </p>
        </div>
        <Button onClick={onComplete} size="lg">
          {t.cloze.proceedToReadingQuiz}
          <ArrowRightIcon className="w-5 h-5" />
        </Button>
      </div>
    );
  }

  if (!question) return null;

  const matchedVocab = vocabByWord.get(normalizeKey(question.targetWord));
  const memoryTipText =
    language === "zh"
      ? matchedVocab?.memoryTipZH || matchedVocab?.memoryTip
      : matchedVocab?.memoryTip || matchedVocab?.memoryTipZH;

  return (
    <div className="card-playful p-5 sm:p-6 space-y-5">
      {/* Top Progress & Style Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2 text-muted-foreground">
          {round > 1 && (
            <span className="px-2.5 py-0.5 rounded-full bg-tint-coral text-coral border border-coral/35 text-xs font-extrabold">
              {t.quiz.round}
              {round}
              {t.quiz.roundSuffix}
            </span>
          )}
          <span className="font-bold">
            {t.quiz.question} {currentIndex + 1} {t.quiz.of}{" "}
            {activeQuestions.length}
          </span>
        </div>

        <span className="px-3 py-1 rounded-full bg-tint-sun text-sun border border-sun/35 text-xs font-extrabold">
          {styleLabels[question.questionStyle]}
        </span>
      </div>

      {/* Article Sentence with Target Word Highlighted + TTS */}
      <div className="rounded-2xl bg-tint-blue border-2 border-accent/25 p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-accent uppercase tracking-wide">
            {t.cloze.sentenceFromArticle}
          </span>
          <button
            type="button"
            onClick={() => tts.speak(question.sentence, { rate: 0.95 })}
            className="btn-tactile inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border-2 border-border text-xs font-bold text-foreground hover:border-accent hover:text-accent cursor-pointer"
          >
            <VolumeHighIcon className="w-3.5 h-3.5" />
            {t.vocabulary.playPronunciation}
          </button>
        </div>
        <p className="text-lg sm:text-xl leading-relaxed text-foreground font-medium">
          &ldquo;
          {highlightTargetInSentence(question.sentence, question.targetWord)}
          &rdquo;
        </p>
      </div>

      {/* Bilingual Question Prompt */}
      <div className="space-y-1">
        <h3 className="text-lg font-extrabold text-foreground">
          {language === "zh" ? question.questionZh : question.questionEn}
        </h3>
        <p className="text-sm text-muted-foreground">
          {language === "zh" ? question.questionEn : question.questionZh}
        </p>
      </div>

      {/* 4 Tactile A/B/C/D Keycap Options */}
      <div className="space-y-3">
        {question.options.map((option, idx) => {
          let optionStyle =
            "border-border bg-surface hover:border-accent/60 hover:bg-tint-blue/40";
          if (isChecked) {
            if (idx === question.correctAnswer) {
              optionStyle = "border-mint bg-tint-mint";
            } else if (idx === selectedAnswer && !isCorrect) {
              optionStyle = "border-coral bg-tint-coral";
            } else {
              optionStyle = "border-border bg-surface opacity-60";
            }
          } else if (selectedAnswer === idx) {
            optionStyle = "border-accent bg-tint-blue";
          }

          return (
            <button
              key={idx}
              type="button"
              disabled={isChecked}
              onClick={() => !isChecked && setSelectedAnswer(idx)}
              className={`btn-tactile w-full p-4 rounded-xl border-2 border-b-[3px] text-left ${optionStyle} ${
                isChecked ? "cursor-default" : "cursor-pointer"
              }`}
            >
              <span className="flex items-center gap-3.5">
                <span
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                    isChecked && idx === question.correctAnswer
                      ? "bg-mint text-white border-mint"
                      : isChecked && idx === selectedAnswer && !isCorrect
                        ? "bg-coral text-white border-coral"
                        : selectedAnswer === idx
                          ? "bg-accent text-white border-accent"
                          : "bg-card text-foreground border-border"
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="text-base font-semibold text-foreground">
                  {option}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Instant Feedback + Bilingual Explanation + Memory Tip */}
      {isChecked && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border-2 space-y-3 ${
            isCorrect
              ? "bg-tint-mint border-mint/45"
              : "bg-tint-coral border-coral/45"
          }`}
        >
          <div className="flex items-center gap-2 font-extrabold">
            {isCorrect ? (
              <>
                <CheckFilledIcon className="w-5 h-5 text-mint" />
                <span className="text-mint">{t.quiz.correct}</span>
              </>
            ) : (
              <>
                <XFilledIcon className="w-5 h-5 text-coral" />
                <span className="text-coral">{t.quiz.incorrect}</span>
              </>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-semibold text-foreground leading-relaxed">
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
            <div className="rounded-xl bg-tint-sun border-2 border-sun/35 p-3 flex items-start gap-2 text-xs">
              <LightbulbIcon className="w-4 h-4 text-sun shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-foreground mr-1">
                  {t.warmup.memoryTip}:
                </span>
                <span className="text-foreground font-medium">
                  {memoryTipText}
                </span>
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
    </div>
  );
}
