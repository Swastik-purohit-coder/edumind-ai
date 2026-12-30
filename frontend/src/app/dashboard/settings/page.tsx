"use client";

import React, { useEffect, useState } from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";
import { getBackendHealth } from "@/lib/api/auth";
import type { HealthResponse } from "@/types/api";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    void getBackendHealth()
      .then(setHealth)
      .catch((err) =>
        setHealthError(
          err instanceof Error ? err.message : "Unable to check backend status."
        )
      );
  }, []);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Workspace Settings
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Settings &amp; Connectivity
          </h1>
        </div>

        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Session Information
          </h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-[#516270]">Signed in as</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#516270]">Account status</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.is_active ? "Active" : "Inactive"}
              </dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={logout}
            className="mt-5 rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
          >
            Sign out of this device
          </button>
        </section>

        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Backend Service Health
          </h2>
          {healthError ? (
            <div className="mt-3">
              <StatusBanner tone="error" message={healthError} />
            </div>
          ) : health ? (
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs text-[#516270]">Service Status</dt>
                <dd className="mt-0.5 font-medium capitalize text-[#172B3A]">
                  {health.status}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#516270]">Database</dt>
                <dd className="mt-0.5 font-medium text-[#172B3A]">
                  {health.database}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#516270]">Environment</dt>
                <dd className="mt-0.5 font-medium text-[#172B3A]">
                  {health.environment}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-[#516270]">Checking status...</p>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
