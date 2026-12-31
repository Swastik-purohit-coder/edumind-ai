"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

export interface SpotlightNavItem {
  label: string;
  href: string;
}

interface SpotlightNavbarProps {
  items: SpotlightNavItem[];
  className?: string;
}

/**
 * Adapted from Vengeance UI's SpotlightNavbar for Next.js App Router links.
 * Tracks pointer X position to illuminate navigation items with a subtle cyan/violet highlight.
 */
export function SpotlightNavbar({ items, className }: SpotlightNavbarProps) {
  const pathname = usePathname();
  const navRef = useRef<HTMLDivElement>(null);
  const [hoverX, setHoverX] = useState<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!navRef.current) return;
    const rect = navRef.current.getBoundingClientRect();
    setHoverX(e.clientX - rect.left);
  };

  return (
    <div
      ref={navRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoverX(null)}
      className={cn(
        "relative hidden items-center gap-1 rounded-full border border-slate-800/80 bg-[#0C1324]/85 px-1.5 py-1 backdrop-blur-md md:flex",
        className
      )}
    >
      {hoverX !== null ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-28 -translate-x-1/2 rounded-full opacity-60 transition-opacity duration-200"
          style={{
            left: `${hoverX}px`,
            background:
              "radial-gradient(circle, rgba(34,211,238,0.18) 0%, rgba(139,92,246,0.06) 60%, transparent 100%)",
          }}
        />
      ) : null}

      {items.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href.split("#")[0]);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "relative z-10 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors duration-200",
              isActive
                ? "text-white"
                : "text-slate-400 hover:text-slate-100"
            )}
          >
            {isActive ? (
              <motion.span
                layoutId="public-nav-pill"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
                className="absolute inset-0 -z-10 rounded-full border border-cyan-400/25 bg-slate-800/70"
              />
            ) : null}
            {item.label}
          </Link>
        );
      })}
    </div>
  );
}
