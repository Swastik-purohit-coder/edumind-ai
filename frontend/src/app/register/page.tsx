"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/lib/validations/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError(null);
    setSuccessMessage(null);
    try {
      await registerUser({
        full_name: values.full_name,
        email: values.email,
        password: values.password,
        role: "student",
      });
      setSuccessMessage("Account created successfully. Redirecting to sign in...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to create your account. Please try again."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-slate-100">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-[#EAE7DE]/12 bg-[#202C28] p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
              Get started
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">
              Create your student account
            </h1>
            <p className="mt-1.5 text-sm text-[#A4B0AA]">
              EduMind AI currently supports student accounts. Sign up to
              generate grade estimates and track your academic progress.
            </p>
          </div>

          {serverError ? (
            <div className="mb-5">
              <StatusBanner tone="error" message={serverError} />
            </div>
          ) : null}

          {successMessage ? (
            <div className="mb-5">
              <StatusBanner tone="success" message={successMessage} />
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="full_name"
                className="block text-sm font-medium text-[#EAE7DE]"
              >
                Full name
              </label>
              <input
                id="full_name"
                type="text"
                autoComplete="name"
                {...register("full_name")}
                className="mt-1.5 w-full rounded-lg border border-[#EAE7DE]/18 bg-[#111A18] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                placeholder="Ada Lovelace"
              />
              {errors.full_name ? (
                <p className="mt-1 text-xs text-red-400">
                  {errors.full_name.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#EAE7DE]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className="mt-1.5 w-full rounded-lg border border-[#EAE7DE]/18 bg-[#111A18] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                placeholder="you@university.edu"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-red-400">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#EAE7DE]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  {...register("password")}
                  className="w-full rounded-lg border border-[#EAE7DE]/18 bg-[#111A18] py-2 pl-3.5 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#A4B0AA] hover:text-white"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs text-red-400">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="confirm_password"
                className="block text-sm font-medium text-[#EAE7DE]"
              >
                Confirm password
              </label>
              <input
                id="confirm_password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("confirm_password")}
                className="mt-1.5 w-full rounded-lg border border-[#EAE7DE]/18 bg-[#111A18] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-[#C5A46D] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]/20"
                placeholder="Re-enter your password"
              />
              {errors.confirm_password ? (
                <p className="mt-1 text-xs text-red-400">
                  {errors.confirm_password.message}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#8BA99A] px-4 py-2.5 text-sm font-semibold text-[#060A14] transition-colors hover:bg-[#D4B580] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#A4B0AA]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-medium text-[#C5A46D] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
