"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  User,
  X,
} from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";
import { BrandLogo } from "@/components/ui/brand-logo";
import { StatusBanner } from "@/components/ui/status-banner";
import { CornerSidebarLink } from "@/components/ui/corner-button";
import { GenerateButton } from "@/components/ui/generate-button";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const STUDENT_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "New Prediction", href: "/dashboard/predict", icon: BarChart3 },
  { label: "Learning", href: "/dashboard/learning", icon: BookOpen },
  { label: "History", href: "/dashboard/history", icon: History },
  { label: "Profile", href: "/dashboard/profile", icon: User },
  { label: "Settings", href: "/dashboard/settings", icon: Settings },
];

interface DashboardShellProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

function getInitials(name?: string | null): string {
  if (!name) return "S";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function DashboardShell({
  children,
  allowedRoles,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, isAuthenticated, authError, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && !authError) {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, authError, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111A18]">
        <div className="space-y-3 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#EAE7DE]/20 border-t-[#C5A46D]" />
          <p className="text-sm text-[#A4B0AA]">Loading your workspace...</p>
        </div>
      </div>
    );
  }

  if (authError && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#111A18] p-4">
        <div className="w-full max-w-md space-y-4">
          <StatusBanner
            tone="error"
            title="Session verification failed"
            message={authError}
            action={
              <Link
                href="/login"
                className="rounded-md bg-[#C5A46D] px-3 py-1.5 text-xs font-semibold text-[#111A18]"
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
      <div className="flex min-h-screen items-center justify-center bg-[#111A18] p-4">
        <div className="w-full max-w-md rounded-xl border border-[#EAE7DE]/15 bg-[#202C28] p-6 text-center sm:p-8">
          <BrandLogo size="sm" className="justify-center" />
          <h1 className="mt-4 text-lg font-semibold text-[#EAE7DE]">
            Educator accounts are not yet supported
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#A4B0AA]">
            Signed in as{" "}
            <span className="font-medium text-[#EAE7DE]">{user.email}</span>{" "}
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
              className="rounded-lg bg-[#C5A46D] px-4 py-2 text-sm font-semibold text-[#111A18] hover:bg-[#D4B580]"
            >
              Sign out
            </button>
            <Link
              href="/"
              className="rounded-lg border border-[#EAE7DE]/15 bg-[#111A18] px-4 py-2 text-sm font-medium text-[#EAE7DE]"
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
      <div className="flex min-h-screen items-center justify-center bg-[#111A18] p-4">
        <div className="w-full max-w-md rounded-xl border border-[#EAE7DE]/15 bg-[#202C28] p-6 text-center">
          <h1 className="text-lg font-semibold text-[#EAE7DE]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm text-[#A4B0AA]">
            Your account role ({user.role}) does not have access to this area.
          </p>
          <Link
            href="/dashboard"
            className="mt-5 inline-flex rounded-lg bg-[#C5A46D] px-4 py-2 text-sm font-semibold text-[#111A18]"
          >
            Return to dashboard
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const renderNavContent = (isCompact: boolean, onNavigate?: () => void) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#EAE7DE]/10 px-4">
          <Link
            href="/dashboard"
            onClick={onNavigate}
            className="flex items-center overflow-hidden"
          >
            <BrandLogo size="sm" showWordmark={!isCompact} />
          </Link>
          {!onNavigate ? (
            <button
              type="button"
              onClick={() => setCollapsed((prev) => !prev)}
              aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden rounded-md p-1.5 text-[#A4B0AA] transition-colors hover:bg-[#111A18] hover:text-[#EAE7DE] lg:inline-flex"
            >
              {isCompact ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          ) : null}
        </div>

        <nav aria-label="Dashboard navigation" className="space-y-1 p-3">
          {STUDENT_NAV.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <CornerSidebarLink
                key={item.href}
                href={item.href}
                label={item.label}
                icon={<Icon className="h-4 w-4" />}
                isActive={isActive}
                isCompact={isCompact}
                onClick={onNavigate}
              />
            );
          })}
        </nav>
      </div>

      <div className="border-t border-[#EAE7DE]/10 p-3">
        {!isCompact ? (
          <div className="mb-3 flex items-center gap-2.5 rounded-lg bg-[#111A18] px-3 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/15 text-xs font-semibold text-[#C5A46D]">
              {getInitials(user.full_name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#EAE7DE]">
                {user.full_name}
              </p>
              <p className="truncate text-[11px] text-[#A4B0AA]">
                {user.email}
              </p>
            </div>
          </div>
        ) : null}
        <button
          type="button"
          onClick={handleLogout}
          title={isCompact ? "Logout" : undefined}
          className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-[#A4B0AA] transition-colors hover:bg-[#111A18]/60 hover:text-[#EAE7DE] ${
            isCompact ? "justify-center" : ""
          }`}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!isCompact ? <span>Logout</span> : null}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-transparent text-[#EAE7DE]">
      {/* Desktop Sticky Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-[#EAE7DE]/12 bg-[#18221F]/95 transition-[width] duration-200 lg:sticky lg:top-0 lg:block lg:h-screen ${
          collapsed ? "w-[74px]" : "w-64"
        }`}
      >
        {renderNavContent(collapsed)}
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
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="relative z-10 h-full w-64 border-r border-[#EAE7DE]/10 bg-[#202C28]"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close sidebar"
                className="absolute right-3 top-4 rounded-md p-1.5 text-[#A4B0AA] hover:bg-[#111A18] hover:text-[#EAE7DE]"
              >
                <X className="h-4 w-4" />
              </button>
              {renderNavContent(false, () => setMobileOpen(false))}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#EAE7DE]/12 bg-[#111A18]/80 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#EAE7DE] hover:bg-[#202C28] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-[#A4B0AA]">
              Student Workspace
            </span>
          </div>

          <div className="flex items-center gap-3">
            <GenerateButton
              href="/dashboard/predict"
              size="sm"
              label="New Prediction"
            />
            <Link
              href="/dashboard/profile"
              aria-label="Open student profile"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#C5A46D]/40 bg-[#C5A46D]/15 text-xs font-semibold text-[#C5A46D] transition-colors hover:border-[#C5A46D]"
            >
              {getInitials(user.full_name)}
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
