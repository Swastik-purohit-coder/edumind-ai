"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export interface GenerateButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Hue (0–360) for highlight accent. Defaults to 38 (Muted Gold). */
  hue?: number;
  /** Controlled generating state (shows active pulse/text). */
  isGenerating?: boolean;
  /** Default button label. */
  label?: string;
  /** Label shown while isGenerating is true. */
  generatingLabel?: string;
  /** Optional Next.js route href (renders as Link without triggering API calls). */
  href?: string;
  /** Compact size for header bar. */
  size?: "sm" | "md";
}

/**
 * Adapted from Vengeance UI's GenerateButton.
 * Supports both <button> submit actions and <Link> navigation with high-contrast text.
 */
export function GenerateButton({
  hue = 38,
  isGenerating: controlledIsGenerating,
  label = "New Prediction",
  generatingLabel = "Generating...",
  href,
  size = "md",
  className,
  onClick,
  disabled,
  type = "button",
  ...props
}: GenerateButtonProps) {
  const [isFocused, setIsFocused] = useState(false);
  const isGenerating =
    controlledIsGenerating !== undefined ? controlledIsGenerating : isFocused;

  const content = (
    <>
      <BarChart3
        className={cn(
          "gen-btn-icon shrink-0 transition-transform duration-300",
          size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
          isGenerating ? "animate-pulse text-[#C5A46D]" : "text-[#C5A46D]"
        )}
      />
      <span className="relative z-10 whitespace-nowrap font-semibold tracking-tight text-[#EAE7DE]">
        {isGenerating ? generatingLabel : label}
      </span>
    </>
  );

  const sharedClasses = cn(
    "gen-btn relative inline-flex items-center justify-center gap-2 rounded-full border border-[#C5A46D]/45 bg-[#202C28] text-[#EAE7DE]",
    "transition-all duration-200 hover:border-[#C5A46D] hover:bg-[#26332E] hover:shadow-[0_0_20px_rgba(199,166,106,0.22)]",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]",
    "disabled:pointer-events-none disabled:opacity-50",
    size === "sm" ? "px-3.5 py-1.5 text-xs sm:text-sm" : "px-5 py-2.5 text-sm",
    isGenerating && "border-[#C5A46D] shadow-[0_0_24px_rgba(199,166,106,0.28)]",
    className
  );

  return (
    <div
      className="relative inline-block"
      style={{ "--gen-hue": `${hue}deg` } as React.CSSProperties}
    >
      {href ? (
        <Link href={href} className={sharedClasses}>
          {content}
        </Link>
      ) : (
        <button
          type={type}
          disabled={disabled}
          className={sharedClasses}
          data-generating={isGenerating}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onClick={(e) => {
            onClick?.(e);
          }}
          {...props}
        >
          {content}
        </button>
      )}
    </div>
  );
}

export default GenerateButton;
