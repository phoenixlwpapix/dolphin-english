"use client";

import { useState, useCallback, useMemo } from "react";
import {
  Card,
  CardContent,
  Button,
  CheckIcon,
  WarningIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  CheckFilledIcon,
  XFilledIcon,
  RotateCwIcon,
  ArrowRightIcon,
  LightbulbIcon,
} from "@/components/ui";
import { ArticleReference } from "@/components/course";
import { useI18n } from "@/lib/i18n";
import { MODULE_TIMES } from "@/lib/constants";
import type { ReadingQuestionType } from "@/lib/schemas";

export interface CourseQuizQuestion {
  id: string;
  type: ReadingQuestionType | "vocabulary";
  question: string;
  options: string[];
  correctAnswer: number;
  sourceReference: string;
  explanation?: string;
  explanationZH?: string;
}

export interface QuizResultItem {
  questionId: string;
  selectedAnswer: number;
  isCorrect: boolean;
}

interface PetReadingQuizProps {
  questions: CourseQuizQuestion[];
  articleContent: string;
  onSaveQuizResults: (results: QuizResultItem[]) => void | Promise<void>;
  onComplete: () => void;
}

export function PetReadingQuiz({
  questions,
  articleContent,
  onSaveQuizResults,
  onComplete,
}: PetReadingQuizProps) {
  const { t, language } = useI18n();

  const [activeQuestionIds, setActiveQuestionIds] = useState<string[]>(() =>
    questions.map((q) => q.id),
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isChecked, setIsChecked] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [allResults, setAllResults] = useState<Map<string, QuizResultItem>>(
    () => new Map(),
  );
  const [firstRoundSaved, setFirstRoundSaved] = useState(false);
  const [wrongInCurrentRound, setWrongInCurrentRound] = useState<string[]>([]);
  const [showRetryScreen, setShowRetryScreen] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [round, setRound] = useState(1);
  const [isSaving, setIsSaving] = useState(false);

  const activeQuestions = useMemo(
    () => questions.filter((q) => activeQuestionIds.includes(q.id)),
    [questions, activeQuestionIds],
  );

  const question = activeQuestions[currentIndex];
  const isCorrect = selectedAnswer === question?.correctAnswer;
  const isLastQuestion = currentIndex === activeQuestions.length - 1;

  const handleCheck = useCallback(() => {
    if (selectedAnswer === null || !question) return;
    setIsChecked(true);

    const result: QuizResultItem = {
      questionId: question.id,
      selectedAnswer,
      isCorrect: selectedAnswer === question.correctAnswer,
    };

    setAllResults((prev) => {
      const next = new Map(prev);
      next.set(question.id, result);
      return next;
    });

    if (!result.isCorrect) {
      setWrongInCurrentRound((prev) =>
        prev.includes(question.id) ? prev : [...prev, question.id],
      );
    }
  }, [selectedAnswer, question]);

  const handleNext = useCallback(async () => {
    if (isLastQuestion) {
      if (!firstRoundSaved && allResults.size > 0) {
        setIsSaving(true);
        try {
          await onSaveQuizResults(Array.from(allResults.values()));
          setFirstRoundSaved(true);
        } catch (error) {
          console.error("Failed to save quiz results:", error);
        } finally {
          setIsSaving(false);
        }
      }

      if (wrongInCurrentRound.length > 0) {
        setShowRetryScreen(true);
      } else {
        setIsComplete(true);
      }
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setIsChecked(false);
      setShowReference(false);
    }
  }, [
    isLastQuestion,
    firstRoundSaved,
    allResults,
    onSaveQuizResults,
    wrongInCurrentRound,
  ]);

  const handleRetry = useCallback(() => {
    setActiveQuestionIds(wrongInCurrentRound);
    setWrongInCurrentRound([]);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsChecked(false);
    setShowReference(false);
    setShowRetryScreen(false);
    setRound((prev) => prev + 1);
  }, [wrongInCurrentRound]);

  if (questions.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center space-y-4">
          <p className="text-muted-foreground">{t.reproduction.noContent}</p>
          <Button onClick={onComplete} size="lg">
            {t.common.next}
            <ArrowRightIcon className="w-5 h-5" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  const totalQuestions = questions.length;
  const correctCount = Array.from(allResults.values()).filter(
    (r) => r.isCorrect,
  ).length;

  // Retry screen between rounds
  if (showRetryScreen) {
    return (
      <div className="card-playful bg-tint-coral/60 border-coral/40 text-center py-12 px-6 space-y-4">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-card border-2 border-coral/40 flex items-center justify-center">
          <WarningIcon className="w-10 h-10 text-coral" />
        </div>

        <h2 className="text-2xl font-extrabold text-foreground">
          {t.quiz.needsRetry}
        </h2>
        <p className="text-lg font-bold text-foreground">
          {t.quiz.score}: {correctCount} / {totalQuestions}
        </p>
        <p className="text-base text-muted-foreground">
          {t.quiz.wrongCount.replace(
            "{count}",
            wrongInCurrentRound.length.toString(),
          )}
        </p>

        <div className="pt-2">
          <Button onClick={handleRetry} size="lg">
            <RotateCwIcon className="w-5 h-5" />
            {t.quiz.retryWrong}
          </Button>
        </div>
      </div>
    );
  }

  // Final 100% completion screen
  if (isComplete) {
    return (
      <div className="card-playful bg-tint-mint bg-ocean-dots border-mint/45 text-center py-12 px-6 space-y-4">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-card border-2 border-mint/45 flex items-center justify-center">
          <CheckIcon className="w-10 h-10 text-mint" />
        </div>

        <h2 className="text-2xl font-extrabold text-foreground">
          {t.quiz.allCorrect}
        </h2>
        <p className="text-lg font-bold text-muted-foreground">
          {t.quiz.score}: {totalQuestions} / {totalQuestions}
        </p>

        <div className="pt-2">
          <Button onClick={onComplete} size="lg">
            {t.common.next}
            <ArrowRightIcon className="w-5 h-5" />
          </Button>
        </div>
      </div>
    );
  }

  if (!question) return null;

  const typeBadgeConfig: Record<
    CourseQuizQuestion["type"],
    { label: string; className: string }
  > = {
    "main-idea": {
      label: t.quiz.questionTypes.mainIdea,
      className: "bg-tint-blue text-accent border border-accent/30",
    },
    detail: {
      label: t.quiz.questionTypes.detail,
      className: "bg-tint-mint text-mint border border-mint/35",
    },
    inference: {
      label: t.quiz.questionTypes.inference,
      className: "bg-tint-coral text-coral border border-coral/35",
    },
    "attitude-purpose": {
      label: t.quiz.questionTypes.attitudePurpose,
      className: "bg-tint-sun text-sun border border-sun/35",
    },
    vocabulary: {
      label: t.quiz.questionTypes.vocabulary,
      className: "bg-surface text-foreground border border-border",
    },
  };

  const badge = typeBadgeConfig[question.type] ?? {
    label: question.type,
    className: "bg-surface text-foreground border border-border",
  };

  const primaryExplanation =
    language === "zh"
      ? question.explanationZH || question.explanation
      : question.explanation || question.explanationZH;
  const secondaryExplanation =
    language === "zh"
      ? question.explanation && question.explanationZH
        ? question.explanation
        : undefined
      : question.explanation && question.explanationZH
        ? question.explanationZH
        : undefined;

  return (
    <div className="card-playful p-5 sm:p-7 space-y-6">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b-2 border-border/60">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-tint-sun border-2 border-sun/35 flex items-center justify-center shrink-0">
            <ClipboardListIcon className="w-6 h-6 text-sun" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
              {t.quiz.petReadingTitle}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t.course.module} 4 · {MODULE_TIMES[3]} {t.course.minutes} ·{" "}
              {t.quiz.petReadingSubtitle}
            </p>
          </div>
        </div>
        <ArticleReference content={articleContent} />
      </div>

      {/* Question Progress & PET Type Badge */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground font-bold">
          {round > 1 && (
            <span className="px-2.5 py-0.5 rounded-full bg-tint-coral text-coral border border-coral/35 text-xs font-extrabold mr-2">
              {t.quiz.round}
              {round}
              {t.quiz.roundSuffix}
            </span>
          )}
          {t.quiz.question} {currentIndex + 1} {t.quiz.of}{" "}
          {activeQuestions.length}
        </span>
        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold ${badge.className}`}
        >
          {badge.label}
        </span>
      </div>

      {/* Question Stem & Tactile Keycap Options */}
      <div className="space-y-4">
        <h3 className="text-xl font-extrabold text-foreground leading-snug">
          {question.question}
        </h3>

        <div className="space-y-3">
          {question.options.map((option, index) => {
            let optionStyle =
              "border-border bg-surface hover:border-accent/60 hover:bg-tint-blue/40";
            if (isChecked) {
              if (index === question.correctAnswer) {
                optionStyle = "border-mint bg-tint-mint";
              } else if (index === selectedAnswer && !isCorrect) {
                optionStyle = "border-coral bg-tint-coral";
              } else {
                optionStyle = "border-border bg-surface opacity-60";
              }
            } else if (selectedAnswer === index) {
              optionStyle = "border-accent bg-tint-blue";
            }

            return (
              <button
                key={index}
                type="button"
                onClick={() => !isChecked && setSelectedAnswer(index)}
                disabled={isChecked}
                className={`btn-tactile w-full p-4 rounded-xl border-2 border-b-[3px] text-left ${optionStyle} ${
                  isChecked ? "cursor-default" : "cursor-pointer"
                }`}
              >
                <span className="flex items-center gap-3.5">
                  <span
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      isChecked && index === question.correctAnswer
                        ? "bg-mint text-white border-mint"
                        : isChecked && index === selectedAnswer && !isCorrect
                          ? "bg-coral text-white border-coral"
                          : selectedAnswer === index
                            ? "bg-accent text-white border-accent"
                            : "bg-card text-foreground border-border"
                    }`}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="text-foreground text-base sm:text-lg font-semibold">
                    {option}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Vivid Mint / Coral Explanation Banner + Tinted Evidence Box */}
      {isChecked && (
        <div
          className={`p-5 rounded-2xl border-2 space-y-4 ${
            isCorrect
              ? "bg-tint-mint border-mint/45"
              : "bg-tint-coral border-coral/45"
          }`}
        >
          <div className="flex items-center gap-2 font-extrabold text-base">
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

          {primaryExplanation && (
            <div className="rounded-xl bg-card border-2 border-border p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-extrabold text-accent">
                <LightbulbIcon className="w-4 h-4 text-sun" />
                <span>{t.quiz.explanation}</span>
              </div>
              <p className="text-sm font-semibold text-foreground leading-relaxed">
                {primaryExplanation}
              </p>
              {secondaryExplanation && (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {secondaryExplanation}
                </p>
              )}
            </div>
          )}

          {question.sourceReference && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowReference((prev) => !prev)}
                  className="btn-tactile inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-bold text-accent bg-card border-2 border-accent/35 rounded-full hover:border-accent cursor-pointer"
                >
                  <ChevronRightIcon
                    className={`w-4 h-4 transition-transform duration-200 ${
                      showReference ? "rotate-90" : ""
                    }`}
                  />
                  {t.quiz.evidenceInPassage}
                </button>

                <ArticleReference
                  content={articleContent}
                  highlightText={question.sourceReference}
                  buttonLabel={t.quiz.highlightInArticle}
                />
              </div>

              {showReference && (
                <blockquote className="p-4 bg-tint-blue border-2 border-accent/25 rounded-xl border-l-4 border-l-accent text-sm sm:text-base text-foreground italic leading-relaxed">
                  &ldquo;{question.sourceReference}&rdquo;
                </blockquote>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action Button */}
      <div className="flex justify-end gap-3 pt-1">
        {!isChecked ? (
          <Button onClick={handleCheck} disabled={selectedAnswer === null}>
            {t.quiz.checkAnswer}
          </Button>
        ) : (
          <Button onClick={handleNext} isLoading={isSaving}>
            {isLastQuestion ? t.common.complete : t.common.next}
            <ChevronRightIcon className="w-4 h-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
