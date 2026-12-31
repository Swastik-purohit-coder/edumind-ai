"use client";

import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PredictionRecordResponse } from "@/types/api";

interface PredictionTrendChartProps {
  predictions: PredictionRecordResponse[];
}

export function PredictionTrendChart({
  predictions,
}: PredictionTrendChartProps) {
  if (predictions.length < 2) {
    return null;
  }

  const ordered = [...predictions]
    .sort(
      (a, b) =>
        new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    )
    .map((item, idx) => ({
      label: new Date(item.created_at).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      run: `#${idx + 1}`,
      predicted_grade: Number(item.predicted_grade.toFixed(2)),
    }));

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={ordered}
          margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(232, 228, 220, 0.1)"
          />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 12, fill: "#A4B0AA" }}
            axisLine={{ stroke: "rgba(232, 228, 220, 0.16)" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 20]}
            ticks={[0, 5, 10, 15, 20]}
            tick={{ fontSize: 12, fill: "#A4B0AA" }}
            axisLine={{ stroke: "rgba(232, 228, 220, 0.16)" }}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#202C28",
              borderColor: "rgba(232, 228, 220, 0.2)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#EAE7DE",
            }}
            formatter={(value: number) => [`${value} / 20`, "Estimated G3"]}
          />
          <ReferenceLine
            y={10}
            stroke="#C5A46D"
            strokeDasharray="4 4"
            label={{
              value: "Pass (10)",
              position: "insideTopRight",
              fill: "#C5A46D",
              fontSize: 11,
            }}
          />
          <Line
            type="monotone"
            dataKey="predicted_grade"
            stroke="#8BA99A"
            strokeWidth={2.5}
            dot={{ r: 4, fill: "#8BA99A", stroke: "#111A18", strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: "#C5A46D" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
