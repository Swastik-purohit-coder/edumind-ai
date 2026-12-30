"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Info, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import {
  buildRuleBasedRecommendations,
  classifyPredictedGrade,
} from "@/features/recommendations/rules";
import {
  fetchPredictionHistory,
  getLastPredictionContext,
} from "@/lib/api/predictions";
import type { PredictionRecordResponse } from "@/types/api";

export default function LearningRecommendationsPage() {
  const [latest, setLatest] = useState<PredictionRecordResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  const loadLatest = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPredictionHistory()
      .then((records) => {
        if (active) {
          setLatest(records[0] ?? null);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load prediction records for recommendations."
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

  const context = latest ? getLastPredictionContext(latest.id) : null;
  const recommendations = buildRuleBasedRecommendations(
    latest,
    context?.features ?? null
  );
  const band = latest ? classifyPredictedGrade(latest.predicted_grade) : null;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Study Guidance
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Learning Recommendations
          </h1>
          <p className="mt-1 text-sm text-[#516270]">
            Transparent, rule-based study actions derived from your latest
            estimated grade.
          </p>
        </div>

        <StatusBanner
          tone="info"
          title="How these recommendations work"
          message="These study actions are generated deterministically by transparent rules—not by an external AI model—and do not imply causal guarantees. Persisted backend recommendation endpoints (/api/v1/recommendations) are planned for a future backend phase."
        />

        {isLoading ? (
          <div className="h-48 animate-pulse rounded-xl border border-[#E3E7E1] bg-white" />
        ) : error ? (
          <StatusBanner
            tone="error"
            title="Could not load your latest prediction"
            message={error}
            action={
              <button
                type="button"
                onClick={() => void loadLatest()}
                className="rounded-md border border-[#E3E7E1] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A]"
              >
                Retry
              </button>
            }
          />
        ) : !latest ? (
          <div className="rounded-xl border border-[#E3E7E1] bg-white p-10 text-center">
            <BookOpen className="mx-auto h-7 w-7 text-[#16856B]" />
            <h2 className="mt-3 text-base font-semibold text-[#172B3A]">
              Generate a prediction to unlock tailored guidance
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[#516270]">
              Once you have at least one predicted G3 grade, structured study
              recommendations will appear here.
            </p>
            <Link
              href="/dashboard/predict"
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white"
            >
              <Sparkles className="h-4 w-4" />
              Predict performance
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-2 rounded-xl border border-[#E3E7E1] bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-[#516270]">
                  Based on latest estimate ({new Date(latest.created_at).toLocaleDateString()})
                </p>
                <p className="mt-0.5 text-lg font-semibold text-[#172B3A]">
                  Estimated G3: {latest.predicted_grade.toFixed(2)} / 20{" "}
                  {band ? (
                    <span className="ml-2 text-xs font-medium text-[#516270]">
                      ({band.label})
                    </span>
                  ) : null}
                </p>
              </div>
              {!context ? (
                <div className="flex items-center gap-1.5 text-xs text-[#516270]">
                  <Info className="h-3.5 w-3.5 text-[#16856B]" />
                  <span>
                    Run a prediction in this session for absence &amp; study-time
                    specific rules.
                  </span>
                </div>
              ) : null}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {recommendations.map((rec) => (
                <article
                  key={rec.id}
                  className="rounded-xl border border-[#E3E7E1] bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
                      {rec.category}
                    </span>
                    <span className="rounded-full border border-[#E3E7E1] bg-[#F8F9F6] px-2.5 py-0.5 text-xs font-medium text-[#516270]">
                      {rec.priority} priority
                    </span>
                  </div>
                  <h2 className="mt-2 text-base font-semibold text-[#172B3A]">
                    {rec.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-[#516270]">
                    {rec.rationale}
                  </p>
                  <ul className="mt-4 space-y-2 border-t border-[#E3E7E1] pt-4 text-sm text-[#172B3A]">
                    {rec.actionSteps.map((step) => (
                      <li key={step} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16856B]" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
