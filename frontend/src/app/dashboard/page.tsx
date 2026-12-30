"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PredictionTrendChart } from "@/components/charts/prediction-trend-chart";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";
import {
  buildRuleBasedRecommendations,
  classifyPredictedGrade,
} from "@/features/recommendations/rules";
import {
  fetchPredictionHistory,
  getLastPredictionContext,
} from "@/lib/api/predictions";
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
              : "Unable to load your prediction history."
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
  const band = latest ? classifyPredictedGrade(latest.predicted_grade) : null;
  const lastContext = latest ? getLastPredictionContext(latest.id) : null;
  const recommendations = buildRuleBasedRecommendations(
    latest,
    lastContext?.features ?? null
  ).slice(0, 3);

  return (
    <DashboardShell>
      <div className="space-y-8">
        {/* Greeting Header */}
        <div className="flex flex-col gap-4 border-b border-[#E3E7E1] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#172B3A] sm:text-3xl">
              {getTimeGreeting()}, {user?.full_name}
            </h1>
            <p className="mt-1 text-sm text-[#516270]">
              Here&apos;s an overview of your academic progress.
            </p>
          </div>
          <Link
            href="/dashboard/predict"
            className="inline-flex items-center gap-2 self-start rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#116B56]"
          >
            <Sparkles className="h-4 w-4" />
            Generate prediction
          </Link>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid gap-6 sm:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-xl border border-[#E3E7E1] bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <StatusBanner
            tone="error"
            title="Could not load academic overview"
            message={error}
            action={
              <button
                type="button"
                onClick={() => void loadData()}
                className="rounded-md border border-[#E3E7E1] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
              >
                Retry
              </button>
            }
          />
        ) : !latest ? (
          /* Empty State */
          <div className="rounded-xl border border-[#E3E7E1] bg-white p-8 text-center sm:p-12">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#CDE4DC] bg-[#E6F2EE] text-[#16856B]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[#172B3A]">
              No predictions recorded yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[#516270]">
              Submit your 32 academic and background indicators—including G1 and
              G2 period grades—to generate your first estimated final grade (G3).
            </p>
            <Link
              href="/dashboard/predict"
              className="mt-6 inline-flex items-center gap-2 rounded-md bg-[#16856B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#116B56]"
            >
              Start first prediction
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          /* Populated Dashboard */
          <>
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="rounded-xl border border-[#E3E7E1] bg-white p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#516270]">
                  Latest Estimated Grade (G3)
                </p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold tracking-tight text-[#172B3A]">
                    {latest.predicted_grade.toFixed(2)}
                  </span>
                  <span className="text-sm text-[#516270]">/ 20</span>
                </div>
                {band ? (
                  <span
                    className={`mt-3 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                      band.tone === "emerald"
                        ? "bg-[#E6F2EE] text-[#16856B]"
                        : band.tone === "amber"
                          ? "bg-[#FEF3C7] text-[#B45309]"
                          : "bg-[#FEE2E2] text-[#B91C1C]"
                    }`}
                  >
                    {band.label}
                  </span>
                ) : null}
              </div>

              <div className="rounded-xl border border-[#E3E7E1] bg-white p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#516270]">
                  Latest Prediction Date
                </p>
                <div className="mt-3 flex items-center gap-2 text-[#172B3A]">
                  <Calendar className="h-4 w-4 text-[#16856B]" />
                  <span className="text-base font-semibold">
                    {new Date(latest.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <p className="mt-2 text-xs text-[#516270]">
                  {new Date(latest.created_at).toLocaleTimeString(undefined, {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>

              <div className="rounded-xl border border-[#E3E7E1] bg-white p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#516270]">
                  Model &amp; Saved Runs
                </p>
                <p className="mt-3 text-base font-semibold text-[#172B3A]">
                  {latest.model_name}
                </p>
                <p className="mt-2 text-xs text-[#516270]">
                  {predictions.length} total{" "}
                  {predictions.length === 1 ? "prediction" : "predictions"}{" "}
                  saved
                </p>
              </div>
            </div>

            {/* Trend Chart when >= 2 predictions exist */}
            {predictions.length >= 2 ? (
              <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
                <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-base font-semibold text-[#172B3A]">
                      Predicted Grade Trend
                    </h2>
                    <p className="text-xs text-[#516270]">
                      Estimated G3 (0–20 scale) across your saved prediction
                      runs. These are model estimates, not final exam scores.
                    </p>
                  </div>
                </div>
                <PredictionTrendChart predictions={predictions} />
              </section>
            ) : null}

            <div className="grid gap-6 lg:grid-cols-12">
              {/* Recent Prediction History */}
              <section className="rounded-xl border border-[#E3E7E1] bg-white p-6 lg:col-span-7">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#172B3A]">
                    Recent Predictions
                  </h2>
                  <Link
                    href="/dashboard/history"
                    className="text-xs font-medium text-[#16856B] hover:underline"
                  >
                    View all
                  </Link>
                </div>

                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#E3E7E1] text-xs uppercase tracking-wider text-[#516270]">
                        <th className="py-2.5 pr-4 font-medium">Date</th>
                        <th className="py-2.5 pr-4 font-medium">
                          Estimated G3
                        </th>
                        <th className="py-2.5 font-medium">Model</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3E7E1]">
                      {predictions.slice(0, 5).map((item) => (
                        <tr key={item.id}>
                          <td className="py-3 pr-4 text-[#516270]">
                            {new Date(item.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3 pr-4 font-semibold text-[#172B3A]">
                            {item.predicted_grade.toFixed(2)} / 20
                          </td>
                          <td className="py-3 text-[#516270]">
                            {item.model_name}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Rule-based Learning Guidance */}
              <section className="rounded-xl border border-[#E3E7E1] bg-white p-6 lg:col-span-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-[#172B3A]">
                    Learning Recommendations
                  </h2>
                  <Link
                    href="/dashboard/learning"
                    className="text-xs font-medium text-[#16856B] hover:underline"
                  >
                    Full guide
                  </Link>
                </div>
                <p className="mt-1 text-xs text-[#516270]">
                  Rule-based study guidance derived from your latest estimate.
                </p>

                <ul className="mt-4 space-y-3">
                  {recommendations.map((rec) => (
                    <li
                      key={rec.id}
                      className="rounded-lg border border-[#E3E7E1] bg-[#F8F9F6] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-[#172B3A]">
                          {rec.title}
                        </p>
                        <span className="shrink-0 rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#516270] border border-[#E3E7E1]">
                          {rec.priority}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#516270]">
                        {rec.rationale}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
