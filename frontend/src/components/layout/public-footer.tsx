import React from "react";
import Link from "next/link";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#E3E7E1] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[#172B3A]">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[#16856B] text-xs font-semibold text-white">
              E
            </span>
            <span className="text-sm font-semibold">EduMind AI</span>
          </div>
          <p className="mt-2 text-xs text-[#516270]">
            Academic performance estimation and structured learning guidance.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#516270]"
        >
          <Link href="/about" className="hover:text-[#172B3A]">
            About
          </Link>
          <Link href="/features" className="hover:text-[#172B3A]">
            Features
          </Link>
          <Link href="/about#model-transparency" className="hover:text-[#172B3A]">
            Privacy &amp; Model Disclosure
          </Link>
          <Link href="/about#terms" className="hover:text-[#172B3A]">
            Terms
          </Link>
          <a
            href="mailto:support@edumind-ai.example"
            className="hover:text-[#172B3A]"
          >
            Contact
          </a>
        </nav>

        <p className="text-xs text-[#516270]">
          &copy; {new Date().getFullYear()} EduMind AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
