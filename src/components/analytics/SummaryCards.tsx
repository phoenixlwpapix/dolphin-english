"use client";

import type { ComponentType } from "react";
import { useI18n } from "@/lib/i18n";
import {
  CheckCircleIcon,
  ChartBarIcon,
  AwardIcon,
  FlagIcon,
} from "@/components/ui/Icons";

interface SummaryCardsProps {
  summary: {
    totalWordsLearned: number;
    coursesCompleted: number;
    coursesInProgress: number;
    totalVocabularyClicked: number;
    totalVocabMastered?: number;
    totalVocabShaky?: number;
    totalVocabTracked?: number;
  };
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  const { t } = useI18n();

  const masteredValue =
    summary.totalVocabMastered !== undefined
      ? summary.totalVocabMastered
      : summary.totalVocabularyClicked;
  const shakyValue = summary.totalVocabShaky ?? 0;

  const cards: Array<{
    label: string;
    value: number;
    subtext?: string;
    icon: ComponentType<{ className?: string }>;
    iconWrapperClass: string;
  }> = [
    {
      label: t.analytics.vocabMastered,
      value: masteredValue,
      subtext:
        summary.totalVocabTracked && summary.totalVocabTracked > 0
          ? `/ ${summary.totalVocabTracked}`
          : undefined,
      icon: AwardIcon,
      iconWrapperClass: "bg-success/15 text-success",
    },
    {
      label: t.analytics.vocabShaky,
      value: shakyValue,
      icon: FlagIcon,
      iconWrapperClass: "bg-warning/15 text-warning",
    },
    {
      label: t.analytics.coursesCompleted,
      value: summary.coursesCompleted,
      subtext:
        summary.coursesInProgress > 0
          ? `${summary.coursesInProgress} ${t.analytics.coursesInProgress}`
          : undefined,
      icon: CheckCircleIcon,
      iconWrapperClass: "bg-accent/15 text-accent",
    },
    {
      label: t.analytics.totalWords,
      value: summary.totalWordsLearned,
      icon: ChartBarIcon,
      iconWrapperClass: "bg-info/15 text-info",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="glass-card rounded-2xl p-5 border border-border/50 shadow-sm animate-slide-up"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div
              className={`w-10 h-10 rounded-xl ${card.iconWrapperClass} flex items-center justify-center mb-3`}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <p className="text-2xl font-bold text-foreground">
                {card.value.toLocaleString()}
              </p>
              {card.subtext && (
                <span className="text-xs font-medium text-muted-foreground">
                  {card.subtext}
                </span>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">{card.label}</p>
          </div>
        );
      })}
    </div>
  );
}
