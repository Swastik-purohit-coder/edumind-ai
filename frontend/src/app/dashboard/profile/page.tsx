"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";
import { ApiError } from "@/lib/api/client";
import {
  fetchMyStudentProfile,
  updateMyStudentProfile,
} from "@/lib/api/students";
import {
  studentProfileUpdateSchema,
  type StudentProfileUpdateValues,
} from "@/lib/validations/student";
import type { StudentProfileResponse } from "@/types/api";

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentProfileUpdateValues>({
    resolver: zodResolver(studentProfileUpdateSchema),
  });

  const [reloadKey, setReloadKey] = useState(0);

  const loadProfile = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    fetchMyStudentProfile()
      .then((data) => {
        if (!active) return;
        setProfile(data);
        reset({
          student_code: data.student_code ?? "",
          school: data.school ?? null,
          grade_level: data.grade_level ?? "",
          academic_notes: data.academic_notes ?? "",
        });
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setProfile(null);
        } else {
          setLoadError(
            err instanceof Error
              ? err.message
              : "Unable to load student profile."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reset, reloadKey]);

  const onSubmit = async (values: StudentProfileUpdateValues) => {
    setSaveError(null);
    setSaveMessage(null);
    try {
      const updated = await updateMyStudentProfile({
        student_code: values.student_code?.trim() || null,
        school: values.school || null,
        grade_level: values.grade_level?.trim() || null,
        academic_notes: values.academic_notes?.trim() || null,
      });
      setProfile(updated);
      setSaveMessage("Student profile updated successfully.");
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "Unable to update student profile."
      );
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="border-b border-[#E3E7E1] pb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16856B]">
            Account &amp; Academic Profile
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#516270]">
            Account details from /api/v1/auth/me and academic profile fields
            persisted via /api/v1/students/me.
          </p>
        </div>

        {/* Read-Only Account Information */}
        <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
          <h2 className="text-base font-semibold text-[#172B3A]">
            Account Identity
          </h2>
          <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-[#516270]">Full name</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.full_name}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#516270]">Email</dt>
              <dd className="mt-0.5 font-medium text-[#172B3A]">
                {user?.email}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#516270]">Role</dt>
              <dd className="mt-0.5 font-medium capitalize text-[#172B3A]">
                {user?.role}
              </dd>
            </div>
          </dl>
        </section>

        {/* Editable Student Profile */}
        {isLoading ? (
          <div className="h-56 animate-pulse rounded-xl border border-[#E3E7E1] bg-white" />
        ) : loadError ? (
          <StatusBanner
            tone="error"
            title="Could not load student profile"
            message={loadError}
            action={
              <button
                type="button"
                onClick={() => void loadProfile()}
                className="rounded-md border border-[#E3E7E1] bg-white px-3 py-1.5 text-xs font-medium text-[#172B3A]"
              >
                Retry
              </button>
            }
          />
        ) : (
          <section className="rounded-xl border border-[#E3E7E1] bg-white p-6">
            <h2 className="text-base font-semibold text-[#172B3A]">
              Student Academic Metadata
            </h2>
            <p className="mt-1 text-xs text-[#516270]">
              {profile
                ? `Last updated ${new Date(profile.updated_at).toLocaleString()}`
                : "No student profile record exists yet; saving will create one."}
            </p>

            {saveMessage ? (
              <div className="mt-4">
                <StatusBanner tone="success" message={saveMessage} />
              </div>
            ) : null}
            {saveError ? (
              <div className="mt-4">
                <StatusBanner tone="error" message={saveError} />
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-5 grid gap-5 sm:grid-cols-2"
              noValidate
            >
              <div>
                <label
                  htmlFor="student_code"
                  className="block text-sm font-medium text-[#172B3A]"
                >
                  Student Code
                </label>
                <input
                  id="student_code"
                  type="text"
                  {...register("student_code")}
                  className="mt-1.5 w-full rounded-md border border-[#E3E7E1] bg-white px-3.5 py-2 text-sm text-[#172B3A] focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
                  placeholder="Optional identifier"
                />
                {errors.student_code ? (
                  <p className="mt-1 text-xs text-[#B91C1C]">
                    {errors.student_code.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="school"
                  className="block text-sm font-medium text-[#172B3A]"
                >
                  School
                </label>
                <select
                  id="school"
                  {...register("school")}
                  className="mt-1.5 w-full rounded-md border border-[#E3E7E1] bg-white px-3.5 py-2 text-sm text-[#172B3A] focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
                >
                  <option value="">Not specified</option>
                  <option value="GP">Gabriel Pereira (GP)</option>
                  <option value="MS">Mousinho da Silveira (MS)</option>
                </select>
                {errors.school ? (
                  <p className="mt-1 text-xs text-[#B91C1C]">
                    {errors.school.message}
                  </p>
                ) : null}
              </div>

              <div>
                <label
                  htmlFor="grade_level"
                  className="block text-sm font-medium text-[#172B3A]"
                >
                  Grade Level
                </label>
                <input
                  id="grade_level"
                  type="text"
                  {...register("grade_level")}
                  className="mt-1.5 w-full rounded-md border border-[#E3E7E1] bg-white px-3.5 py-2 text-sm text-[#172B3A] focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
                  placeholder="e.g. Grade 11"
                />
                {errors.grade_level ? (
                  <p className="mt-1 text-xs text-[#B91C1C]">
                    {errors.grade_level.message}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="academic_notes"
                  className="block text-sm font-medium text-[#172B3A]"
                >
                  Academic Notes
                </label>
                <textarea
                  id="academic_notes"
                  rows={4}
                  {...register("academic_notes")}
                  className="mt-1.5 w-full rounded-md border border-[#E3E7E1] bg-white px-3.5 py-2 text-sm text-[#172B3A] focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
                  placeholder="Study goals, focus subjects, or term notes..."
                />
                {errors.academic_notes ? (
                  <p className="mt-1 text-xs text-[#B91C1C]">
                    {errors.academic_notes.message}
                  </p>
                ) : null}
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-md bg-[#16856B] px-5 py-2 text-sm font-medium text-white hover:bg-[#116B56] disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    "Save profile changes"
                  )}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </DashboardShell>
  );
}
