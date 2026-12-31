"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PredictionWizard } from "@/components/prediction/prediction-wizard";

export default function PredictPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#EAE7DE]/12/80 pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
            Performance Estimation
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Predict Final Grade (G3)
          </h1>
          <p className="mt-1 text-sm text-[#A4B0AA]">
            This tool studies information about your studies, habits and
            previous academic performance to estimate your possible final score.
          </p>
        </div>

        <PredictionWizard />
      </div>
    </DashboardShell>
  );
}
