"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface GradeProgressionChartProps {
  g1: number;
  g2: number;
  predictedG3: number;
}

export function GradeProgressionChart({
  g1,
  g2,
  predictedG3,
}: GradeProgressionChartProps) {
  const data = [
    { period: "G1 (Historical)", grade: g1, color: "#667B9A" },
    { period: "G2 (Current)", grade: g2, color: "#EAE7DE" },
    {
      period: "G3 (Estimated)",
      grade: Number(predictedG3.toFixed(2)),
      color: "#8BA99A",
    },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(232, 228, 220, 0.1)"
          />
          <XAxis
            dataKey="period"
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
            formatter={(value: number) => [`${value} / 20`, "Grade"]}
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
          <Bar dataKey="grade" radius={[6, 6, 0, 0]} maxBarSize={56}>
            {data.map((entry) => (
              <Cell key={entry.period} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
