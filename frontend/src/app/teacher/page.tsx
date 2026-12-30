"use client";

import React from "react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function TeacherPortalPage() {
  return (
    <DashboardShell allowedRoles={["educator", "admin"]}>
      <div className="rounded-xl border border-[#E3E7E1] bg-white p-6">
        <h1 className="text-lg font-semibold text-[#172B3A]">
          Educator Portal Unavailable
        </h1>
        <p className="mt-2 text-sm text-[#516270]">
          EduMind AI currently supports student accounts only. Educator cohort
          and student monitoring APIs are not yet implemented in the backend.
        </p>
      </div>
    </DashboardShell>
  );
}
