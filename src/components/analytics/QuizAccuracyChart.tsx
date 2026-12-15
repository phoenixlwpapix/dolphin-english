"use client";

import { useI18n } from "@/lib/i18n";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { TargetIcon } from "@/components/ui/Icons";

interface QuizAccuracyChartProps {
  data: Record<string, { correct: number; total: number } | undefined>;
}

export function QuizAccuracyChart({ data }: QuizAccuracyChartProps) {
  const { t } = useI18n();

  const definitions: Array<{ key: string; label: string }> = [
    { key: "cloze", label: t.quiz.questionTypes.cloze },
    { key: "vocab-in-context", label: t.quiz.questionTypes.vocabInContext },
    { key: "main-idea", label: t.quiz.questionTypes.mainIdea },
    { key: "detail", label: t.quiz.questionTypes.detail },
    { key: "inference", label: t.quiz.questionTypes.inference },
    { key: "attitude-purpose", label: t.quiz.questionTypes.attitudePurpose },
  ];

  const chartData = definitions.map(({ key, label }) => {
    const bucket = data?.[key];
    const total = bucket?.total ?? 0;
    const correct = bucket?.correct ?? 0;
    return {
      name: label,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      correct,
      total,
    };
  });

  const hasData = chartData.some((d) => d.total > 0);

  return (
    <div className="glass-card rounded-2xl p-6 border border-border/50 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <TargetIcon className="w-5 h-5 text-accent" />
        <h3 className="text-lg font-semibold text-foreground">
          {t.analytics.quizAccuracy}
        </h3>
      </div>
      {!hasData ? (
        <p className="text-sm text-muted-foreground text-center py-12">
          {t.analytics.noData}
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} barCategoryGap="22%">
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-border)"
              opacity={0.5}
            />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={48}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fontSize: 12, fill: "var(--color-muted-foreground)" }}
              unit="%"
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={false}
              contentStyle={{
                background: "var(--color-card)",
                backdropFilter: "blur(8px)",
                border: "1px solid var(--color-border)",
                borderRadius: "12px",
                fontSize: "13px",
              }}
              labelStyle={{
                color: "var(--color-foreground)",
                fontWeight: "bold",
              }}
              itemStyle={{ color: "var(--color-accent)" }}
              formatter={(value, _name, entry) => {
                const payload = entry.payload as {
                  correct: number;
                  total: number;
                };
                return [
                  `${value}% (${payload.correct}/${payload.total})`,
                  t.analytics.accuracy,
                ];
              }}
            />
            <Bar
              dataKey="accuracy"
              fill="var(--color-accent)"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
