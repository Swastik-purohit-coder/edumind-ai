import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/brand-logo";

export function PublicFooter() {
  return (
    <footer className="border-t border-[#EAE7DE]/10 bg-[#111A18]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <BrandLogo size="sm" />
          <p className="mt-2 text-xs text-[#A4B0AA]">
            Academic performance estimation and structured learning guidance.
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#A4B0AA]"
        >
          <Link href="/about" className="transition-colors hover:text-[#EAE7DE]">
            About
          </Link>
          <Link
            href="/features"
            className="transition-colors hover:text-[#EAE7DE]"
          >
            Features
          </Link>
          <Link
            href="/about#model-transparency"
            className="transition-colors hover:text-[#EAE7DE]"
          >
            Privacy &amp; Model Disclosure
          </Link>
          <Link
            href="/about#terms"
            className="transition-colors hover:text-[#EAE7DE]"
          >
            Terms
          </Link>
          <a
            href="mailto:support@edumind-ai.example"
            className="transition-colors hover:text-[#EAE7DE]"
          >
            Contact
          </a>
        </nav>

        <p className="text-xs text-[#A4B0AA]/70">
          &copy; {new Date().getFullYear()} EduMind AI. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
