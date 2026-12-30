"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useAuth } from "@/features/auth/auth-context";

export function PublicNavbar() {
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    user?.role === "educator"
      ? "/teacher"
      : user?.role === "admin"
        ? "/admin"
        : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-[#E3E7E1] bg-[#F8F9F6]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#172B3A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16856B] rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-[#16856B] text-sm font-semibold text-white">
            E
          </span>
          <span className="text-base font-semibold tracking-tight">
            EduMind AI
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#516270] md:flex"
        >
          <Link href="/" className="transition-colors hover:text-[#172B3A]">
            Home
          </Link>
          <Link
            href="/features"
            className="transition-colors hover:text-[#172B3A]"
          >
            Features
          </Link>
          <Link
            href="/#how-it-works"
            className="transition-colors hover:text-[#172B3A]"
          >
            How it works
          </Link>
          <Link
            href="/about"
            className="transition-colors hover:text-[#172B3A]"
          >
            About
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <Link
              href={dashboardHref}
              className="rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#116B56]"
            >
              Open dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3.5 py-2 text-sm font-medium text-[#172B3A] transition-colors hover:bg-[#F1F4EF]"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-[#16856B] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#116B56]"
              >
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-md p-2 text-[#172B3A] hover:bg-[#F1F4EF] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#E3E7E1] bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3 text-sm font-medium text-[#516270]">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#172B3A]"
            >
              Home
            </Link>
            <Link
              href="/features"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#172B3A]"
            >
              Features
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#172B3A]"
            >
              How it works
            </Link>
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="py-1 hover:text-[#172B3A]"
            >
              About
            </Link>
            <div className="mt-2 flex flex-col gap-2 border-t border-[#E3E7E1] pt-3">
              {isAuthenticated ? (
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md bg-[#16856B] px-4 py-2 text-center font-medium text-white"
                >
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md border border-[#E3E7E1] px-4 py-2 text-center font-medium text-[#172B3A]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-md bg-[#16856B] px-4 py-2 text-center font-medium text-white"
                  >
                    Get started
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
