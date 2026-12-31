"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { StatusBanner } from "@/components/ui/status-banner";
import { PopButton } from "@/components/ui/pop-button";
import { KineticTextLoader } from "@/components/ui/kinetic-text-loader";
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

function formatSchoolName(school?: string | null): string {
  if (school === "GP") return "Gabriel Pereira (GP)";
  if (school === "MS") return "Mousinho da Silveira (MS)";
  return "Not specified";
}

function formatRoleLabel(role?: string | null): string {
  if (!role) return "Student";
  return role.charAt(0).toUpperCase() + role.slice(1);
}

export default function StudentProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<StudentProfileResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<StudentProfileUpdateValues>({
    resolver: zodResolver(studentProfileUpdateSchema),
    defaultValues: {
      student_code: "",
      school: null,
      grade_level: "",
      academic_notes: "",
    },
  });

  const syncFormWithProfile = useCallback(
    (data: StudentProfileResponse | null) => {
      reset({
        student_code: data?.student_code ?? "",
        school: data?.school ?? null,
        grade_level: data?.grade_level ?? "",
        academic_notes: data?.academic_notes ?? "",
      });
    },
    [reset]
  );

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
        syncFormWithProfile(data);
        setLoadError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && err.status === 404) {
          setProfile(null);
          syncFormWithProfile(null);
        } else {
          setLoadError(
            err instanceof Error
              ? err.message
              : "We're having trouble loading your profile. Please try again shortly."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [syncFormWithProfile, reloadKey]);

  const handleEnterEdit = () => {
    setSaveError(null);
    setSaveMessage(null);
    syncFormWithProfile(profile);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setSaveError(null);
    syncFormWithProfile(profile);
    setIsEditing(false);
  };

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
      syncFormWithProfile(updated);
      setIsEditing(false);
      setSaveMessage("Your profile changes have been saved.");
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : "We couldn't save your profile changes. Please try again."
      );
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 border-b border-[#EAE7DE]/12 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#C5A46D]">
              Student Profile
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              My Profile
            </h1>
            <p className="mt-1 text-sm text-[#A4B0AA]">
              Manage your personal information and academic details in one place.
            </p>
          </div>

          {!isLoading && !loadError && !isEditing ? (
            <PopButton
              type="button"
              variant="primary"
              size="sm"
              onClick={handleEnterEdit}
              className="self-start"
            >
              <Pencil className="h-4 w-4" />
              Edit Profile
            </PopButton>
          ) : null}
        </div>

        {saveMessage ? (
          <StatusBanner tone="success" message={saveMessage} />
        ) : null}

        {/* Section A: Personal Information (Always Read-Only) */}
        <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6">
          <div className="border-b border-[#EAE7DE]/12 pb-4">
            <h2 className="text-base font-semibold text-white">
              Personal Information
            </h2>
            <p className="mt-1 text-xs text-[#A4B0AA]">
              Your personal account information.
            </p>
          </div>

          <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-xs font-medium text-[#A4B0AA]">Full name</dt>
              <dd className="mt-1 font-medium text-white">
                {user?.full_name || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#A4B0AA]">
                Email address
              </dt>
              <dd className="mt-1 font-medium text-white">
                {user?.email || "Not available"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#A4B0AA]">
                Account type
              </dt>
              <dd className="mt-1 font-medium text-white">
                {formatRoleLabel(user?.role)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-[#A4B0AA]">
                Member since
              </dt>
              <dd className="mt-1 font-medium text-white">
                {user?.created_at
                  ? new Date(user.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })
                  : "Not available"}
              </dd>
            </div>
          </dl>
        </section>

        {/* Section B: Academic Information */}
        {isLoading ? (
          <div className="flex h-48 items-center justify-center rounded-xl border border-[#EAE7DE]/12 bg-[#202C28]">
            <KineticTextLoader size="sm" text="Loading your profile" />
          </div>
        ) : loadError ? (
          <StatusBanner
            tone="error"
            title="Unable to load academic information"
            message={loadError}
            action={
              <PopButton
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => loadProfile()}
              >
                Try again
              </PopButton>
            }
          />
        ) : (
          <section className="rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6">
            <div className="flex flex-col gap-1 border-b border-[#EAE7DE]/12 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-white">
                  Academic Information
                </h2>
                <p className="mt-1 text-xs text-[#A4B0AA]">
                  Your academic information and study notes.
                </p>
              </div>
              {profile?.updated_at ? (
                <p className="text-xs text-[#A4B0AA]">
                  Last updated{" "}
                  {new Date(profile.updated_at).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              ) : null}
            </div>

            {saveError ? (
              <div className="mt-4">
                <StatusBanner tone="error" message={saveError} />
              </div>
            ) : null}

            {!isEditing ? (
              /* Read-Only View Mode */
              <dl className="mt-5 grid gap-5 text-sm sm:grid-cols-2">
                <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#111A18] px-4 py-3">
                  <dt className="text-xs font-medium text-[#A4B0AA]">
                    Student code
                  </dt>
                  <dd className="mt-1 font-medium text-white">
                    {profile?.student_code || "Not added yet"}
                  </dd>
                </div>

                <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#111A18] px-4 py-3">
                  <dt className="text-xs font-medium text-[#A4B0AA]">School</dt>
                  <dd className="mt-1 font-medium text-white">
                    {formatSchoolName(profile?.school)}
                  </dd>
                </div>

                <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#111A18] px-4 py-3">
                  <dt className="text-xs font-medium text-[#A4B0AA]">
                    Grade level
                  </dt>
                  <dd className="mt-1 font-medium text-white">
                    {profile?.grade_level || "Not added yet"}
                  </dd>
                </div>

                <div className="rounded-lg border border-[#EAE7DE]/12 bg-[#111A18] px-4 py-3 sm:col-span-2">
                  <dt className="text-xs font-medium text-[#A4B0AA]">
                    Academic notes
                  </dt>
                  <dd className="mt-1 whitespace-pre-line leading-relaxed text-white">
                    {profile?.academic_notes || "No academic notes added yet."}
                  </dd>
                </div>
              </dl>
            ) : (
              /* Edit Mode */
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="mt-5 grid gap-5 sm:grid-cols-2"
                noValidate
              >
                <div>
                  <label
                    htmlFor="student_code"
                    className="block text-sm font-medium text-white"
                  >
                    Student code
                  </label>
                  <input
                    id="student_code"
                    type="text"
                    {...register("student_code")}
                    className="mt-1.5 w-full rounded-md border border-[#EAE7DE]/12 bg-[#202C28] px-3.5 py-2 text-sm text-white focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                    placeholder="Optional student ID"
                  />
                  {errors.student_code ? (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.student_code.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="school"
                    className="block text-sm font-medium text-white"
                  >
                    School
                  </label>
                  <select
                    id="school"
                    {...register("school")}
                    className="mt-1.5 w-full rounded-md border border-[#EAE7DE]/12 bg-[#202C28] px-3.5 py-2 text-sm text-white focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                  >
                    <option value="">Not specified</option>
                    <option value="GP">Gabriel Pereira (GP)</option>
                    <option value="MS">Mousinho da Silveira (MS)</option>
                  </select>
                  {errors.school ? (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.school.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="grade_level"
                    className="block text-sm font-medium text-white"
                  >
                    Grade level
                  </label>
                  <input
                    id="grade_level"
                    type="text"
                    {...register("grade_level")}
                    className="mt-1.5 w-full rounded-md border border-[#EAE7DE]/12 bg-[#202C28] px-3.5 py-2 text-sm text-white focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                    placeholder="e.g. Grade 11"
                  />
                  {errors.grade_level ? (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.grade_level.message}
                    </p>
                  ) : null}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="academic_notes"
                    className="block text-sm font-medium text-white"
                  >
                    Academic notes
                  </label>
                  <textarea
                    id="academic_notes"
                    rows={4}
                    {...register("academic_notes")}
                    className="mt-1.5 w-full rounded-md border border-[#EAE7DE]/12 bg-[#202C28] px-3.5 py-2 text-sm text-white focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                    placeholder="Study goals, focus subjects, or term notes..."
                  />
                  {errors.academic_notes ? (
                    <p className="mt-1 text-xs text-red-400">
                      {errors.academic_notes.message}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
                  <PopButton
                    type="submit"
                    variant="sage"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Saving Changes..." : "Save Changes"}
                  </PopButton>
                  <PopButton
                    type="button"
                    variant="secondary"
                    onClick={handleCancelEdit}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </PopButton>
                  {isSubmitting ? (
                    <KineticTextLoader size="sm" text="Saving your profile" />
                  ) : null}
                </div>
              </form>
            )}
          </section>
        )}
      </div>
    </DashboardShell>
  );
}
