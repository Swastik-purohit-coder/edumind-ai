"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { StatusBanner } from "@/components/ui/status-banner";
import { ApiError } from "@/lib/api/client";
import { submitPrediction } from "@/lib/api/predictions";
import {
  studentFeaturesSchema,
  type StudentFeaturesFormValues,
} from "@/lib/validations/prediction";

const STEPS: {
  id: string;
  title: string;
  subtitle: string;
  fields: (keyof StudentFeaturesFormValues)[];
}[] = [
  {
    id: "basic",
    title: "Basic Information",
    subtitle: "School, demographics, and household structure.",
    fields: ["school", "sex", "age", "address", "famsize", "Pstatus"],
  },
  {
    id: "family",
    title: "Family Background",
    subtitle: "Parents' education, occupation, and primary guardian.",
    fields: ["Medu", "Fedu", "Mjob", "Fjob", "guardian"],
  },
  {
    id: "academic",
    title: "Academic Information",
    subtitle: "Study routine, past failures, and educational support.",
    fields: [
      "reason",
      "traveltime",
      "studytime",
      "failures",
      "schoolsup",
      "famsup",
      "paid",
      "higher",
    ],
  },
  {
    id: "lifestyle",
    title: "Lifestyle & Attendance",
    subtitle: "Activities, home internet, well-being, and school absences.",
    fields: [
      "activities",
      "nursery",
      "internet",
      "romantic",
      "famrel",
      "freetime",
      "goout",
      "Dalc",
      "Walc",
      "health",
      "absences",
    ],
  },
  {
    id: "grades",
    title: "Academic Grades",
    subtitle: "Actual first-period (G1) and second-period (G2) grades.",
    fields: ["G1", "G2"],
  },
  {
    id: "review",
    title: "Review & Submit",
    subtitle: "Verify all 32 details before generating your estimate with the Student Performance Predictor.",
    fields: [],
  },
];

const inputClass =
  "mt-1.5 w-full rounded-md border border-[#E3E7E1] bg-white px-3 py-2 text-sm text-[#172B3A] focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20";

