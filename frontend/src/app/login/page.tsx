"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { StatusBanner } from "@/components/ui/status-banner";
import { useAuth } from "@/features/auth/auth-context";
import { loginSchema, type LoginFormValues } from "@/lib/validations/auth";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, user } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated && user) {
      const target =
        user.role === "educator"
          ? "/teacher"
          : user.role === "admin"
            ? "/admin"
            : "/dashboard";
      router.replace(target);
    }
  }, [isAuthenticated, user, router]);

  const onSubmit = async (values: LoginFormValues) => {
    setServerError(null);
    try {
      const authenticatedUser = await login(values);
      const target =
        authenticatedUser.role === "educator"
          ? "/teacher"
          : authenticatedUser.role === "admin"
            ? "/admin"
            : "/dashboard";
      router.push(target);
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : "Unable to sign in. Please try again."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F9F6]">
      <PublicNavbar />

      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-md rounded-xl border border-[#E3E7E1] bg-white p-6 sm:p-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#16856B]">
              Welcome back
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#172B3A]">
              Sign in to EduMind AI
            </h1>
            <p className="mt-1.5 text-sm text-[#516270]">
              Access your academic predictions, history, and learning guidance.
            </p>
          </div>

          {serverError ? (
            <div className="mb-5">
              <StatusBanner tone="error" message={serverError} />
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#172B3A]"
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                {...register("email")}
                className="mt-1.5 w-full rounded-md border border-[#E3E7E1] bg-white px-3.5 py-2 text-sm text-[#172B3A] placeholder:text-[#516270]/60 focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
                placeholder="you@university.edu"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-[#172B3A]"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  {...register("password")}
                  className="w-full rounded-md border border-[#E3E7E1] bg-white py-2 pl-3.5 pr-10 text-sm text-[#172B3A] placeholder:text-[#516270]/60 focus:border-[#16856B] focus:outline-none focus:ring-2 focus:ring-[#16856B]/20"
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#516270] hover:text-[#172B3A]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password ? (
                <p className="mt-1 text-xs text-[#B91C1C]">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#16856B] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#116B56] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#516270]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-medium text-[#16856B] hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
