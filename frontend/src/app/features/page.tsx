import React from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { AnimatedActionLink } from "@/components/ui/animated-button";
import { SpotlightCard } from "@/components/ui/spotlight-card";

const FEATURE_GROUPS = [
  {
    heading: "32-Factor Academic Assessment",
    body: "Structured 5-step intake covering basic demographics, family background, academic support, lifestyle indicators, and G1/G2 grades with clear validation.",
  },
  {
    heading: "Reliable Grade Estimation",
    body: "Your academic details are securely checked and evaluated by our Student Performance Predictor to give you an honest final-grade estimate.",
  },
  {
    heading: "Saved Prediction History",
    body: "Review every saved prediction record with timestamp, predictor details, and grade trend chart when multiple records exist.",
  },
  {
    heading: "Rule-Based Study Guidance",
    body: "Clear, non-fabricated recommendations grounded in your estimated grade band and submitted study/attendance factors.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-14 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
          Features
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-white sm:text-4xl">
          Everything needed for honest academic tracking.
        </h1>

        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {FEATURE_GROUPS.map((item, idx) => (
            <SpotlightCard
              key={item.heading}
              accent={idx % 2 === 0 ? "cyan" : "violet"}
              className="p-6"
            >
              <h2 className="text-base font-semibold text-white">
                {item.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
                {item.body}
              </p>
            </SpotlightCard>
          ))}
        </div>

        <div className="mt-10 flex gap-3">
          <AnimatedActionLink href="/register">Get started</AnimatedActionLink>
          <Link
            href="/login"
            className="rounded-lg border border-[#EAE7DE]/18 bg-[#202C28] px-5 py-2.5 text-sm font-medium text-[#EAE7DE] hover:border-slate-600 hover:text-white"
          >
            Sign in
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
