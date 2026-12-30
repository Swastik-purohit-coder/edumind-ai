"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PredictionWizard } from "@/components/prediction/prediction-wizard";

export default function PredictPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Performance Estimation
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Predict Final Grade (G3)
          </h1>
          <p className="mt-1 text-sm text-[#516270]">
            This tool studies information about your studies, habits and
            previous academic performance to estimate your possible final score.
          </p>
        </div>

        <PredictionWizard />
      </div>
    </DashboardShell>
  );
}
