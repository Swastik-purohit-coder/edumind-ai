"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, HelpCircle, TrendingUp } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PredictionTrendChart } from "@/components/charts/prediction-trend-chart";
import { StatusBanner } from "@/components/ui/status-banner";
import { GenerateButton } from "@/components/ui/generate-button";
import { PopButton } from "@/components/ui/pop-button";
import { KineticTextLoader } from "@/components/ui/kinetic-text-loader";
import { SkiperTooltip } from "@/components/ui/skiper-interactions";
import {
  AnimatedCounter,
  AnimatedProgressBar,
  AnimeStaggerGroup,
} from "@/components/motion/anime-primitives";
import { useAuth } from "@/features/auth/auth-context";
import {
  buildRuleBasedRecommendations,
  classifyPredictedGrade,
} from "@/features/recommendations/rules";
import {
  fetchPredictionHistory,
  getLastPredictionContext,
} from "@/lib/api/predictions";
import { formatPredictorName } from "@/lib/utils/formatters";
import type { PredictionRecordResponse } from "@/types/api";

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState<PredictionRecordResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const loadData = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPredictionHistory()
      .then((records) => {
        if (active) {
          setPredictions(records);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "We're having trouble loading your prediction history. Please try again shortly."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const latest = predictions[0] ?? null;
  const previous = predictions[1] ?? null;
  const delta =
    latest && previous
      ? Number((latest.predicted_grade - previous.predicted_grade).toFixed(2))
      : null;

  const band = latest ? classifyPredictedGrade(latest.predicted_grade) : null;
  const lastContext = latest ? getLastPredictionContext(latest.id) : null;
  const recommendations = buildRuleBasedRecommendations(
    latest,
    lastContext?.features ?? null
  ).slice(0, 3);

  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Dashboard Header */}
        <div className="flex flex-col gap-4 border-b border-[#EAE7DE]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
              Performance Overview
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-serif)] text-2xl tracking-tight text-[#EAE7DE] sm:text-3xl">
              {getTimeGreeting()}, {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-[#A4B0AA]">
              Here&apos;s an overview of your academic progress and saved
              predictions.
            </p>
          </div>
          <div className="self-start">
            <GenerateButton href="/dashboard/predict" label="New Prediction" />
          </div>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex min-h-[200px] items-center justify-center rounded-xl border border-[#EAE7DE]/10 bg-[#202C28]">
            <KineticTextLoader text="Loading your academic insights" />
          </div>
        ) : error ? (
          <StatusBanner
            tone="error"
            title="Could not load academic overview"
            message={error}
            action={
              <PopButton
                variant="secondary"
                size="sm"
                onClick={() => loadData()}
              >
                Try again
              </PopButton>
            }
          />
        ) : !latest ? (
          /* Empty State */
          <div className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-8 text-center sm:p-12">
            <h2 className="text-lg font-semibold text-[#EAE7DE]">
              No predictions recorded yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#A4B0AA]">
              Submit your 32 academic and background details—including G1 and G2
              period grades—to generate your first estimated final grade (G3).
            </p>
            <div className="mt-6">
              <GenerateButton
                href="/dashboard/predict"
                label="Start first prediction"
              />
            </div>
          </div>
        ) : (
          <>
            {/* KPI Overview Cards with Intentional Visual Variety */}
            <AnimeStaggerGroup className="grid gap-5 sm:grid-cols-3">
              {/* Highlighted Primary KPI Card */}
              <div
                data-stagger-item
                className="rounded-xl border border-[#C5A46D]/40 bg-[#202C28] p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#C5A46D]">
                    Latest Estimated Grade
                  </p>
                  <SkiperTooltip content="Estimated final period grade (G3) on a 0–20 scale. Predictions are estimates, not guaranteed exam scores.">
                    <HelpCircle className="h-3.5 w-3.5 text-[#A4B0AA] hover:text-[#EAE7DE]" />
                  </SkiperTooltip>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <AnimatedCounter
                    value={latest.predicted_grade}
                    decimals={2}
                    className="text-3xl font-semibold tracking-tight text-[#EAE7DE]"
                  />
                  <span className="text-sm text-[#A4B0AA]">/ 20</span>
                </div>
                <div className="mt-3">
                  <AnimatedProgressBar
                    percentage={(latest.predicted_grade / 20) * 100}
                  />
                </div>
                {band ? (
                  <span
                    className={`mt-3 inline-flex rounded-md px-2.5 py-0.5 text-xs font-medium ${
                      band.tone === "emerald"
                        ? "bg-[#8BA99A]/20 text-[#8BA99A]"
                        : band.tone === "amber"
                          ? "bg-[#C5A46D]/20 text-[#C5A46D]"
                          : "bg-[#B87561]/20 text-[#B87561]"
                    }`}
                  >
                    {band.label}
                  </span>
                ) : null}
              </div>

              {/* Minimal Flat Card */}
              <div
                data-stagger-item
                className="rounded-xl bg-[#202C28]/60 p-5"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-[#A4B0AA]">
                  Performance Trend
                </p>
                <div className="mt-3 flex items-center gap-2 text-[#EAE7DE]">
                  <TrendingUp className="h-4 w-4 text-[#667B9A]" />
                  <span className="text-lg font-semibold">
                    {delta === null
                      ? "First estimate"
                      : delta > 0
                        ? `+${delta.toFixed(2)} pts`
                        : delta < 0
                          ? `${delta.toFixed(2)} pts`
                          : "No change"}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#A4B0AA]">
                  {previous
                    ? `Compared to previous run (${previous.predicted_grade.toFixed(2)} / 20)`
                    : "Run another prediction to track trend over time"}
                </p>
              </div>

              {/* Subtle Bordered Card */}
              <div
                data-stagger-item
                className="rounded-xl border border-[#EAE7DE]/12 bg-[#111A18] p-5"
              >
                <p className="text-xs font-medium uppercase tracking-wider text-[#A4B0AA]">
                  Predictor &amp; Saved Runs
                </p>
                <p className="mt-3 text-base font-semibold text-[#EAE7DE]">
                  {formatPredictorName(latest.model_name)}
                </p>
                <div className="mt-2 flex items-center gap-2 text-xs text-[#A4B0AA]">
                  <Calendar className="h-3.5 w-3.5 text-[#8BA99A]" />
                  <span>
                    {new Date(latest.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span>&middot;</span>
                  <span>
                    <AnimatedCounter
                      value={predictions.length}
                      decimals={0}
                      duration={400}
                    />{" "}
                    saved
                  </span>
                </div>
              </div>
            </AnimeStaggerGroup>

            {/* Analytics Chart (only when >= 2 predictions exist) */}
            {predictions.length >= 2 ? (
              <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6">
                <div className="mb-4">
                  <h2 className="text-base font-semibold text-[#EAE7DE]">
                    Academic Performance Trend
                  </h2>
                  <p className="mt-1 text-xs text-[#A4B0AA]">
                    Estimated G3 (0–20 scale) across your saved prediction runs.
                    These are statistical estimates, not guaranteed exam scores.
                  </p>
                </div>
                <PredictionTrendChart predictions={predictions} />
              </section>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Recent Activity */}
              <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#EAE7DE]">
                    Recent Activity
                  </h2>
                  <Link
                    href="/dashboard/history"
                    className="text-xs font-medium text-[#C5A46D] hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#EAE7DE]/10 text-xs uppercase tracking-wider text-[#A4B0AA]">
                        <th className="py-2.5 pr-4 font-medium">Date</th>
                        <th className="py-2.5 pr-4 font-medium">
                          Estimated G3
                        </th>
                        <th className="py-2.5 font-medium">Predictor</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE7DE]/10">
                      {predictions.slice(0, 5).map((item) => (
                        <tr key={item.id} className="hover:bg-[#111A18]/50">
                          <td className="py-3 pr-4 text-[#A4B0AA]">
                            {new Date(item.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 pr-4 font-semibold text-[#EAE7DE]">
                            {item.predicted_grade.toFixed(2)} / 20
                          </td>
                          <td className="py-3 text-[#A4B0AA]">
                            {formatPredictorName(item.model_name, "short")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Learning Insights with Sage & Terracotta Accents */}
              <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#EAE7DE]">
                    Learning Insights
                  </h2>
                  <Link
                    href="/dashboard/learning"
                    className="text-xs font-medium text-[#C5A46D] hover:underline"
                  >
                    Full guide
                  </Link>
                </div>
                <p className="mt-1 text-xs text-[#A4B0AA]">
                  Rule-based study guidance from your latest grade estimate.
                </p>

                <ul className="mt-4 space-y-3">
                  {recommendations.map((rec) => {
                    const isHigh = rec.priority === "High";
                    return (
                      <li
                        key={rec.id}
                        className={`rounded-lg border p-3.5 ${
                          isHigh
                            ? "border-[#B87561]/35 bg-[#B87561]/10"
                            : "border-[#8BA99A]/30 bg-[#8BA99A]/10"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-medium text-[#EAE7DE]">
                            {rec.title}
                          </p>
                          <span
                            className={`shrink-0 rounded px-2 py-0.5 text-[11px] font-medium ${
                              isHigh
                                ? "bg-[#B87561]/20 text-[#E8B4AA]"
                                : "bg-[#8BA99A]/20 text-[#A7C4BC]"
                            }`}
                          >
                            {rec.priority}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#A4B0AA]">
                          {rec.rationale}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              </section>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
