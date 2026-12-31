import React from "react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { AnimatedActionLink } from "@/components/ui/animated-button";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <PublicNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-14 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
          About EduMind AI
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-serif)] text-3xl text-white sm:text-4xl">
          Transparent academic analytics for students.
        </h1>
        <p className="mt-4 text-base leading-relaxed text-[#EAE7DE]/85">
          EduMind AI pairs your personal academic workspace with our Student
          Performance Predictor to help you estimate your final period grade
          (G3). This tool studies information about your studies, habits and
          previous academic performance to estimate your possible final score
          and turn that signal into structured study habits.
        </p>

        <section
          id="model-transparency"
          className="mt-10 rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6"
        >
          <h2 className="text-lg font-semibold text-white">
            Model Scope &amp; Limitations
          </h2>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#A4B0AA]">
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
              grades G1 and G2—are validated before estimation.
            </li>
          </ul>
        </section>

        <section
          id="terms"
          className="mt-6 rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6"
        >
          <h2 className="text-lg font-semibold text-white">
            Privacy &amp; Terms of Use
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
            Your account is protected with encrypted passwords and secure
            sign-in sessions, and your academic details are stored only for
            your own history tracking. Do not use grade estimates as the sole
            basis for high-stakes academic decisions.
          </p>
        </section>

        <div className="mt-8">
          <AnimatedActionLink href="/register">
            Create an account
          </AnimatedActionLink>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
