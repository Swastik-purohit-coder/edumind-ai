import React from "react";
import Image from "next/image";

export const BRAND_LOGO_SRC = "/Neon Book and Graduation Cap Logo.png";

type BrandLogoSize = "sm" | "md";

interface BrandLogoProps {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: "h-7 w-7",
  md: "h-8 w-8 sm:h-9 sm:w-9",
};

const TEXT_CLASSES: Record<BrandLogoSize, string> = {
  sm: "text-sm font-semibold",
  md: "text-base font-semibold tracking-tight",
};

export function BrandLogo({
  size = "md",
  showWordmark = true,
  className = "",
}: BrandLogoProps) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span
        className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-md bg-[#172B3A] ring-1 ring-black/10 dark:ring-white/15 ${SIZE_CLASSES[size]}`}
      >
        <Image
          src={BRAND_LOGO_SRC}
          alt="EduMind AI logo"
          width={36}
          height={36}
          className="h-full w-full object-contain"
          priority={size === "md"}
        />
      </span>
      {showWordmark ? (
        <span className={`text-[#172B3A] ${TEXT_CLASSES[size]}`}>
          EduMind AI
        </span>
      ) : null}
    </span>
  );
}
