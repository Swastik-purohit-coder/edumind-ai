"use client";

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils/cn";

interface PerspectiveGridProps {
  /** Additional CSS classes for the grid container */
  className?: string;
  /** Number of tiles per row/column (default: 24 for smooth mobile performance) */
  gridSize?: number;
  /** Whether to show the gradient overlay (default: true) */
  showOverlay?: boolean;
  /** Fade radius percentage for the gradient overlay (default: 78) */
  fadeRadius?: number;
}

/**
 * Adapted from Vengeance UI's PerspectiveGrid for EduMind AI's #111A18 Charcoal theme.
 * Always pointer-events-none and restrained in opacity so foreground content stays crisp.
 */
export function PerspectiveGrid({
  className,
  gridSize = 24,
  showOverlay = true,
  fadeRadius = 78,
}: PerspectiveGridProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    Promise.resolve().then(() => setMounted(true));
  }, []);

  const tiles = useMemo(
    () => Array.from({ length: gridSize * gridSize }),
    [gridSize]
  );

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none relative h-full w-full overflow-hidden bg-[#111A18]",
        "[--fade-stop:#111A18]",
        className
      )}
      style={{
        perspective: "2000px",
        transformStyle: "preserve-3d",
      }}
    >
      <div
        className="absolute aspect-square w-[80rem] grid origin-center opacity-45"
        style={{
          left: "50%",
          top: "50%",
          transform:
            "translate(-50%, -50%) rotateX(30deg) rotateY(-5deg) rotateZ(20deg) scale(2)",
          transformStyle: "preserve-3d",
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          gridTemplateRows: `repeat(${gridSize}, 1fr)`,
        }}
      >
        {mounted &&
          tiles.map((_, i) => (
            <div
              key={i}
              className="min-h-[1px] min-w-[1px] border border-[#EAE7DE]/[0.07] bg-transparent"
            />
          ))}
      </div>

      {showOverlay ? (
        <div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: `radial-gradient(circle, transparent 20%, var(--fade-stop) ${fadeRadius}%)`,
          }}
        />
      ) : null}
    </div>
  );
}

export default PerspectiveGrid;
