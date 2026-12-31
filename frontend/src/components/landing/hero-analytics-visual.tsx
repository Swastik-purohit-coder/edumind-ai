"use client";

import React, { useEffect, useRef } from "react";
import { animate, createScope, stagger } from "animejs";

/**
 * Refined illustrative analytics preview powered by Anime.js v4.
 * Uses distinct semantic colors: Slate Blue (historical G1), Warm Ivory (current G2),
 * and Sage Green (estimated G3).
 */
export function HeroAnalyticsVisual() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const scope = createScope({ root: rootRef }).add(() => {
      animate("[data-hero-bar]", {
        scaleY: [0, 1],
        opacity: [0, 1],
        duration: 580,
        delay: stagger(90),
        ease: "outCubic",
      });

      animate("[data-hero-line]", {
        strokeDashoffset: [240, 0],
        duration: 720,
        delay: 200,
        ease: "outCubic",
      });
    });

    return () => {
      scope.revert();
    };
  }, []);

  const bars = [
    {
      label: "Period 1 (G1)",
      sub: "Historical",
      value: "14 / 20",
      heightPct: 70,
      color: "bg-[#667B9A]",
    },
    {
      label: "Period 2 (G2)",
      sub: "Current",
      value: "15 / 20",
      heightPct: 75,
      color: "bg-[#EAE7DE]",
    },
    {
      label: "Final (G3)",
      sub: "Estimated",
      value: "15.4 / 20",
      heightPct: 77,
      color: "bg-[#8BA99A]",
    },
  ];

  return (
    <div
      ref={rootRef}
      className="relative rounded-2xl border border-[#EAE7DE]/15 bg-[#202C28]/95 p-5 shadow-2xl backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-[#EAE7DE]/10 pb-3.5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#C5A46D]">
            Illustrative Preview
          </p>
          <p className="mt-0.5 text-sm font-semibold text-[#EAE7DE]">
            Term Grade Trajectory (0–20 Scale)
          </p>
        </div>
        <span className="rounded-md border border-[#8BA99A]/35 bg-[#8BA99A]/15 px-2.5 py-0.5 text-xs font-medium text-[#8BA99A]">
          On Track
        </span>
      </div>

      {/* Chart Area */}
      <div className="relative mt-5 rounded-xl border border-[#EAE7DE]/10 bg-[#111A18]/85 p-4">
        {/* Subtle horizontal pass threshold line (10/20 = 50%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 top-1/2 border-t border-dashed border-[#C5A46D]/45"
        >
          <span className="absolute -top-4 right-0 text-[10px] font-medium text-[#C5A46D]">
            Pass threshold (10)
          </span>
        </div>

        <svg
          viewBox="0 0 320 90"
          className="pointer-events-none absolute inset-x-4 top-3 h-20 w-[calc(100%-2rem)]"
          fill="none"
          aria-hidden="true"
        >
          <path
            data-hero-line
            d="M 42 58 C 110 52, 150 40, 162 38 C 210 34, 240 28, 278 24"
            stroke="#C5A46D"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="240"
            strokeDashoffset="0"
          />
        </svg>

        <div className="relative z-10 grid h-40 grid-cols-3 items-end gap-4 pt-6">
          {bars.map((bar) => (
            <div key={bar.label} className="flex h-full flex-col justify-end">
              <div className="flex flex-1 items-end justify-center">
                <div
                  data-hero-bar
                  style={{
                    height: `${bar.heightPct}%`,
                    transformOrigin: "bottom",
                  }}
                  className={`w-11 rounded-t-md ${bar.color}`}
                />
              </div>
              <div className="mt-2.5 text-center">
                <p className="text-[11px] font-medium text-[#EAE7DE]">
                  {bar.value}
                </p>
                <p className="text-[11px] text-[#A4B0AA]">{bar.label}</p>
                <p className="text-[10px] text-[#A4B0AA]/70">{bar.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Legend & Context */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#A4B0AA]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#667B9A]" />
            Historical
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#EAE7DE]" />
            Current
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-[#8BA99A]" />
            Estimated
          </span>
        </div>
        <span>32 academic factors</span>
      </div>
    </div>
  );
}
