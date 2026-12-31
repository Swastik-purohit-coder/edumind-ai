import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  History,
  Info,
  LineChart,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";
import { AnimatedActionLink } from "@/components/ui/animated-button";
import { LiquidNavButton } from "@/components/ui/liquid-link";
import TextAnimation from "@/components/ui/stagger-text";
import { HighlightGrid } from "@/components/ui/highlight-grid";
import { AnimeStaggerGroup } from "@/components/motion/anime-primitives";
import { HeroAnalyticsVisual } from "@/components/landing/hero-analytics-visual";

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Enter academic information",
    description:
      "Complete the guided 5-section assessment covering study habits, attendance, background, and G1/G2 grades.",
  },
  {
    step: "02",
    title: "Generate a performance prediction",
    description:
      "Our Student Performance Predictor evaluates all 32 academic factors and estimates your final period grade.",
  },
  {
    step: "03",
    title: "Understand insights and improve learning",
    description:
      "Review how your estimate compares with prior grades and follow clear, actionable study steps.",
  },
];

const HIGHLIGHT_ROWS = [
  [
    { label: "32 Academic Factors", color: "#C5A46D" },
    { label: "G1 & G2 Progression", color: "#667B9A" },
    { label: "Final Grade Estimate (G3)", color: "#8BA99A" },
  ],
  [
    { label: "Saved Prediction History", color: "#667B9A" },
    { label: "Attendance & Study Signals", color: "#B87561" },
    { label: "Rule-Based Action Plans", color: "#8BA99A" },
    { label: "Transparent Scope", color: "#C5A46D" },
  ],
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#EAE7DE]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Section 2: Hero over persistent Global Wave Grid */}
        <section className="relative overflow-hidden border-b border-[#EAE7DE]/12 bg-transparent">

          <div className="relative z-10 mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center rounded-md border border-[#C5A46D]/35 bg-[#C5A46D]/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
                Academic Performance &amp; Study Insights
              </p>

              <h1 className="mt-5 font-[family-name:var(--font-serif)] text-4xl leading-[1.1] tracking-tight text-[#EAE7DE] sm:text-5xl lg:text-[3.35rem]">
                <TextAnimation divideBy="word">
                  Understand performance. Improve what comes next.
                </TextAnimation>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A4B0AA] sm:text-lg">
                EduMind AI helps students understand their academic progress
                through machine learning-powered performance predictions and
                personalized learning guidance.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <LiquidNavButton
                  href="/register"
                  fillColor="#C5A46D"
                  textColor="#EAE7DE"
                  activeTextColor="#111A18"
                  borderColor="#C5A46D"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </LiquidNavButton>
                <LiquidNavButton
                  href="/features"
                  fillColor="#8BA99A"
                  textColor="#EAE7DE"
                  activeTextColor="#111A18"
                  borderColor="rgba(232,228,220,0.35)"
                >
                  Explore Features
                </LiquidNavButton>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroAnalyticsVisual />
            </div>
          </div>
        </section>

        {/* Section 3: Product Preview on Warm Ivory Editorial Surface */}
        <section className="border-b border-[#111A18]/10 bg-[#EAE7DE] text-[#111A18]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#667B9A]">
                  Product Preview
                </p>
                <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl tracking-tight text-[#111A18] sm:text-4xl">
                  A calm, structured student workspace
                </h2>
              </div>
              <p className="text-xs text-[#4A5563]">
                Illustrative workspace preview — signed-in accounts display
                your own saved predictions.
              </p>
            </div>

            <div className="mt-8 rounded-2xl border border-[#111A18]/15 bg-[#111A18] p-6 text-[#EAE7DE] shadow-xl sm:p-8">
              <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#202C28] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-[#A4B0AA]">
                        Performance Overview
                      </p>
                      <p className="mt-2 text-2xl font-semibold text-[#EAE7DE]">
                        15.4{" "}
                        <span className="text-xs text-[#A4B0AA]">/ 20</span>
                      </p>
                      <span className="mt-2 inline-block rounded bg-[#8BA99A]/20 px-2 py-0.5 text-[11px] font-medium text-[#8BA99A]">
                        On Track (Preview)
                      </span>
                    </div>
                    <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#202C28] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-[#A4B0AA]">
                        Academic Progress
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#EAE7DE]">
                        G1: 14 &rarr; G2: 15
                      </p>
                      <p className="mt-1 text-xs text-[#A4B0AA]">
                        Steady upward trend
                      </p>
                    </div>
                    <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#202C28] p-4">
                      <p className="text-[11px] uppercase tracking-wider text-[#A4B0AA]">
                        Recent Prediction
                      </p>
                      <p className="mt-2 text-sm font-semibold text-[#EAE7DE]">
                        Performance Predictor
                      </p>
                      <p className="mt-1 text-xs text-[#A4B0AA]">
                        32 academic factors
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#202C28] p-4">
                    <div className="flex items-center justify-between text-xs text-[#A4B0AA]">
                      <span>Grade Scale Indicator (0–20)</span>
                      <span className="text-[#C5A46D]">Pass threshold: 10</span>
                    </div>
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#111A18]">
                      <div className="h-full w-[77%] rounded-full bg-[#8BA99A]" />
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#202C28] p-5 lg:col-span-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
                    Learning Recommendations
                  </p>
                  <ul className="mt-3 space-y-3 text-sm">
                    <li className="rounded-md border border-[#EAE7DE]/10 bg-[#111A18] p-3">
                      <p className="font-medium text-[#EAE7DE]">
                        Maintain weekly revision consistency
                      </p>
                      <p className="mt-1 text-xs text-[#A4B0AA]">
                        Complete timed practice questions on recent term topics.
                      </p>
                    </li>
                    <li className="rounded-md border border-[#EAE7DE]/10 bg-[#111A18] p-3">
                      <p className="font-medium text-[#EAE7DE]">
                        Review prior assessment feedback
                      </p>
                      <p className="mt-1 text-xs text-[#A4B0AA]">
                        Revisit graded G1 and G2 questions before final exams.
                      </p>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Asymmetric Bento Features + Vengeance UI HighlightGrid */}
        <section className="border-b border-[#EAE7DE]/10 bg-[#111A18]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
                Core Capabilities
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl tracking-tight text-[#EAE7DE] sm:text-4xl">
                Built for clarity over noise
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#A4B0AA] sm:text-base">
                Every insight is grounded in your own academic records—no
                invented numbers or hidden assumptions.
              </p>
            </div>

            {/* Varied Bento Grid Composition */}
            <AnimeStaggerGroup className="mt-10 grid gap-5 md:grid-cols-12">
              <div
                data-stagger-item
                className="rounded-xl border border-[#C5A46D]/30 bg-[#202C28] p-6 md:col-span-7"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#C5A46D]/15 text-[#C5A46D]">
                  <BarChart3 className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#EAE7DE]">
                  Student Performance Prediction
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#A4B0AA]">
                  This tool studies information about your studies, habits and
                  previous academic performance to estimate your possible final
                  score (G3 on a 0–20 scale).
                </p>
              </div>

              <div
                data-stagger-item
                className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 md:col-span-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#667B9A]/20 text-[#667B9A]">
                  <LineChart className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#EAE7DE]">
                  Academic Progress Tracking
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
                  Compare first-period (G1) and second-period (G2) grades
                  alongside your estimated final trajectory.
                </p>
              </div>

              <div
                data-stagger-item
                className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 md:col-span-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#8BA99A]/20 text-[#8BA99A]">
                  <BookOpen className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#EAE7DE]">
                  Personalized Learning Insights
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
                  Receive transparent, rule-based study actions tailored to your
                  estimated grade band, study hours, and attendance record.
                </p>
              </div>

              <div
                data-stagger-item
                className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 md:col-span-7"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B87561]/20 text-[#B87561]">
                  <History className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-[#EAE7DE]">
                  Prediction History
                </h3>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#A4B0AA]">
                  Every prediction is saved to your account so you can review
                  past estimates and track improvement over the term.
                </p>
              </div>
            </AnimeStaggerGroup>

            {/* Vengeance UI HighlightGrid */}
            <div className="mt-8 rounded-xl border border-[#EAE7DE]/10 bg-[#202C28]/60 p-4">
              <p className="mb-3 px-2 text-xs font-medium uppercase tracking-wider text-[#A4B0AA]">
                What EduMind AI Evaluates
              </p>
              <HighlightGrid rows={HIGHLIGHT_ROWS} highlightFirst={false} />
            </div>
          </div>
        </section>

        {/* Section 5: How It Works (Connected 3-Step Timeline) */}
        <section
          id="how-it-works"
          className="border-b border-[#EAE7DE]/10 bg-[#202C28]"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8BA99A]">
                How It Works
              </p>
              <h2 className="mt-2 font-[family-name:var(--font-serif)] text-3xl tracking-tight text-[#EAE7DE] sm:text-4xl">
                Three steps from academic data to clear action
              </h2>
            </div>

            <div className="relative mt-12">
              <div
                aria-hidden="true"
                className="absolute left-0 right-0 top-4 hidden h-px bg-[#EAE7DE]/15 md:block"
              />
              <ol className="grid gap-8 md:grid-cols-3">
                {WORKFLOW_STEPS.map((item) => (
                  <li key={item.step} className="relative">
                    <span className="relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A46D]/50 bg-[#111A18] text-xs font-semibold text-[#C5A46D]">
                      {item.step}
                    </span>
                    <h3 className="mt-4 text-base font-semibold text-[#EAE7DE]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
                      {item.description}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Model Transparency Disclosure */}
        <section
          id="model-transparency"
          className="mx-auto max-w-6xl px-4 py-14 sm:px-6"
        >
          <div className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#C5A46D]" />
              <div>
                <h2 className="text-base font-semibold text-[#EAE7DE]">
                  Model Transparency &amp; Dataset Disclosure
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
                  The initial prediction model in EduMind AI is trained on the
                  publicly available{" "}
                  <strong className="font-medium text-[#EAE7DE]">
                    UCI Student Performance dataset
                  </strong>{" "}
                  (Portuguese secondary-school mathematics student records).
                </p>
                <ul className="mt-4 grid gap-2.5 text-sm text-[#A4B0AA] sm:grid-cols-2">
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8BA99A]" />
                    <span>
                      The initial dataset contains Portuguese secondary-school
                      student records.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8BA99A]" />
                    <span>
                      This is a research/prototype model and has not been
                      calibrated for Indian students or other regional curricula.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#667B9A]" />
                    <span>
                      Predictions are statistical estimates on a 0–20 scale, not
                      guaranteed examination results.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#667B9A]" />
                    <span>
                      First-period (G1) and second-period (G2) grades are among
                      the model&apos;s 32 input features.
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Final CTA on Warm Ivory */}
        <section className="bg-[#EAE7DE] text-[#111A18]">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-[family-name:var(--font-serif)] text-3xl text-[#111A18]">
                Ready to see where your term is heading?
              </h2>
              <p className="mt-2 text-sm text-[#4A5563]">
                Create your student account and run your first grade estimate in
                minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <AnimatedActionLink href="/register">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </AnimatedActionLink>
              <Link
                href="/login"
                className="inline-flex items-center rounded-lg border border-[#111A18]/20 bg-transparent px-5 py-2.5 text-sm font-medium text-[#111A18] transition-colors hover:bg-[#111A18]/5"
              >
                Sign in
              </Link>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
