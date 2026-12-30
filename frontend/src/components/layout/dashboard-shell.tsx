"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  User,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { BrandLogo } from "@/components/ui/brand-logo";
import { StatusBanner } from "@/components/ui/status-banner";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STUDENT_NAV: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Predict Performance", href: "/dashboard/predict", icon: BarChart3 },
  { label: "Prediction History", href: "/dashboard/history", icon: History },
  { label: "Learning Recommendations", href: "/dashboard/learning", icon: BookOpen },
  { label: "My Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

const TEACHER_NAV: NavItem[] = [
  { label: "Educator Overview", href: "/teacher", icon: Users },
  { label: "Student Portal", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Admin Overview", href: "/admin", icon: Shield },
  { label: "Student Portal", href: "/dashboard", icon: LayoutDashboard },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

interface DashboardShellProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

export function DashboardShell({
  children,
  allowedRoles,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, authError, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !authError) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, authError, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9F6]">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#CDE4DC] border-t-[#16856B]" />
          <p className="text-sm text-[#516270]">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (authError && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9F6] p-4">
        <div className="w-full max-w-md space-y-4">
          <StatusBanner
            tone="error"
            title="Session verification failed"
            message={authError}
            action={
              <Link
                href="/login"
                className="rounded-md bg-[#16856B] px-3 py-1.5 text-xs font-medium text-white"
              >
                Sign in
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (user.role === "educator") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9F6] p-4">
        <div className="w-full max-w-md rounded-xl border border-[#E3E7E1] bg-white p-6 text-center sm:p-8">
          <BrandLogo size="sm" className="justify-center" />
          <h1 className="mt-4 text-lg font-semibold text-[#172B3A]">
            Educator accounts are not yet supported
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#516270]">
            Signed in as <span className="font-medium text-[#172B3A]">{user.email}</span>{" "}
            (role: educator). EduMind AI currently supports student accounts
            only, and cohort/educator workflows are not yet available.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white hover:bg-[#116B56]"
            >
              Sign out
            </button>
            <Link
              href="/"
              className="rounded-md border border-[#E3E7E1] bg-white px-4 py-2 text-sm font-medium text-[#172B3A] hover:bg-[#F1F4EF]"
            >
              Return home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9F6] p-4">
        <div className="w-full max-w-md rounded-xl border border-[#E3E7E1] bg-white p-6 text-center">
          <h1 className="text-lg font-semibold text-[#172B3A]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm text-[#516270]">
            Your account role ({user.role}) does not have access to this area.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white"
          >
            Return to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const navItems =
    user.role === "educator" && pathname.startsWith("/teacher")
      ? TEACHER_NAV
      : user.role === "admin" && pathname.startsWith("/admin")
        ? ADMIN_NAV
        : STUDENT_NAV;

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const renderNavContent = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center border-b border-[#E3E7E1] px-5">
          <Link href="/dashboard" onClick={onNavigate}>
            <BrandLogo size="sm" />
          </Link>
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[#E6F2EE] text-[#16856B]"
                    : "text-[#516270] hover:bg-[#F1F4EF] hover:text-[#172B3A]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#E3E7E1] p-4">
        <div className="mb-3 px-1">
          <p className="truncate text-sm font-medium text-[#172B3A]">
            {user.full_name}
          </p>
          <p className="truncate text-xs capitalize text-[#516270]">
            {user.role} &middot; {user.email}
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#516270] transition-colors hover:bg-[#F1F4EF] hover:text-[#172B3A]"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8F9F6]">
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E3E7E1] bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderNavContent()}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-[#172B3A]/30"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="relative z-10 h-full w-64 border-r border-[#E3E7E1] bg-white"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="absolute right-3 top-4 rounded-md p-1.5 text-[#516270] hover:bg-[#F1F4EF]"
              >
                <X className="h-4 w-4" />
              </button>
              {renderNavContent(() => setMobileOpen(false))}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E3E7E1] bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-2 text-[#172B3A] hover:bg-[#F1F4EF] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-[#516270]">
              Academic Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/predict"
              className="rounded-md bg-[#16856B] px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#116B56] sm:text-sm"
            >
              New prediction
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
