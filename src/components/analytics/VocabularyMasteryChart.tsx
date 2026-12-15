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
  Legend,
} from "recharts";
import { BookOpenIcon } from "@/components/ui/Icons";

interface VocabularyMasteryChartProps {
  data: Array<{
    level: string;
    clicked: number;
    mastered?: number;
    shaky?: number;
    total: number;
  }>;
}

export function VocabularyMasteryChart({ data }: VocabularyMasteryChartProps) {
  const { t } = useI18n();

  const chartData = data.map((d) => {
    const masteredCount =
      d.mastered !== undefined && (d.mastered > 0 || (d.shaky ?? 0) > 0)
        ? d.mastered
        : Math.min(d.clicked, d.total);
    const shakyCount = d.shaky ?? 0;

    return {
      level: d.level,
      masteredRatio:
        d.total > 0 ? Math.min(100, Math.round((masteredCount / d.total) * 100)) : 0,
      shakyRatio:
        d.total > 0 ? Math.min(100, Math.round((shakyCount / d.total) * 100)) : 0,
      mastered: masteredCount,
      shaky: shakyCount,
      clicked: d.clicked,
      total: d.total,
    };
  });

  return (
    <div className="glass-card rounded-2xl p-6 border border-border/50 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <BookOpenIcon className="w-5 h-5 text-accent" />
        <h3 className="text-lg font-semibold text-foreground">
          {t.analytics.vocabularyMastery}
        </h3>
      </div>
      {chartData.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-12">
          {t.analytics.noData}
        </p>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData} barCategoryGap="24%">
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--color-border)"
              opacity={0.5}
            />
            <XAxis
              dataKey="level"
              tick={{ fontSize: 11, fill: "var(--color-muted-foreground)" }}
              axisLine={false}
              tickLine={false}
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
              formatter={(value, name, entry) => {
                const payload = entry.payload as {
                  mastered: number;
                  shaky: number;
                  total: number;
                };
                if (name === t.analytics.vocabShaky) {
                  return [
                    `${value}% (${payload.shaky}/${payload.total})`,
                    t.analytics.vocabShaky,
                  ];
                }
                return [
                  `${value}% (${payload.mastered}/${payload.total})`,
                  t.analytics.vocabMastered,
                ];
              }}
            />
            <Legend
              wrapperStyle={{
                fontSize: "12px",
                color: "var(--color-muted-foreground)",
              }}
            />
            <Bar
              dataKey="masteredRatio"
              name={t.analytics.vocabMastered}
              fill="var(--color-success)"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              dataKey="shakyRatio"
              name={t.analytics.vocabShaky}
              fill="var(--color-warning)"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
