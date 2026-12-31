"use client";

import React from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { PopButton } from "@/components/ui/pop-button";
import { useAuth } from "@/features/auth/auth-context";

export default function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#EAE7DE]/12 pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
            Preferences
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
            Settings
          </h1>
          <p className="mt-1 text-sm text-[#A4B0AA]">
            Manage your account session and review your account details.
          </p>
        </div>

        <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6">
          <h2 className="text-base font-semibold text-white">
            Account Information
          </h2>
          <p className="mt-1 text-xs text-[#A4B0AA]">
            Your personal account information.
          </p>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#A4B0AA]">Full name</dt>
              <dd className="mt-0.5 font-medium text-white">
                {user?.full_name || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A4B0AA]">Email address</dt>
              <dd className="mt-0.5 font-medium text-white">
                {user?.email || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#A4B0AA]">Account status</dt>
              <dd className="mt-0.5 font-medium text-white">
                {user?.is_active ? "Active" : "Inactive"}
              </dd>
            </div>
          </dl>

          <div className="mt-5 border-t border-[#EAE7DE]/12 pt-4">
            <Link
              href="/dashboard/profile"
              className="text-sm font-medium text-[#C5A46D] hover:underline"
            >
              View or edit academic profile
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6">
          <h2 className="text-base font-semibold text-white">
            Account Session
          </h2>
          <p className="mt-1 text-sm text-[#A4B0AA]">
            Sign out of EduMind AI on this device when you finish your session.
          </p>

          <div className="mt-4">
            <PopButton type="button" variant="secondary" onClick={logout}>
              Sign out of this device
            </PopButton>
          </div>
        </section>
      </div>
    </DashboardShell>
  );
}
