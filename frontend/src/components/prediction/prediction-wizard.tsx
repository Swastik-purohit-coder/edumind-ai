"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { StatusBanner } from "@/components/ui/status-banner";
import { PopButton } from "@/components/ui/pop-button";
import { GenerateButton } from "@/components/ui/generate-button";
import { KineticTextLoader } from "@/components/ui/kinetic-text-loader";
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
  "mt-1.5 w-full rounded-lg border border-[#EAE7DE]/18 bg-[#111A18] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20";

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
                      ? "border-[#C5A46D]/50 bg-[#C5A46D]/15 font-semibold text-[#C5A46D]"
                      : isCompleted
                        ? "border-[#EAE7DE]/18 bg-[#202C28] font-medium text-[#EAE7DE] hover:border-slate-600"
                        : "border-[#EAE7DE]/12 bg-[#202C28]/50 text-slate-500"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                      isCurrent
                        ? "bg-[#C5A46D] text-[#111A18]"
                        : isCompleted
                          ? "bg-[#8BA99A]/20 text-[#8BA99A]"
                          : "bg-slate-800 text-slate-500"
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
        className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 sm:p-8"
        noValidate
      >
        <div className="border-b border-[#EAE7DE]/12 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
            Step {stepIndex + 1} of {STEPS.length}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-white">
            {currentStep.title}
          </h2>
          <p className="mt-1 text-sm text-[#A4B0AA]">{currentStep.subtitle}</p>
        </div>

        <div className="mt-6">
          {/* Step 1: Basic Information */}
          {stepIndex === 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="school" className="block text-sm font-medium text-[#EAE7DE]">
                  School
                </label>
                <select id="school" {...register("school")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select school</option>
                  <option value="GP">Gabriel Pereira (GP)</option>
                  <option value="MS">Mousinho da Silveira (MS)</option>
                </select>
                {errors.school ? <p className="mt-1 text-xs text-red-400">{errors.school.message}</p> : null}
              </div>

              <div>
                <label htmlFor="sex" className="block text-sm font-medium text-[#EAE7DE]">
                  Gender
                </label>
                <select id="sex" {...register("sex")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select gender</option>
                  <option value="F">Female (F)</option>
                  <option value="M">Male (M)</option>
                </select>
                {errors.sex ? <p className="mt-1 text-xs text-red-400">{errors.sex.message}</p> : null}
              </div>

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-[#EAE7DE]">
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
                {errors.age ? <p className="mt-1 text-xs text-red-400">{errors.age.message}</p> : null}
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-[#EAE7DE]">
                  Home Address Type
                </label>
                <select id="address" {...register("address")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select address type</option>
                  <option value="U">Urban (U)</option>
                  <option value="R">Rural (R)</option>
                </select>
                {errors.address ? <p className="mt-1 text-xs text-red-400">{errors.address.message}</p> : null}
              </div>

              <div>
                <label htmlFor="famsize" className="block text-sm font-medium text-[#EAE7DE]">
                  Family Size
                </label>
                <select id="famsize" {...register("famsize")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select family size</option>
                  <option value="LE3">3 or fewer (LE3)</option>
                  <option value="GT3">Greater than 3 (GT3)</option>
                </select>
                {errors.famsize ? <p className="mt-1 text-xs text-red-400">{errors.famsize.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Pstatus" className="block text-sm font-medium text-[#EAE7DE]">
                  Parent Cohabitation Status
                </label>
                <select id="Pstatus" {...register("Pstatus")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select status</option>
                  <option value="T">Living together (T)</option>
                  <option value="A">Living apart (A)</option>
                </select>
                {errors.Pstatus ? <p className="mt-1 text-xs text-red-400">{errors.Pstatus.message}</p> : null}
              </div>
            </div>
          ) : null}

          {/* Step 2: Family Background */}
          {stepIndex === 1 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="Medu" className="block text-sm font-medium text-[#EAE7DE]">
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
                {errors.Medu ? <p className="mt-1 text-xs text-red-400">{errors.Medu.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Fedu" className="block text-sm font-medium text-[#EAE7DE]">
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
                {errors.Fedu ? <p className="mt-1 text-xs text-red-400">{errors.Fedu.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Mjob" className="block text-sm font-medium text-[#EAE7DE]">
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
                {errors.Mjob ? <p className="mt-1 text-xs text-red-400">{errors.Mjob.message}</p> : null}
              </div>

              <div>
                <label htmlFor="Fjob" className="block text-sm font-medium text-[#EAE7DE]">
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
                {errors.Fjob ? <p className="mt-1 text-xs text-red-400">{errors.Fjob.message}</p> : null}
              </div>

              <div>
                <label htmlFor="guardian" className="block text-sm font-medium text-[#EAE7DE]">
                  Primary Guardian
                </label>
                <select id="guardian" {...register("guardian")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select guardian</option>
                  <option value="mother">Mother</option>
                  <option value="father">Father</option>
                  <option value="other">Other</option>
                </select>
                {errors.guardian ? <p className="mt-1 text-xs text-red-400">{errors.guardian.message}</p> : null}
              </div>
            </div>
          ) : null}

          {/* Step 3: Academic Information */}
          {stepIndex === 2 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="reason" className="block text-sm font-medium text-[#EAE7DE]">
                  Reason for Choosing School
                </label>
                <select id="reason" {...register("reason")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select reason</option>
                  <option value="home">Close to home</option>
                  <option value="reputation">School reputation</option>
                  <option value="course">Course preference</option>
                  <option value="other">Other</option>
                </select>
                {errors.reason ? <p className="mt-1 text-xs text-red-400">{errors.reason.message}</p> : null}
              </div>

              <div>
                <label htmlFor="traveltime" className="block text-sm font-medium text-[#EAE7DE]">
                  Home-to-School Travel Time
                </label>
                <select id="traveltime" {...register("traveltime")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select travel time</option>
                  <option value="1">1 — Under 15 minutes</option>
                  <option value="2">2 — 15 to 30 minutes</option>
                  <option value="3">3 — 30 minutes to 1 hour</option>
                  <option value="4">4 — Over 1 hour</option>
                </select>
                {errors.traveltime ? <p className="mt-1 text-xs text-red-400">{errors.traveltime.message}</p> : null}
              </div>

              <div>
                <label htmlFor="studytime" className="block text-sm font-medium text-[#EAE7DE]">
                  Weekly Study Time
                </label>
                <select id="studytime" {...register("studytime")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select study time</option>
                  <option value="1">1 — Less than 2 hours</option>
                  <option value="2">2 — 2 to 5 hours</option>
                  <option value="3">3 — 5 to 10 hours</option>
                  <option value="4">4 — More than 10 hours</option>
                </select>
                {errors.studytime ? <p className="mt-1 text-xs text-red-400">{errors.studytime.message}</p> : null}
              </div>

              <div>
                <label htmlFor="failures" className="block text-sm font-medium text-[#EAE7DE]">
                  Past Class Failures (0–3)
                </label>
                <select id="failures" {...register("failures")} defaultValue="" className={inputClass}>
                  <option value="" disabled>Select count</option>
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                </select>
                {errors.failures ? <p className="mt-1 text-xs text-red-400">{errors.failures.message}</p> : null}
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
                  <label htmlFor={field} className="block text-sm font-medium text-[#EAE7DE]">
                    {label}
                  </label>
                  <select id={field} {...register(field)} defaultValue="" className={inputClass}>
                    <option value="" disabled>Select yes / no</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  {errors[field] ? (
                    <p className="mt-1 text-xs text-red-400">{errors[field]?.message}</p>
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
                  <label htmlFor={field} className="block text-sm font-medium text-[#EAE7DE]">
                    {label}
                  </label>
                  <select id={field} {...register(field)} defaultValue="" className={inputClass}>
                    <option value="" disabled>Select yes / no</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                  </select>
                  {errors[field] ? (
                    <p className="mt-1 text-xs text-red-400">{errors[field]?.message}</p>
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
                  <label htmlFor={field} className="block text-sm font-medium text-[#EAE7DE]">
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
                    <p className="mt-1 text-xs text-red-400">{errors[field]?.message}</p>
                  ) : null}
                </div>
              ))}

              <div>
                <label htmlFor="absences" className="block text-sm font-medium text-[#EAE7DE]">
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
                  <p className="mt-1 text-xs text-red-400">{errors.absences.message}</p>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Step 5: Academic Grades */}
          {stepIndex === 4 ? (
            <div className="space-y-4">
              <p className="text-sm text-[#A4B0AA]">
                Enter your actual grades on the 0–20 UCI scale. Do not estimate or
                fabricate prior grades.
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="G1" className="block text-sm font-medium text-[#EAE7DE]">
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
                  {errors.G1 ? <p className="mt-1 text-xs text-red-400">{errors.G1.message}</p> : null}
                </div>

                <div>
                  <label htmlFor="G2" className="block text-sm font-medium text-[#EAE7DE]">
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
                  {errors.G2 ? <p className="mt-1 text-xs text-red-400">{errors.G2.message}</p> : null}
                </div>
              </div>
            </div>
          ) : null}

          {/* Step 6: Review & Submit */}
          {stepIndex === 5 ? (
            <div className="space-y-5">
              <p className="text-sm text-[#A4B0AA]">
                Review your 32 inputs below. Submitting sends your details to
                our Student Performance Predictor and saves the estimate to your
                history.
              </p>
              <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#EAE7DE]/12 bg-[#111A18] p-4 text-xs sm:grid-cols-4">
                {Object.entries(valuesSnapshot).map(([key, value]) => (
                  <div key={key} className="rounded border border-[#EAE7DE]/12 bg-[#202C28] px-2.5 py-2">
                    <span className="block font-medium text-[#A4B0AA]">{key}</span>
                    <span className="mt-0.5 block font-semibold text-white">
                      {String(value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {isSubmitting ? (
          <div className="mt-6 flex items-center justify-center rounded-lg border border-[#C5A46D]/30 bg-[#111A18] px-4 py-4">
            <KineticTextLoader size="sm" text="Preparing your prediction" />
          </div>
        ) : null}

        {/* Navigation Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE7DE]/12 pt-5">
          <PopButton
            type="button"
            variant="secondary"
            onClick={handleBack}
            disabled={stepIndex === 0 || isSubmitting}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </PopButton>

          {stepIndex < STEPS.length - 1 ? (
            <PopButton
              type="button"
              variant="primary"
              onClick={() => void handleNext()}
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </PopButton>
          ) : (
            <GenerateButton
              type="submit"
              disabled={isSubmitting}
              isGenerating={isSubmitting}
              label="Submit & Predict G3"
              generatingLabel="Predicting..."
            />
          )}
        </div>
      </form>
    </div>
  );
}
