"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, BookOpen, History } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { GradeProgressionChart } from "@/components/prediction/grade-progression-chart";
import { StatusBanner } from "@/components/ui/status-banner";
import {
  buildRuleBasedRecommendations,
  classifyPredictedGrade,
} from "@/features/recommendations/rules";
import {
  fetchPredictionHistory,
  getLastPredictionContext,
} from "@/lib/api/predictions";
import { formatPredictorName } from "@/lib/utils/formatters";
import type { PredictionRecordResponse, StudentFeaturesInput } from "@/types/api";

function PredictionResultContent() {
  const searchParams = useSearchParams();
  const predictionId = searchParams.get("id") ?? undefined;

  const [record, setRecord] = useState<PredictionRecordResponse | null>(null);
  const [inputContext, setInputContext] = useState<StudentFeaturesInput | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  const loadResult = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPredictionHistory()
      .then((history) => {
        if (!active) return;
        const matched = predictionId
          ? history.find((item) => item.id === predictionId) ?? null
          : history[0] ?? null;
        setRecord(matched);
        if (matched) {
          const ctx = getLastPredictionContext(matched.id);
          setInputContext(ctx?.features ?? null);
        }
        setError(null);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load prediction results."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [predictionId, reloadKey]);

  if (isLoading) {
    return (
      <div className="h-64 animate-pulse rounded-xl border border-[#E3E7E1] bg-white" />
    );
  }

  if (error) {
    return (
      <StatusBanner
        tone="error"
        title="Could not load prediction result"
        message={error}
        action={
          <button
            type="button"
            onClick={() => void loadResult()}
            className="rounded-md border border-[#E3E7E1] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A]"
          >
            Retry
          </button>
        }
      />
    );
  }

  if (!record) {
    return (
      <div className="rounded-xl border border-[#E3E7E1] bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-[#172B3A]">
          Prediction record not found
        </h2>
        <p className="mt-2 text-sm text-[#516270]">
          Generate a new prediction or review your saved prediction history.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <Link
            href="/dashboard/predict"
            className="rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white"
          >
            New prediction
          </Link>
          <Link
            href="/dashboard/history"
            className="rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A]"
          >
            View history
          </Link>
        </div>
      </div>
    );
  }

  const band = classifyPredictedGrade(record.predicted_grade);
  const progressPct = Math.min(100, Math.max(0, (record.predicted_grade / 20) * 100));
  const recommendations = buildRuleBasedRecommendations(record, inputContext);

  return (
    <div className="space-y-8">
      {/* Main Result Card */}
      <section className="rounded-xl border border-[#E3E7E1] bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
              Estimated final grade
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-4xl font-semibold tracking-tight text-[#172B3A] sm:text-5xl">
                {record.predicted_grade.toFixed(2)}
              </span>
              <span className="text-lg text-[#516270]">/ 20</span>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#516270]">
              {band.summary}
            </p>
          </div>

          <span
            className={`self-start rounded-full px-3 py-1 text-xs font-semibold ${
              band.tone === "emerald"
                ? "bg-[#E6F2EE] text-[#16856B]"
                : band.tone === "amber"
                  ? "bg-[#FEF3C7] text-[#B45309]"
                  : "bg-[#FEE2E2] text-[#B91C1C]"
            }`}
          >
            {band.label}
          </span>
        </div>

        {/* Restrained Scale Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs text-[#516270]">
            <span>0</span>
            <span>Pass threshold (10)</span>
            <span>20</span>
          </div>
          <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F1F4EF]">
            <div
              className="h-full rounded-full bg-[#16856B] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Metadata Strip */}
        <dl className="mt-6 grid gap-4 border-t border-[#E3E7E1] pt-5 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs text-[#516270]">Predictor</dt>
            <dd className="mt-0.5 font-medium text-[#172B3A]">
              {formatPredictorName(record.model_name)}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#516270]">Target</dt>
            <dd className="mt-0.5 font-medium text-[#172B3A]">
              {record.target} (Final Grade)
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#516270]">Timestamp</dt>
            <dd className="mt-0.5 font-medium text-[#172B3A]">
              {new Date(record.created_at).toLocaleString()}
            </dd>
          </div>
        </dl>

        <p className="mt-4 text-xs text-[#516270]">
          Your performance estimate is generated using our Student Performance
          Predictor based on the UCI Student Performance dataset. Estimates are
          not guaranteed examination results.
        </p>
      </section>

      {/* Historical G1 & G2 vs Model Estimate */}
      {inputContext ? (
        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-[#172B3A]">
                Historical Grades vs. Model Estimate
              </h2>
              <p className="text-xs text-[#516270]">
                Actual G1 ({inputContext.G1}/20) and G2 ({inputContext.G2}/20)
                compared against estimated G3 ({record.predicted_grade.toFixed(2)}
                /20).
              </p>
            </div>
          </div>
          <GradeProgressionChart
            g1={inputContext.G1}
            g2={inputContext.G2}
            predictedG3={record.predicted_grade}
          />
        </section>
      ) : null}

      {/* Rule-Based Learning Suggestions */}
      <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#16856B]" />
          <h2 className="text-base font-semibold text-[#172B3A]">
            Suggested Learning Actions (Rule-Based)
          </h2>
        </div>
        <p className="mt-1 text-xs text-[#516270]">
          These recommendations are generated by transparent rules based on your
          estimated grade band and submitted inputs—not by an external AI model.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {recommendations.map((rec) => (
            <div
              key={rec.id}
              className="rounded-lg border border-[#E3E7E1] bg-[#F8F9F6] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#172B3A]">
                  {rec.title}
                </h3>
                <span className="rounded bg-white px-2 py-0.5 text-[11px] font-medium text-[#516270] border border-[#E3E7E1]">
                  {rec.priority}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#516270]">{rec.rationale}</p>
              <ul className="mt-3 space-y-1.5 text-xs text-[#172B3A]">
                {rec.actionSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#16856B]" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
        >
          <ArrowLeft className="h-4 w-4" />
          Return to dashboard
        </Link>
        <Link
          href="/dashboard/history"
          className="inline-flex items-center gap-2 rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
        >
          <History className="h-4 w-4" />
          View prediction history
        </Link>
        <Link
          href="/dashboard/predict"
          className="inline-flex items-center rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white hover:bg-[#116B56]"
        >
          Generate another prediction
        </Link>
      </div>
    </div>
  );
}

export default function PredictionResultPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Prediction Result
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Academic Performance Estimate
          </h1>
        </div>

        <Suspense
          fallback={
            <div className="h-64 animate-pulse rounded-xl border border-[#E3E7E1] bg-white" />
          }
        >
          <PredictionResultContent />
        </Suspense>
      </div>
    </DashboardShell>
  );
}
