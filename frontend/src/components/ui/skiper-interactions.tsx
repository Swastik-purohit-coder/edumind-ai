"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface SkiperNavPillProps {
  isActive: boolean;
  layoutId?: string;
  className?: string;
}

/**
 * Inspired by Skiper UI's spring layout pill for crisp active navigation feedback.
 */
export function SkiperNavPill({
  isActive,
  layoutId = "sidebar-active-pill",
  className,
}: SkiperNavPillProps) {
  if (!isActive) return null;
  return (
    <motion.span
      layoutId={layoutId}
      transition={{ type: "spring", stiffness: 420, damping: 34 }}
      className={cn(
        "absolute inset-0 -z-10 rounded-lg border border-cyan-400/25 bg-cyan-400/10",
        className
      )}
    />
  );
}

interface SkiperTooltipProps {
  content: string;
  children: React.ReactNode;
}

/**
 * Lightweight accessible tooltip for academic metrics and controls.
 */
export function SkiperTooltip({ content, children }: SkiperTooltipProps) {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {children}
      <AnimatePresence>
        {open ? (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-56 -translate-x-1/2 rounded-lg border border-slate-700 bg-[#111B33] px-3 py-2 text-xs leading-relaxed text-slate-200 shadow-lg"
          >
            {content}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
