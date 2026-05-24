"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { INTRO_TRANSITION } from "@/lib/intro";

/**
 * BlueprintNav - minimal top bar for the blueprint page.
 *
 * The blueprint page is a linear long-form read, so a full nav with
 * four destinations would be noise. Instead we keep two pills: the
 * brand on the left and a "Back to home" affordance on the right.
 * Both use the same glass / accent grammar as the homepage nav.
 *
 * The brand pill keeps the V1.0 mono label and the hexagon glyph
 * unchanged, so the page identity feels like the same protocol just
 * opened to a different chapter. The "Back to home" link uses a
 * subtle left-pointing arrow that nudges further left on hover,
 * quoting the homepage CTA's scan-line motion as a tiny exit cue.
 */
export function BlueprintNav() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 32);
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={INTRO_TRANSITION}
        className={cn(
          "pointer-events-auto mx-auto flex w-full max-w-[1280px] items-center",
          "justify-between gap-3 px-5 py-4 md:px-8",
          "transition-[padding] duration-300",
          scrolled ? "py-3" : "py-5",
        )}
      >
        <BrandPill />
        <BackPill />
      </motion.div>
    </header>
  );
}

function BrandPill() {
  return (
    <Link
      href="/"
      aria-label="PRAMA Home"
      className={cn(
        "group inline-flex items-center gap-2 rounded-full px-4 py-2",
        "glass transition-all duration-300 hover:border-fg/20",
      )}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        aria-hidden
        className="text-accent"
      >
        <path
          d="M9 1.5L15.5 5.25V12.75L9 16.5L2.5 12.75V5.25L9 1.5Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <circle cx="9" cy="9" r="2.2" fill="currentColor" />
      </svg>
      <span className="display text-[15px] tracking-[0.04em] text-fg">
        PRAMA
      </span>
      <span className="mono text-[10.5px] uppercase tracking-[0.22em] tabular-nums text-fg-muted">
        V1.0
      </span>
    </Link>
  );
}

function BackPill() {
  return (
    <Link
      href="/"
      className={cn(
        "group relative inline-flex items-center gap-2.5 rounded-full",
        "px-4 py-2 glass overflow-hidden",
        "text-[12.5px] uppercase tracking-wide text-fg",
        "transition-all duration-300 hover:border-accent/35 hover:bg-surface/80",
      )}
    >
      {/* Arrow nudges further left on hover - micro motion that quotes
          the CTA scan-line in the opposite direction (exit). */}
      <span
        aria-hidden
        className="relative inline-block transition-transform duration-300 ease-out group-hover:-translate-x-1"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="M11 7H3M3 7L6.5 3.5M3 7L6.5 10.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="relative">Back to home</span>
    </Link>
  );
}
