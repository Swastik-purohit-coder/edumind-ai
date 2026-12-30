"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";

export default function TeacherPortalPage() {
  const { user } = useAuth();

  return (
    <DashboardShell allowedRoles={["educator", "admin"]}>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Educator Portal
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Welcome, {user?.full_name}
          </h1>
          <p className="mt-1 text-sm text-[#516270]">
            Role-aware foundation for academic monitoring and student prediction
            review.
          </p>
        </div>

        <StatusBanner
          tone="warning"
          title="Additional backend endpoints required for cohort monitoring"
          message="The current FastAPI backend only exposes user-scoped endpoints (/api/v1/students/me and /api/v1/predictions). No simulated student records are shown."
        />

        <div className="grid gap-5 md:grid-cols-2">
          <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
            <h2 className="text-base font-semibold text-[#172B3A]">
              Required Educator API Contracts
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#516270]">
              <li>
                • <code className="text-xs text-[#172B3A]">GET /api/v1/teacher/students</code> — List assigned students and latest risk tiers.
              </li>
              <li>
                • <code className="text-xs text-[#172B3A]">GET /api/v1/teacher/students/&#123;id&#125;/predictions</code> — Inspect individual student prediction history.
              </li>
              <li>
                • <code className="text-xs text-[#172B3A]">POST /api/v1/teacher/notes</code> — Record educator intervention notes.
              </li>
            </ul>
          </section>

          <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
            <h2 className="text-base font-semibold text-[#172B3A]">
              Available Today
            </h2>
            <p className="mt-2 text-sm text-[#516270]">
              You can run test predictions using the 32-feature UCI estimator
              and inspect your own saved predictions in the student workspace.
            </p>
            <Link
              href="/dashboard/predict"
              className="mt-4 inline-flex rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white hover:bg-[#116B56]"
            >
              Open prediction estimator
            </Link>
          </section>
        </div>
      </div>
    </DashboardShell>
  );
}
