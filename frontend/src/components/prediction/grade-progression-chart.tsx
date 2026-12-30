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
    { period: "G1 (Actual)", grade: g1, isEstimate: false },
    { period: "G2 (Actual)", grade: g2, isEstimate: false },
    {
      period: "G3 (Estimated)",
      grade: Number(predictedG3.toFixed(2)),
      isEstimate: true,
    },
  ];

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 12, right: 16, left: -12, bottom: 4 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#E3E7E1" />
          <XAxis
            dataKey="period"
            tick={{ fontSize: 12, fill: "#516270" }}
            axisLine={{ stroke: "#E3E7E1" }}
            tickLine={false}
          />
          <YAxis
            domain={[0, 20]}
            ticks={[0, 5, 10, 15, 20]}
            tick={{ fontSize: 12, fill: "#516270" }}
            axisLine={{ stroke: "#E3E7E1" }}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              borderColor: "#E3E7E1",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#172B3A",
            }}
            formatter={(value: number) => [`${value} / 20`, "Grade"]}
          />
          <ReferenceLine
            y={10}
            stroke="#B45309"
            strokeDasharray="4 4"
            label={{
              value: "Pass (10)",
              position: "insideTopRight",
              fill: "#B45309",
              fontSize: 11,
            }}
          />
          <Bar dataKey="grade" radius={[6, 6, 0, 0]} maxBarSize={56}>
            {data.map((entry) => (
              <Cell
                key={entry.period}
                fill={entry.isEstimate ? "#16856B" : "#516270"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
