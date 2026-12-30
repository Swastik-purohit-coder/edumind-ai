"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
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
        <div className="flex flex-col gap-4 border-b border-[#E3E7E1] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
              Records
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
              Prediction History
            </h1>
            <p className="mt-1 text-sm text-[#516270]">
              All persisted final-grade (G3) estimates saved to your account.
            </p>
          </div>
          <Link
            href="/dashboard/predict"
            className="inline-flex items-center self-start rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white hover:bg-[#116B56]"
          >
            New prediction
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-14 animate-pulse rounded-lg border border-[#E3E7E1] bg-white"
              />
            ))}
          </div>
        ) : error ? (
          <StatusBanner
            tone="error"
            title="Could not load prediction history"
            message={error}
            action={
              <button
                type="button"
                onClick={() => void loadHistory()}
                className="rounded-md border border-[#E3E7E1] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A]"
              >
                Retry
              </button>
            }
          />
        ) : records.length === 0 ? (
          <div className="rounded-xl border border-[#E3E7E1] bg-white p-10 text-center">
            <h2 className="text-base font-semibold text-[#172B3A]">
              No prediction history found
            </h2>
            <p className="mt-1.5 text-sm text-[#516270]">
              Your saved predictions will appear here once you submit your first
              assessment.
            </p>
            <Link
              href="/dashboard/predict"
              className="mt-5 inline-flex rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white"
            >
              Create first prediction
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#516270]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by grade, model, or date..."
                aria-label="Filter prediction history"
                className="w-full rounded-md border border-[#E3E7E1] bg-white py-2 pl-9 pr-3 text-sm text-[#172B3A] placeholder:text-[#516270]/70 focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
              />
            </div>

            <div className="overflow-hidden rounded-xl border border-[#E3E7E1] bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E3E7E1] bg-[#F8F9F6] text-xs uppercase tracking-wider text-[#516270]">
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
                          className="transition-colors hover:bg-[#F8F9F6]"
                        >
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#516270]">
                            {new Date(item.created_at).toLocaleString()}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 font-semibold text-[#172B3A]">
                            {item.predicted_grade.toFixed(2)} / 20
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                band.tone === "emerald"
                                  ? "bg-[#E6F2EE] text-[#16856B]"
                                  : band.tone === "amber"
                                    ? "bg-[#FEF3C7] text-[#B45309]"
                                    : "bg-[#FEE2E2] text-[#B91C1C]"
                              }`}
                            >
                              {band.label}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#516270]">
                            {formatPredictorName(item.model_name, "short")}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 text-[#516270]">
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
                              className="text-xs font-medium text-[#16856B] hover:underline"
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
              <div className="rounded-xl border border-[#CDE4DC] bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#172B3A]">
                    Prediction Record Details
                  </h2>
                  <Link
                    href={`/dashboard/predict/result?id=${encodeURIComponent(selectedRecord.id)}`}
                    className="text-xs font-medium text-[#16856B] hover:underline"
                  >
                    Open full result view
                  </Link>
                </div>
                <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-[#516270]">Reference</dt>
                    <dd className="mt-0.5 font-mono text-[#172B3A]">
                      {selectedRecord.id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#516270]">Summary</dt>
                    <dd className="mt-0.5 text-[#172B3A]">
                      {selectedRecord.message ?? "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#516270]">Saved On</dt>
                    <dd className="mt-0.5 text-[#172B3A]">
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
