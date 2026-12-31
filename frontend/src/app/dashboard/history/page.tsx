"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import { GenerateButton } from "@/components/ui/generate-button";
import { PopButton } from "@/components/ui/pop-button";
import { KineticTextLoader } from "@/components/ui/kinetic-text-loader";
import { classifyPredictedGrade } from "@/features/recommendations/rules";
import { fetchPredictionHistory } from "@/lib/api/predictions";
import { formatPredictorName } from "@/lib/utils/formatters";
import type { PredictionRecordResponse } from "@/types/api";

export default function PredictionHistoryPage() {
  const [records, setRecords] = useState<PredictionRecordResponse[]>([]);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadKey, setReloadKey] = useState(0);

  const loadHistory = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPredictionHistory()
      .then((data) => {
        if (active) {
          setRecords(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load prediction history."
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (item) =>
        formatPredictorName(item.model_name).toLowerCase().includes(q) ||
        item.model_name.toLowerCase().includes(q) ||
        item.target.toLowerCase().includes(q) ||
        item.predicted_grade.toFixed(2).includes(q) ||
        new Date(item.created_at).toLocaleDateString().toLowerCase().includes(q)
    );
  }, [records, query]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.id === selectedId) ?? null,
    [records, selectedId]
  );

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#EAE7DE]/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
              Records
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Prediction History
            </h1>
            <p className="mt-1 text-sm text-[#A4B0AA]">
              All persisted final-grade (G3) estimates saved to your account.
            </p>
          </div>
          <div className="self-start">
            <GenerateButton href="/dashboard/predict" label="New prediction" />
          </div>
        </div>

        {isLoading ? (
          <div className="flex h-48 items-center justify-center rounded-xl border border-[#EAE7DE]/12 bg-[#202C28]">
            <KineticTextLoader size="sm" text="Loading prediction history" />
          </div>
        ) : error ? (
          <StatusBanner
            tone="error"
            title="Could not load prediction history"
            message={error}
            action={
              <PopButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => void loadHistory()}
              >
                Retry
              </PopButton>
            }
          />
        ) : records.length === 0 ? (
          <div className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-10 text-center">
            <h2 className="text-base font-semibold text-white">
              No prediction history found
            </h2>
            <p className="mt-1.5 text-sm text-[#A4B0AA]">
              Your saved predictions will appear here once you submit your first
              assessment.
            </p>
            <div className="mt-5">
              <GenerateButton
                href="/dashboard/predict"
                label="Create first prediction"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#A4B0AA]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by grade, model, or date..."
                aria-label="Filter prediction history"
                className="w-full rounded-md border border-[#EAE7DE]/12 bg-[#202C28] py-2 pl-9 pr-3 text-sm text-white placeholder:text-[#A4B0AA]/70 focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
              />
            </div>

            <div className="overflow-hidden rounded-xl border border-[#EAE7DE]/12 bg-[#202C28]">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#EAE7DE]/12 bg-[#111A18] text-xs uppercase tracking-wider text-[#A4B0AA]">
                      <th className="px-4 py-3 font-medium">Date &amp; Time</th>
                      <th className="px-4 py-3 font-medium">Estimated Grade</th>
                      <th className="px-4 py-3 font-medium">Band</th>
                      <th className="px-4 py-3 font-medium">Predictor</th>
                      <th className="px-4 py-3 font-medium">Target</th>
                      <th className="px-4 py-3 font-medium text-right">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3E7E1]">
                    {filtered.map((item) => {
                      const band = classifyPredictedGrade(item.predicted_grade);
                      return (
                        <tr
                          key={item.id}
                          className="transition-colors hover:bg-slate-800/40"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#A4B0AA]">
                            {new Date(item.created_at).toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-white">
                            {item.predicted_grade.toFixed(2)} / 20
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                band.tone === "emerald"
                                  ? "bg-emerald-500/15 text-emerald-300"
                                  : band.tone === "amber"
                                    ? "bg-amber-500/15 text-amber-300"
                                    : "bg-red-500/15 text-red-300"
                              }`}
                            >
                              {band.label}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#A4B0AA]">
                            {formatPredictorName(item.model_name, "short")}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#A4B0AA]">
                            {item.target}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedId((prev) =>
                                  prev === item.id ? null : item.id
                                )
                              }
                              className="text-xs font-medium text-[#C5A46D] hover:underline"
                            >
                              {selectedId === item.id ? "Hide" : "Inspect"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {selectedRecord ? (
              <div className="rounded-xl border border-[#C5A46D]/35 bg-[#202C28] p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-white">
                    Prediction Record Details
                  </h2>
                  <Link
                    href={`/dashboard/predict/result?id=${encodeURIComponent(selectedRecord.id)}`}
                    className="text-xs font-medium text-[#C5A46D] hover:underline"
                  >
                    Open full result view
                  </Link>
                </div>
                <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-[#A4B0AA]">Reference</dt>
                    <dd className="mt-0.5 font-mono text-white">
                      {selectedRecord.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#A4B0AA]">Summary</dt>
                    <dd className="mt-0.5 text-white">
                      {selectedRecord.message ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#A4B0AA]">Saved On</dt>
                    <dd className="mt-0.5 text-white">
                      {new Date(selectedRecord.created_at).toLocaleString()}
                    </dd>
                  </div>
                </dl>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
