import React from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";

const FEATURE_GROUPS = [
  {
    heading: "32-Feature Academic Assessment",
    body: "Structured 5-step intake covering basic demographics, family background, academic support, lifestyle indicators, and G1/G2 grades with Zod validation.",
  },
  {
    heading: "Server-Validated ML Inference",
    body: "Requests are authenticated by the FastAPI backend and forwarded to the deployed Random Forest service—never directly from the browser.",
  },
  {
    heading: "Persisted Prediction History",
    body: "Review every saved prediction record with timestamp, model identifier, and grade trend chart when multiple records exist.",
  },
  {
    heading: "Rule-Based Study Guidance",
    body: "Clear, non-fabricated recommendations grounded in your estimated grade band and submitted study/attendance factors.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9F6]">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16856B]">
          Features
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-[#172B3A] sm:text-4xl">
          Everything needed for honest academic tracking.
        </h1>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {FEATURE_GROUPS.map((item) => (
            <div
              key={item.heading}
              className="rounded-xl border border-[#E3E7E1] bg-white p-6"
            >
              <h2 className="text-base font-semibold text-[#172B3A]">
                {item.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#516270]">
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex gap-3">
          <Link
            href="/register"
            className="rounded-md bg-[#16856B] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#116B56]"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="rounded-md border border-[#E3E7E1] bg-white px-5 py-2.5 text-sm font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
          >
            Sign in
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