export function PredictionWizard() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    register,
    trigger,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<StudentFeaturesFormValues>({
    resolver: zodResolver(studentFeaturesSchema),
    mode: "onTouched",
  });

  const currentStep = STEPS[stepIndex];

  const handleNext = async () => {
    setSubmitError(null);
    const isStepValid = await trigger(currentStep.fields);
    if (isStepValid) {
      setStepIndex((prev) => Math.min(prev + 1, STEPS.length - 1));
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  const onSubmit = async (values: StudentFeaturesFormValues) => {
    setSubmitError(null);
    try {
      const record = await submitPrediction(values);
      router.push(`/dashboard/predict/result?id=${encodeURIComponent(record.id)}`);
    } catch (err) {
      if (err instanceof ApiError && err.isUnauthorized) {
        router.push("/login");
        return;
      }
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Prediction request failed. Please verify your inputs and try again."
      );
    }
  };

  const valuesSnapshot = getValues();

  return (
    <div className="space-y-6">
      {/* Step Progress Indicator */}
      <nav aria-label="Prediction form steps" className="overflow-x-auto pb-2">
        <ol className="flex min-w-[640px] items-center gap-2">
          {STEPS.map((step, idx) => {
            const isCompleted = idx < stepIndex;
            const isCurrent = idx === stepIndex;
            return (
              <li key={step.id} className="flex flex-1 items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (idx < stepIndex) setStepIndex(idx);
                  }}
                  disabled={idx > stepIndex}
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                    isCurrent
                      ? "border-[#16856B] bg-[#E6F2EE] font-semibold text-[#16856B]"
                      : isCompleted
                        ? "border-[#CDE4DC] bg-white font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
                        : "border-[#E3E7E1] bg-white/60 text-[#516270]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                      isCurrent
                        ? "bg-[#16856B] text-white"
                        : isCompleted
                          ? "bg-[#16856B]/15 text-[#16856B]"
                          : "bg-[#F1F4EF] text-[#516270]"
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3" /> : idx + 1}
                  </span>
                  <span className="truncate">{step.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {submitError ? (
        <StatusBanner
          tone="error"
          title="Prediction could not be completed"
          message={submitError}
        />
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="rounded-xl border border-[#E3E7E1] bg-white p-6 sm:p-8"
        noValidate
      >
        <div className="border-b border-[#E3E7E1] pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Step {stepIndex + 1} of {STEPS.length}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#172B3A]">
            {currentStep.title}
          </h2>
          <p className="mt-1 text-sm text-[#516270]">{currentStep.subtitle}</p>
        </div>

        <div className="mt-6">
          {/* Step 1: Basic Information */}
          {stepIndex === 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="school" className="block text-sm font-medium text-[#172B3A]">
                  School
                </label>
                <select id="school" {...register("school")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select school</option>
                  <option value="GP">Gabriel Pereira (GP)</option>
                  <option value="MS">Mousinho da Silveira (MS)</option>
                </select>
                {errors.school ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.school.message}</p> : null}
              </div>

              <div>
                <label htmlFor="sex" className="block text-sm font-medium text-[#172B3A]">
                  Gender
                </label>
                <select id="sex" {...register("sex")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select gender</option>
                  <option value="F">Female (F)</option>
                  <option value="M">Male (M)</option>
                </select>
                {errors.sex ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.sex.message}</p> : null}
              </div>

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-[#172B3A]">
                  Age (15–22)
                </label>
                <input
                  id="age"
                  type="number"
                  min={15}
                  max={22}
                  {...register("age")}
                  className={inputClass}
                  placeholder="e.g. 17"
                />
                {errors.age ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.age.message}</p> : null}
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-[#172B3A]">
                  Home Address Type
                </label>
                <select id="address" {...register("address")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select address type</option>
                  <option value="U">Urban (U)</option>
                  <option value="R">Rural (R)</option>
                </select>
                {errors.address ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.address.message}</p> : null}
              </div>

              <div>
                <label htmlFor="famsize" className="block text-sm font-medium text-[#172B3A]">
                  Family Size
                </label>
                <select id="famsize" {...register("famsize")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select family size</option>
                  <option value="LE3">3 or fewer (LE3)</option>
                  <option value="GT3">Greater than 3 (GT3)</option>
                </select>
                {errors.famsize ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.famsize.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Pstatus" className="block text-sm font-medium text-[#172B3A]">
                  Parent Cohabitation Status
                </label>
                <select id="Pstatus" {...register("Pstatus")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select status</option>
                  <option value="T">Living together (T)</option>
                  <option value="A">Living apart (A)</option>
                </select>
                {errors.Pstatus ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.Pstatus.message}</p> : null}
              </div>
            </div>
          ) : null}

          {/* Step 2: Family Background */}
          {stepIndex === 1 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="Medu" className="block text-sm font-medium text-[#172B3A]">
                  Mother&apos;s Education
                </label>
                <select id="Medu" {...register("Medu")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select level (0–4)</option>
                  <option value="0">0 — None</option>
                  <option value="1">1 — Primary (4th grade)</option>
                  <option value="2">2 — 5th to 9th grade</option>
                  <option value="3">3 — Secondary education</option>
                  <option value="4">4 — Higher education</option>
                </select>
                {errors.Medu ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.Medu.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Fedu" className="block text-sm font-medium text-[#172B3A]">
                  Father&apos;s Education
                </label>
                <select id="Fedu" {...register("Fedu")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select level (0–4)</option>
                  <option value="0">0 — None</option>
                  <option value="1">1 — Primary (4th grade)</option>
                  <option value="2">2 — 5th to 9th grade</option>
                  <option value="3">3 — Secondary education</option>
                  <option value="4">4 — Higher education</option>
                </select>
                {errors.Fedu ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.Fedu.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Mjob" className="block text-sm font-medium text-[#172B3A]">
                  Mother&apos;s Occupation
                </label>
                <select id="Mjob" {...register("Mjob")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select occupation</option>
                  <option value="teacher">Teacher</option>
                  <option value="health">Health care</option>
                  <option value="services">Civil / public services</option>
                  <option value="at_home">At home</option>
                  <option value="other">Other</option>
                </select>
                {errors.Mjob ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.Mjob.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Fjob" className="block text-sm font-medium text-[#172B3A]">
                  Father&apos;s Occupation
                </label>
                <select id="Fjob" {...register("Fjob")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select occupation</option>
                  <option value="teacher">Teacher</option>
                  <option value="health">Health care</option>
                  <option value="services">Civil / public services</option>
                  <option value="at_home">At home</option>
                  <option value="other">Other</option>
                </select>
                {errors.Fjob ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.Fjob.message}</p> : null}
              </div>

              <div>
                <label htmlFor="guardian" className="block text-sm font-medium text-[#172B3A]">
                  Primary Guardian
                </label>
                <select id="guardian" {...register("guardian")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select guardian</option>
                  <option value="mother">Mother</option>
                  <option value="father">Father</option>
                  <option value="other">Other</option>
                </select>
                {errors.guardian ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.guardian.message}</p> : null}
              </div>
            </div>
          ) : null}

          {/* Step 3: Academic Information */}
          {stepIndex === 2 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-[#172B3A]">
                  Reason for Choosing School
                </label>
                <select id="reason" {...register("reason")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select reason</option>
                  <option value="home">Close to home</option>
                  <option value="reputation">School reputation</option>
                  <option value="course">Course preference</option>
                  <option value="other">Other</option>
                </select>
                {errors.reason ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.reason.message}</p> : null}
              </div>

              <div>
                <label htmlFor="traveltime" className="block text-sm font-medium text-[#172B3A]">
                  Home-to-School Travel Time
                </label>
                <select id="traveltime" {...register("traveltime")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select travel time</option>
                  <option value="1">1 — Under 15 minutes</option>
                  <option value="2">2 — 15 to 30 minutes</option>
                  <option value="3">3 — 30 minutes to 1 hour</option>
                  <option value="4">4 — Over 1 hour</option>
                </select>
                {errors.traveltime ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.traveltime.message}</p> : null}
              </div>

              <div>
                <label htmlFor="studytime" className="block text-sm font-medium text-[#172B3A]">
                  Weekly Study Time
                </label>
                <select id="studytime" {...register("studytime")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select study time</option>
                  <option value="1">1 — Less than 2 hours</option>
                  <option value="2">2 — 2 to 5 hours</option>
                  <option value="3">3 — 5 to 10 hours</option>
                  <option value="4">4 — More than 10 hours</option>
                </select>
                {errors.studytime ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.studytime.message}</p> : null}
              </div>

              <div>
                <label htmlFor="failures" className="block text-sm font-medium text-[#172B3A]">
                  Past Class Failures (0–3)
                </label>
                <select id="failures" {...register("failures")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select count</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
                {errors.failures ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.failures.message}</p> : null}
              </div>

              {(
                [
                  ["schoolsup", "Extra School Educational Support"],
                  ["famsup", "Family Educational Support"],
                  ["paid", "Extra Paid Subject Classes"],
                  ["higher", "Plans to Pursue Higher Education"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label htmlFor={field} className="block text-sm font-medium text-[#172B3A]">
                    {label}
                  </label>
                  <select id={field} {...register(field)} defaultValue="" className={inputClass}>
                    <option value="" disabled>Select yes / no</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  {errors[field] ? (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors[field]?.message}</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {/* Step 4: Lifestyle and Activities */}
          {stepIndex === 3 ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {(
                [
                  ["activities", "Extra-curricular Activities"],
                  ["nursery", "Attended Nursery School"],
                  ["internet", "Internet Access at Home"],
                  ["romantic", "In a Romantic Relationship"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label htmlFor={field} className="block text-sm font-medium text-[#172B3A]">
                    {label}
                  </label>
                  <select id={field} {...register(field)} defaultValue="" className={inputClass}>
                    <option value="" disabled>Select yes / no</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  {errors[field] ? (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors[field]?.message}</p>
                  ) : null}
                </div>
              ))}

              {(
                [
                  ["famrel", "Family Relationship Quality (1–5)"],
                  ["freetime", "Free Time After School (1–5)"],
                  ["goout", "Going Out With Friends (1–5)"],
                  ["Dalc", "Workday Alcohol Consumption (1–5)"],
                  ["Walc", "Weekend Alcohol Consumption (1–5)"],
                  ["health", "Current Health Status (1–5)"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label htmlFor={field} className="block text-sm font-medium text-[#172B3A]">
                    {label}
                  </label>
                  <select id={field} {...register(field)} defaultValue="" className={inputClass}>
                    <option value="" disabled>Select 1 (very low) – 5 (very high)</option>
                    <option value="1">1 — Very low / poor</option>
                    <option value="2">2 — Low</option>
                    <option value="3">3 — Moderate</option>
                    <option value="4">4 — High</option>
                    <option value="5">5 — Very high / excellent</option>
                  </select>
                  {errors[field] ? (
                    <p className="mt-1 text-xs text-[#B91C1C]">{errors[field]?.message}</p>
                  ) : null}
                </div>
              ))}

              <div>
                <label htmlFor="absences" className="block text-sm font-medium text-[#172B3A]">
                  Number of School Absences
                </label>
                <input
                  id="absences"
                  type="number"
                  min={0}
                  {...register("absences")}
                  className={inputClass}
                  placeholder="e.g. 4"
                />
                {errors.absences ? (
                  <p className="mt-1 text-xs text-[#B91C1C]">{errors.absences.message}</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Step 5: Academic Grades */}
          {stepIndex === 4 ? (
            <div className="space-y-4">
              <p className="text-sm text-[#516270]">
                Enter your actual grades on the 0–20 UCI scale. Do not estimate or
                fabricate prior grades.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="G1" className="block text-sm font-medium text-[#172B3A]">
                    First Period Grade (G1, 0–20)
                  </label>
                  <input
                    id="G1"
                    type="number"
                    min={0}
                    max={20}
                    {...register("G1")}
                    className={inputClass}
                    placeholder="0 to 20"
                  />
                  {errors.G1 ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.G1.message}</p> : null}
                </div>

                <div>
                  <label htmlFor="G2" className="block text-sm font-medium text-[#172B3A]">
                    Second Period Grade (G2, 0–20)
                  </label>
                  <input
                    id="G2"
                    type="number"
                    min={0}
                    max={20}
                    {...register("G2")}
                    className={inputClass}
                    placeholder="0 to 20"
                  />
                  {errors.G2 ? <p className="mt-1 text-xs text-[#B91C1C]">{errors.G2.message}</p> : null}
                </div>
              </div>
            </div>
          ) : null}

          {/* Step 6: Review & Submit */}
          {stepIndex === 5 ? (
            <div className="space-y-5">
              <p className="text-sm text-[#516270]">
                Review your 32 inputs below. Submitting sends your details to
                our Student Performance Predictor and saves the estimate to your
                history.
              </p>
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E3E7E1] bg-[#F8F9F6] p-4 text-xs sm:grid-cols-4">
                {Object.entries(valuesSnapshot).map(([key, value]) => (
                  <div key={key} className="rounded bg-white px-2.5 py-2 border border-[#E3E7E1]">
                    <span className="block font-medium text-[#516270]">{key}</span>
                    <span className="mt-0.5 block font-semibold text-[#172B3A]">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {/* Navigation Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-[#E3E7E1] pt-5">
          <button
            type="button"
            onClick={handleBack}
            disabled={stepIndex === 0 || isSubmitting}
            className="inline-flex items-center gap-2 rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A] transition-colors hover:bg-[#F1F4EF] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {stepIndex < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => void handleNext()}
              className="inline-flex items-center gap-2 rounded-md bg-[#16856B] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#116B56]"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-md bg-[#16856B] px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#116B56] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running prediction...
                </>
              ) : (
                "Submit & Predict G3"
              )}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
