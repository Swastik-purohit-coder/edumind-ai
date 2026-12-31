"use client";

import React, { useEffect, useRef, useState } from "react";
import { animate, createScope, stagger } from "animejs";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  duration?: number;
  className?: string;
}

/**
 * Smoothly animates a numerical score or metric using Anime.js v4.
 * Respects prefers-reduced-motion and renders the exact final value immediately if disabled.
 */
export function AnimatedCounter({
  value,
  decimals = 2,
  duration = 650,
  className = "",
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState<string>(() =>
    value.toFixed(decimals)
  );
  const counterRef = useRef({ current: 0 });
  const rootRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) {
      Promise.resolve().then(() => setDisplayValue(value.toFixed(decimals)));
      return;
    }

    counterRef.current.current = 0;
    const scope = createScope({ root: rootRef }).add(() => {
      animate(counterRef.current, {
        current: value,
        duration,
        ease: "outCubic",
        onUpdate: () => {
          setDisplayValue(counterRef.current.current.toFixed(decimals));
        },
      });
    });

    return () => {
      scope.revert();
    };
  }, [value, decimals, duration]);

  return (
    <span ref={rootRef} className={className}>
      {displayValue}
    </span>
  );
}

interface AnimatedProgressBarProps {
  percentage: number;
  className?: string;
  barClassName?: string;
}

/**
 * Animated progress bar powered by Anime.js v4.
 */
export function AnimatedProgressBar({
  percentage,
  className = "",
  barClassName = "",
}: AnimatedProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current) return;
    if (prefersReducedMotion()) {
      const bar = rootRef.current.querySelector<HTMLElement>("[data-anime-bar]");
      if (bar) bar.style.width = `${clamped}%`;
      return;
    }

    const scope = createScope({ root: rootRef }).add(() => {
      animate("[data-anime-bar]", {
        width: [`0%`, `${clamped}%`],
        duration: 600,
        ease: "outExpo",
      });
    });

    return () => {
      scope.revert();
    };
  }, [clamped]);

  return (
    <div
      ref={rootRef}
      className={`h-2 w-full overflow-hidden rounded-full bg-[#111A18] ${className}`}
    >
      <div
        data-anime-bar
        style={{ width: `${clamped}%` }}
        className={`h-full rounded-full bg-gradient-to-r from-[#C5A46D] to-[#8BA99A] ${barClassName}`}
      />
    </div>
  );
}

interface AnimeStaggerGroupProps {
  children: React.ReactNode;
  className?: string;
  selector?: string;
  staggerMs?: number;
}

/**
 * Timed entrance animation for grouped cards or list items using Anime.js v4 stagger.
 */
export function AnimeStaggerGroup({
  children,
  className = "",
  selector = "[data-stagger-item]",
  staggerMs = 70,
}: AnimeStaggerGroupProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rootRef.current || prefersReducedMotion()) return;

    const scope = createScope({ root: rootRef }).add(() => {
      animate(selector, {
        opacity: [0, 1],
        translateY: [12, 0],
        duration: 480,
        delay: stagger(staggerMs),
        ease: "outCubic",
      });
    });

    return () => {
      scope.revert();
    };
  }, [selector, staggerMs]);

  return (
    <div ref={rootRef} className={className}>
      {children}
    </div>
  );
}
