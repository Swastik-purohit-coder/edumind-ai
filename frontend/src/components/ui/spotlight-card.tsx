"use client";

import React, { useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  accent?: "cyan" | "violet";
}

/**
 * Adapted from Vengeance UI's GlowBorderCard + Skiper UI gradient hover card pattern.
 * Renders a restrained dark-navy surface with a subtle pointer-tracked border highlight.
 */
export function SpotlightCard({
  children,
  className,
  accent = "cyan",
  ...props
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [coords, setCoords] = useState<{ x: number; y: number } | null>(null);

  const glowColor =
    accent === "violet"
      ? "rgba(139, 92, 246, 0.16)"
      : "rgba(34, 211, 238, 0.14)";

  return (
    <div
      ref={cardRef}
      onMouseMove={(e) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        setCoords({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => setCoords(null)}
      className={cn(
        "relative overflow-hidden rounded-xl border border-slate-800/80 bg-[#0C1324] transition-colors duration-200 hover:border-slate-700",
        className
      )}
      {...props}
    >
      {coords ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-px rounded-xl transition-opacity duration-300"
          style={{
            background: `radial-gradient(320px circle at ${coords.x}px ${coords.y}px, ${glowColor}, transparent 75%)`,
          }}
        />
      ) : null}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
