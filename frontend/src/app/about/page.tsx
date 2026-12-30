import React from "react";
import Link from "next/link";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9F6]">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16856B]">
          About EduMind AI
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-[#172B3A] sm:text-4xl">
          Transparent academic analytics for students and educators.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#516270]">
          EduMind AI pairs a dedicated FastAPI application backend and Neon
          PostgreSQL database with our Student Performance Predictor to help
          students estimate their final period grade (G3). This tool studies
          information about your studies, habits and previous academic
          performance to estimate your possible final score and turn that
          signal into structured study habits.
        </p>

        <section
          id="model-transparency"
          className="mt-10 rounded-xl border border-[#E3E7E1] bg-white p-6"
        >
          <h2 className="text-lg font-semibold text-[#172B3A]">
            Model Scope &amp; Limitations
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#516270]">
            <li>
              • Dataset: UCI Student Performance (`student-mat.csv`, Portuguese
              secondary-school records).
            </li>
            <li>
              • Calibration: Research/prototype model; not calibrated for Indian
              school boards or university grading systems.
            </li>
            <li>
              • Interpretation: Predicted G3 values are statistical estimates,
              not guaranteed final examination outcomes.
            </li>
            <li>
              • Required Inputs: All 32 UCI features—including prior period
              grades G1 and G2—are validated before inference.
            </li>
          </ul>
        </section>

        <section
          id="terms"
          className="mt-6 rounded-xl border border-[#E3E7E1] bg-white p-6"
        >
          <h2 className="text-lg font-semibold text-[#172B3A]">
            Privacy &amp; Terms of Use
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#516270]">
            Account credentials are hashed with bcrypt, API sessions are secured
            with signed Bearer tokens, and prediction inputs are stored only for
            your own history tracking. Do not use model estimates as the sole
            basis for high-stakes academic decisions.
          </p>
        </section>

        <div className="mt-8">
          <Link
            href="/register"
            className="inline-flex items-center rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white hover:bg-[#116B56]"
          >
            Create an account
          </Link>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
