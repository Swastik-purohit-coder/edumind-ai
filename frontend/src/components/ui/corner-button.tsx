"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils/cn";

export interface CornerNavItemProps {
  href: string;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  isCompact?: boolean;
  onClick?: () => void;
}

/**
 * Adapted from Vengeance UI's CornerButton for dashboard sidebar navigation.
 * - Active route is clearly highlighted with a left gold bar and charcoal surface, never permanently hovered.
 * - Corner lines and dots animate ONLY on hover of inactive items and reset cleanly on pointer leave.
 */
export function CornerSidebarLink({
  href,
  label,
  icon,
  isActive,
  isCompact = false,
  onClick,
}: CornerNavItemProps) {
  return (
    <div
      className={cn(
        "corner-nav-wrapper relative",
        isActive && "corner-nav-active"
      )}
    >
      {!isActive ? (
        <>
          <span className="corner-nav-line top" aria-hidden="true" />
          <span className="corner-nav-line bottom" aria-hidden="true" />
          <span className="corner-nav-dot tl" aria-hidden="true" />
          <span className="corner-nav-dot tr" aria-hidden="true" />
          <span className="corner-nav-dot br" aria-hidden="true" />
          <span className="corner-nav-dot bl" aria-hidden="true" />
        </>
      ) : null}

      <Link
        href={href}
        onClick={onClick}
        title={isCompact ? label : undefined}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "corner-nav-link relative z-10 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5A46D]",
          isCompact && "justify-center",
          isActive
            ? "border-l-2 border-[#C5A46D] bg-[#111A18] text-[#EAE7DE]"
            : "text-[#EAE7DE]/80 hover:bg-[#111A18]/70 hover:text-[#EAE7DE]"
        )}
      >
        <span className={cn("shrink-0", isActive ? "text-[#C5A46D]" : "")}>
          {icon}
        </span>
        {!isCompact ? <span className="truncate">{label}</span> : null}
      </Link>

      <style>{`
        .corner-nav-dot {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 9999px;
          background-color: #C5A46D;
          opacity: 0;
          pointer-events: none;
          transition: opacity 160ms ease, transform 160ms ease;
        }
        .corner-nav-dot.tl { top: -1px; left: -1px; }
        .corner-nav-dot.tr { top: -1px; right: -1px; }
        .corner-nav-dot.br { bottom: -1px; right: -1px; }
        .corner-nav-dot.bl { bottom: -1px; left: -1px; }

        .corner-nav-line {
          position: absolute;
          left: 6px;
          right: 6px;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(199, 166, 106, 0.55), transparent);
          transform: scaleX(0);
          opacity: 0;
          pointer-events: none;
          transition: transform 220ms ease, opacity 180ms ease;
        }
        .corner-nav-line.top { top: 0; }
        .corner-nav-line.bottom { bottom: 0; }

        .corner-nav-wrapper:not(.corner-nav-active):hover .corner-nav-dot {
          opacity: 1;
        }
        .corner-nav-wrapper:not(.corner-nav-active):hover .corner-nav-line {
          transform: scaleX(1);
          opacity: 1;
        }

        @media (prefers-reduced-motion: reduce) {
          .corner-nav-dot, .corner-nav-line {
            transition: none !important;
          }
        }
      `}</style>
    </div>
  );
}
