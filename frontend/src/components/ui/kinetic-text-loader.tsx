"use client";

import React from "react";
import { cn } from "@/lib/utils/cn";

export interface KineticTextLoaderProps
  extends React.HTMLAttributes<HTMLDivElement> {
  text?: string;
  size?: "sm" | "md";
}

/**
 * Adapted from Vengeance UI's KineticTextLoader.
 * Uses the application sans font, Charcoal/Ivory/Gold contrast, and respects prefers-reduced-motion.
 */
export function KineticTextLoader({
  className,
  text = "Loading",
  size = "sm",
  ...props
}: KineticTextLoaderProps) {
  const letters = text.split("");
  const isCompact = size === "sm";

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "relative inline-flex items-center justify-center gap-3 font-medium text-[#EAE7DE]",
        className
      )}
      {...props}
    >
      <style>{`
        @keyframes ktl-pulse-bar {
          0%, 100% { transform: scaleY(0.45); opacity: 0.5; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes ktl-letter-wave {
          0%, 100% { transform: translateY(0px); opacity: 0.72; }
          50% { transform: translateY(-2px); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ktl-anim-bar, .ktl-anim-char {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      <span className="inline-flex items-end gap-1" aria-hidden="true">
        {[0, 1, 2].map((bar) => (
          <span
            key={bar}
            className={cn(
              "ktl-anim-bar inline-block w-1 rounded-full bg-[#C5A46D]",
              isCompact ? "h-4" : "h-6"
            )}
            style={{
              animation: `ktl-pulse-bar 1100ms ease-in-out ${bar * 160}ms infinite`,
            }}
          />
        ))}
      </span>

      <p
        className={cn(
          "m-0 whitespace-nowrap tracking-wide text-[#EAE7DE]",
          isCompact ? "text-sm" : "text-lg"
        )}
        aria-label={text}
      >
        {letters.map((char, index) => (
          <span
            key={`${char}-${index}`}
            className="ktl-anim-char inline-block"
            style={{
              animation: `ktl-letter-wave 1400ms ease-in-out ${(index % 8) * 65}ms infinite`,
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </p>
    </div>
  );
}

export default KineticTextLoader;
