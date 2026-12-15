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
      // Save authentic first-round results once for PET accuracy analytics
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

  // Empty guard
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
      <Card>
        <CardContent className="text-center py-12 space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-warning/15 flex items-center justify-center">
            <WarningIcon className="w-10 h-10 text-warning" />
          </div>

          <h2 className="text-2xl font-bold text-foreground">
            {t.quiz.needsRetry}
          </h2>
          <p className="text-lg text-muted-foreground">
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
        </CardContent>
      </Card>
    );
  }

  // Final 100% completion screen
  if (isComplete) {
    return (
      <Card>
        <CardContent className="text-center py-12 space-y-4">
          <div className="w-20 h-20 mx-auto rounded-full bg-success/15 flex items-center justify-center">
            <CheckIcon className="w-10 h-10 text-success" />
          </div>

          <h2 className="text-2xl font-bold text-foreground">
            {t.quiz.allCorrect}
          </h2>
          <p className="text-lg text-muted-foreground">
            {t.quiz.score}: {totalQuestions} / {totalQuestions}
          </p>

          <div className="pt-2">
            <Button onClick={onComplete} size="lg">
              {t.common.next}
              <ArrowRightIcon className="w-5 h-5" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!question) return null;

  const typeBadgeConfig: Record<
    CourseQuizQuestion["type"],
    { label: string; className: string }
  > = {
    "main-idea": {
      label: t.quiz.questionTypes.mainIdea,
      className: "bg-accent/15 text-accent",
    },
    detail: {
      label: t.quiz.questionTypes.detail,
      className: "bg-success/15 text-success",
    },
    inference: {
      label: t.quiz.questionTypes.inference,
      className: "bg-info/15 text-info",
    },
    "attitude-purpose": {
      label: t.quiz.questionTypes.attitudePurpose,
      className: "bg-warning/15 text-warning",
    },
    vocabulary: {
      label: t.quiz.questionTypes.vocabulary,
      className: "bg-muted text-foreground",
    },
  };

  const badge = typeBadgeConfig[question.type] ?? {
    label: question.type,
    className: "bg-muted text-foreground",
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
    <Card>
      <CardContent className="space-y-6">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-accent/15 flex items-center justify-center shrink-0">
              <ClipboardListIcon className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">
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
          <span className="text-muted-foreground font-medium">
            {round > 1 && (
              <span className="px-2 py-0.5 rounded-full bg-warning/15 text-warning text-xs font-semibold mr-2">
                {t.quiz.round}
                {round}
                {t.quiz.roundSuffix}
              </span>
            )}
            {t.quiz.question} {currentIndex + 1} {t.quiz.of}{" "}
            {activeQuestions.length}
          </span>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${badge.className}`}
          >
            {badge.label}
          </span>
        </div>

        {/* Question Stem & Options */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-foreground leading-snug">
            {question.question}
          </h3>

          <div className="space-y-2.5">
            {question.options.map((option, index) => {
              let optionStyle =
                "border-border bg-surface hover:border-accent/60 hover:bg-accent/5";
              if (isChecked) {
                if (index === question.correctAnswer) {
                  optionStyle = "border-success bg-success/10";
                } else if (index === selectedAnswer && !isCorrect) {
                  optionStyle = "border-error bg-error/10";
                }
              } else if (selectedAnswer === index) {
                optionStyle = "border-accent bg-accent/10 ring-1 ring-accent";
              }

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => !isChecked && setSelectedAnswer(index)}
                  disabled={isChecked}
                  className={`w-full p-4 rounded-xl border text-left transition-all ${optionStyle} ${
                    isChecked ? "cursor-default" : "cursor-pointer"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        isChecked && index === question.correctAnswer
                          ? "bg-success text-white"
                          : isChecked && index === selectedAnswer && !isCorrect
                            ? "bg-error text-white"
                            : selectedAnswer === index
                              ? "bg-accent text-white"
                              : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span className="text-foreground text-base sm:text-lg">
                      {option}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Feedback Panel: Bilingual Explanation + Collapsible Passage Evidence */}
        {isChecked && (
          <div
            className={`p-4 sm:p-5 rounded-xl border space-y-3.5 ${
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

            {/* Bilingual Explanation */}
            {primaryExplanation && (
              <div className="rounded-lg bg-card border border-border/80 p-3.5 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-accent">
                  <LightbulbIcon className="w-3.5 h-3.5" />
                  <span>{t.quiz.explanation}</span>
                </div>
                <p className="text-sm font-medium text-foreground leading-relaxed">
                  {primaryExplanation}
                </p>
                {secondaryExplanation && (
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {secondaryExplanation}
                  </p>
                )}
              </div>
            )}

            {/* Collapsible Evidence in Passage + Highlight in Article */}
            {question.sourceReference && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowReference((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold text-accent bg-accent/10 rounded-full hover:bg-accent/20 transition-colors cursor-pointer"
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
                  <blockquote className="p-4 bg-card rounded-lg border-l-4 border-accent text-sm sm:text-base text-foreground italic leading-relaxed">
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
      </CardContent>
    </Card>
  );
}
