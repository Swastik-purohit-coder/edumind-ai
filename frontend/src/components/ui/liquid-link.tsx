"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LiquidButton, type LiquidButtonProps } from "@/components/ui/liquid-button";

interface LiquidNavButtonProps extends LiquidButtonProps {
  href: string;
}

/**
 * Navigation wrapper around Vengeance UI's LiquidButton using Next.js App Router.
 * Preserves valid button semantics and LiquidButton's full SVG/CSS liquid fill behavior.
 */
export function LiquidNavButton({
  href,
  onClick,
  children,
  ...props
}: LiquidNavButtonProps) {
  const router = useRouter();

  return (
    <LiquidButton
      type="button"
      onClick={(e) => {
        onClick?.(e);
        router.push(href);
      }}
      {...props}
    >
      {children}
    </LiquidButton>
  );
}
