import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  History,
  Info,
  LineChart,
  ShieldCheck,
} from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { PublicFooter } from "@/components/layout/public-footer";

const FEATURES = [
  {
    title: "Student Performance Prediction",
    description:
      "This tool studies information about your studies, habits and previous academic performance to estimate your possible final score (G3 on a 0–20 scale).",
    icon: BarChart3,
  },
  {
    title: "Academic Progress Tracking",
    description:
      "Compare first-period (G1) and second-period (G2) grades alongside your estimated final trajectory in one structured workspace.",
    icon: LineChart,
  },
  {
    title: "Personalized Learning Recommendations",
    description:
      "Receive transparent, rule-based study actions tailored to your estimated grade band, study hours, and attendance record.",
    icon: BookOpen,
  },
  {
    title: "Prediction History",
    description:
      "Every prediction is persisted to PostgreSQL so you can review past runs, timestamps, and model versions over the term.",
    icon: History,
  },
  {
    title: "Data-Driven Academic Insights",
    description:
      "Inspect the exact 32 UCI Student Performance indicators used by the model without opaque black-box claims.",
    icon: ShieldCheck,
  },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Create your student account",
    description:
      "Register with your email and role to access your personal academic workspace.",
  },
  {
    step: "02",
    title: "Enter academic information",
    description:
      "Complete the guided 5-section form covering background, study habits, attendance, and G1/G2 grades.",
  },
  {
    step: "03",
    title: "Receive a performance prediction",
    description:
      "The system validates all 32 inputs and generates an estimate using our Student Performance Predictor.",
  },
  {
    step: "04",
    title: "Understand your academic indicators",
    description:
      "Review how your estimated G3 compares with your G1 and G2 progression.",
  },
  {
    step: "05",
    title: "Follow personalized study guidance",
    description:
      "Apply clear, rule-based revision and attendance recommendations before final assessments.",
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9F6]">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E3E7E1] bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#16856B]">
                INTELLIGENT ACADEMIC INSIGHTS
              </p>
              <h1 className="mt-4 font-[family-name:var(--font-serif)] text-4xl leading-[1.12] tracking-tight text-[#172B3A] sm:text-5xl">
                Understand performance. Improve what comes next.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#516270] sm:text-lg">
                EduMind AI helps students understand their academic progress
                through machine learning-powered performance predictions and
                personalized learning guidance.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 rounded-md bg-[#16856B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#116B56]"
                >
                  Explore your potential
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center rounded-md border border-[#E3E7E1] bg-white px-5 py-2.5 text-sm font-medium text-[#172B3A] transition-colors hover:bg-[#F1F4EF]"
                >
                  How it works
                </a>
              </div>
            </div>

            {/* Restrained Workspace Interface Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-[#E3E7E1] bg-[#F8F9F6] p-5">
                <div className="flex items-center justify-between border-b border-[#E3E7E1] pb-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#516270]">
                      Estimation Contract
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#172B3A]">
                      UCI Grade Scale (G3: 0–20)
                    </p>
                  </div>
                  <span className="rounded-full border border-[#CDE4DC] bg-[#E6F2EE] px-2.5 py-0.5 text-xs font-medium text-[#16856B]">
                    Performance Predictor
                  </span>
                </div>

                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between rounded-lg border border-[#E3E7E1] bg-white px-3.5 py-2.5">
                    <dt className="text-[#516270]">Input Schema</dt>
                    <dd className="font-medium text-[#172B3A]">
                      32 validated features
                    </dd>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-[#E3E7E1] bg-white px-3.5 py-2.5">
                    <dt className="text-[#516270]">Prediction Scenario</dt>
                    <dd className="font-medium text-[#172B3A]">
                      After G1 &amp; G2 periods
                    </dd>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-[#E3E7E1] bg-white px-3.5 py-2.5">
                    <dt className="text-[#516270]">Prediction Target</dt>
                    <dd className="font-medium text-[#172B3A]">
                      Estimated Final Grade (G3)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-[#E3E7E1] bg-white px-3.5 py-2.5">
                    <dt className="text-[#516270]">Guidance Layer</dt>
                    <dd className="font-medium text-[#172B3A]">
                      Rule-based study actions
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16856B]">
              Platform Capabilities
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#172B3A] sm:text-3xl">
              Built for clarity over noise
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#516270] sm:text-base">
              Every screen connects directly to the EduMind AI backend and
              persisted student records—no synthetic metrics or hidden assumptions.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-[#E3E7E1] bg-white p-6"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#CDE4DC] bg-[#E6F2EE] text-[#16856B]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#172B3A]">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#516270]">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="border-y border-[#E3E7E1] bg-white"
        >
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16856B]">
                Workflow
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#172B3A] sm:text-3xl">
                How EduMind AI works
              </h2>
            </div>

            <ol className="mt-10 divide-y divide-[#E3E7E1] border-y border-[#E3E7E1]">
              {WORKFLOW_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="grid gap-3 py-5 sm:grid-cols-12 sm:items-baseline"
                >
                  <span className="text-xs font-semibold tracking-wider text-[#16856B] sm:col-span-2">
                    STEP {item.step}
                  </span>
                  <h3 className="text-base font-semibold text-[#172B3A] sm:col-span-4">
                    {item.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#516270] sm:col-span-6">
                    {item.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Model Transparency Disclosure */}
        <section
          id="model-transparency"
          className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20"
        >
          <div className="rounded-xl border border-[#E3E7E1] bg-white p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#16856B]" />
              <div>
                <h2 className="text-lg font-semibold text-[#172B3A]">
                  Model Transparency &amp; Dataset Disclosure
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#516270]">
                  The initial prediction model in EduMind AI is trained on the
                  publicly available{" "}
                  <strong className="font-medium text-[#172B3A]">
                    UCI Student Performance dataset
                  </strong>{" "}
                  (Portuguese secondary-school mathematics student records).
                </p>
                <ul className="mt-4 grid gap-2.5 text-sm text-[#516270] sm:grid-cols-2">
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16856B]" />
                    <span>
                      The initial dataset contains Portuguese secondary-school
                      student records.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16856B]" />
                    <span>
                      This is a research/prototype model and has not been
                      calibrated for Indian students or other regional curricula.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16856B]" />
                    <span>
                      Predictions are statistical estimates on a 0–20 scale, not
                      guaranteed examination results.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16856B]" />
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
      </main>

      <PublicFooter />
    </div>
  );
}
