"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/ui/brand-logo";
import { LiquidNavButton } from "@/components/ui/liquid-link";
import { useAuth } from "@/features/auth/auth-context";

const NAV_ITEMS = [
  { label: "Home", href: "/" },
  { label: "Features", href: "/features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "About", href: "/about" },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href.startsWith("/#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PublicNavbar() {
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardHref =
    user?.role === "educator"
      ? "/teacher"
      : user?.role === "admin"
        ? "/admin"
        : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE7DE]/10 bg-[#111A18]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Refined Notch-inspired Editorial Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = isRouteActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative py-1 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] rounded-sm ${
                  active
                    ? "text-[#EAE7DE]"
                    : "text-[#A4B0AA] hover:text-[#EAE7DE]"
                }`}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[2px] rounded-full bg-[#C5A46D]"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-1 h-[1.5px] origin-left scale-x-0 rounded-full bg-[#EAE7DE]/45 transition-transform duration-200 group-hover:scale-x-100"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {isAuthenticated ? (
            <LiquidNavButton
              href={dashboardHref}
              size="sm"
              fillColor="#C5A46D"
              textColor="#EAE7DE"
              activeTextColor="#111A18"
              borderColor="#C5A46D"
            >
              Open dashboard
            </LiquidNavButton>
          ) : (
            <>
              <LiquidNavButton
                href="/login"
                size="sm"
                fillColor="#EAE7DE"
                textColor="#EAE7DE"
                activeTextColor="#111A18"
                borderColor="rgba(232,228,220,0.35)"
              >
                Login
              </LiquidNavButton>
              <LiquidNavButton
                href="/register"
                size="sm"
                fillColor="#C5A46D"
                textColor="#EAE7DE"
                activeTextColor="#111A18"
                borderColor="#C5A46D"
              >
                Get Started
              </LiquidNavButton>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="inline-flex items-center justify-center rounded-lg p-2 text-[#EAE7DE] hover:bg-[#202C28] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-[#EAE7DE]/10 bg-[#202C28] px-4 py-4 md:hidden"
          >
            <nav className="flex flex-col gap-1.5 text-sm font-medium">
              {NAV_ITEMS.map((item) => {
                const active = isRouteActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2 transition-colors ${
                      active
                        ? "bg-[#111A18] text-[#C5A46D]"
                        : "text-[#A4B0AA] hover:bg-[#111A18]/60 hover:text-[#EAE7DE]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="mt-2 flex flex-col gap-2 border-t border-[#EAE7DE]/10 pt-3">
                {isAuthenticated ? (
                  <Link
                    href={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg bg-[#C5A46D] px-4 py-2.5 text-center font-semibold text-[#111A18]"
                  >
                    Open dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/login"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-[#EAE7DE]/15 px-4 py-2.5 text-center font-medium text-[#EAE7DE]"
                    >
                      Login
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg bg-[#C5A46D] px-4 py-2.5 text-center font-semibold text-[#111A18]"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
