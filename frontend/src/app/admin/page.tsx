"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";

export default function AdminPortalPage() {
  const { user } = useAuth();

  return (
    <DashboardShell allowedRoles={["admin"]}>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Platform Overview — {user?.full_name}
          </h1>
        </div>

        <StatusBanner
          tone="warning"
          title="Admin management endpoints not yet exposed by backend"
          message="The current backend does not yet provide /api/v1/admin/users or platform-wide metrics. No simulated user tables are displayed."
        />

        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Required Admin API Contracts
          </h2>
          <ul className="mt-3 space-y-2 text-sm text-[#516270]">
            <li>
              • <code className="text-xs text-[#172B3A]">GET /api/v1/admin/users</code> — Paginated user directory with role and active status.
            </li>
            <li>
              • <code className="text-xs text-[#172B3A]">PATCH /api/v1/admin/users/&#123;id&#125;</code> — Update user role or activation state.
            </li>
            <li>
              • <code className="text-xs text-[#172B3A]">GET /api/v1/admin/metrics</code> — Aggregated prediction counts and service latency.
            </li>
          </ul>
        </section>
      </div>
    </DashboardShell>
  );
}
