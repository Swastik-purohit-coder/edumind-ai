import React from "react";
import { cn } from "@/lib/utils/cn";

export interface PopButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "sage";
  size?: "sm" | "md";
}

const VARIANT_STYLES: Record<NonNullable<PopButtonProps["variant"]>, string> = {
  primary:
    "bg-[#C5A46D] text-[#111A18] border-[#8E713D] shadow-[0_6px_0_-1px_#A3854F,0_6px_0_0_#7A6134] hover:bg-[#D4B580] hover:translate-y-[2px] hover:shadow-[0_4px_0_-1px_#A3854F,0_4px_0_0_#7A6134] active:translate-y-[5px] active:shadow-none",
  secondary:
    "bg-[#202C28] text-[#EAE7DE] border-[#667B9A] shadow-[0_6px_0_-1px_#263445,0_6px_0_0_#4F617B] hover:bg-[#26332E] hover:translate-y-[2px] hover:shadow-[0_4px_0_-1px_#263445,0_4px_0_0_#4F617B] active:translate-y-[5px] active:shadow-none",
  sage:
    "bg-[#8BA99A] text-[#111A18] border-[#4F6D64] shadow-[0_6px_0_-1px_#5E8076,0_6px_0_0_#435E56] hover:bg-[#87AAA0] hover:translate-y-[2px] hover:shadow-[0_4px_0_-1px_#5E8076,0_4px_0_0_#435E56] active:translate-y-[5px] active:shadow-none",
};

const SIZE_STYLES: Record<NonNullable<PopButtonProps["size"]>, string> = {
  sm: "px-3.5 py-1.5 text-xs rounded-lg",
  md: "px-5 py-2.5 text-sm rounded-xl",
};

/**
 * Adapted from Vengeance UI's PopButton with high-contrast Charcoal, Gold,
 * Sage, and Slate Blue variants and full disabled/focus accessibility.
 */
export function PopButton({
  className,
  children = "Continue",
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: PopButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "group relative inline-flex items-center justify-center gap-2 border-2 font-semibold",
        "transition-all duration-150 ease-[cubic-bezier(0,0,0.58,1)]",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]",
        "disabled:pointer-events-none disabled:opacity-50 disabled:shadow-none disabled:translate-y-0",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export default PopButton;
