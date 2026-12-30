"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { useAuth } from "@/features/auth/auth-context";

export default function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Preferences
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#516270]">
            Manage your account session and review your account details.
          </p>
        </div>

        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Account Information
          </h2>
          <p className="mt-1 text-xs text-[#516270]">
            Your personal account information.
          </p>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#516270]">Full name</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.full_name || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#516270]">Email address</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.email || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#516270]">Account status</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.is_active ? "Active" : "Inactive"}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-[#E3E7E1] pt-4">
            <Link
              href="/dashboard/profile"
              className="text-sm font-medium text-[#16856B] hover:underline"
            >
              View or edit academic profile
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Account Session
          </h2>
          <p className="mt-1 text-sm text-[#516270]">
            Sign out of EduMind AI on this device when you finish your session.
          </p>

          <button
            type="button"
            onClick={logout}
            className="mt-4 rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A] transition-colors hover:bg-[#F1F4EF]"
          >
            Sign out of this device
          </button>
        </section>
      </div>
    </DashboardShell>
  );
}
