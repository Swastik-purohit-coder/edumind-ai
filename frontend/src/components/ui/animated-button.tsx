"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils/cn";

interface AnimatedActionProps {
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
}

type AnimatedLinkProps = AnimatedActionProps & {
  href: string;
};

type AnimatedButtonProps = AnimatedActionProps &
  React.ButtonHTMLAttributes<HTMLButtonElement>;

const VARIANT_CLASSES = {
  primary:
    "bg-[#C5A46D] text-[#111A18] hover:bg-[#D4B580] border border-[#C5A46D]",
  secondary:
    "bg-[#202C28] text-[#EAE7DE] hover:bg-[#26332E] border border-[#EAE7DE]/15 hover:border-[#EAE7DE]/30",
};

/**
 * Adapted from Vengeance UI's AnimatedButton with tactile spring feedback
 * and restrained muted-gold / charcoal styling.
 */
export function AnimatedActionLink({
  href,
  children,
  className,
  variant = "primary",
}: AnimatedLinkProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 460, damping: 30 }}
      className="inline-flex"
    >
      <Link
        href={href}
        className={cn(
          "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D]",
          VARIANT_CLASSES[variant],
          className
        )}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full"
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          {children}
        </span>
      </Link>
    </motion.div>
  );
}

export function AnimatedActionButton({
  children,
  className,
  variant = "primary",
  ...props
}: AnimatedButtonProps) {
  return (
    <motion.button
      whileHover={props.disabled ? undefined : { scale: 1.015 }}
      whileTap={props.disabled ? undefined : { scale: 0.985 }}
      transition={{ type: "spring", stiffness: 460, damping: 30 }}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A46D] disabled:cursor-not-allowed disabled:opacity-50",
        VARIANT_CLASSES[variant],
        className
      )}
      {...(props as Record<string, unknown>)}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
      />
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </motion.button>
  );
}
