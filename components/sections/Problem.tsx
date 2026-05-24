"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";

const THREATS = [
  {
    tag: "C2PA · Authenticated Fakes",
    title: "Metadata washing",
    body:
      "C2PA's signature scope explicitly excludes GPS and timestamps so files can be re-encoded. An attacker can rewrite where and when a verified image was captured while the cryptographic signature stays valid.",
    glyph: <GlyphMetadata />,
  },
  {
    tag: "GPS Spoofing · $5 emulator",
    title: "Location is a suggestion",
    body:
      "Software GPS emulators cost the price of a coffee. Carrier ping logs are subpoena-friendly. Today's defense, \"my phone says I was here,\" collapses the moment opposing counsel reproduces the same coordinates on a Raspberry Pi.",
    glyph: <GlyphSatellite />,
  },
  {
    tag: "Deepfakes · Detection drift",
    title: "Reactive forensics is losing",
    body:
      "Generative models re-train on every detector. Pixel-level forensics is an arms race with diminishing returns. The only durable answer is to invert the proof: stop arguing about the fake, prove the reality.",
    glyph: <GlyphFace />,
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.08 },
  }),
};

/**
 * Problem is laid out in two pieces:
 *
 *   1. A "header" block that overlaps the hero's last viewport via a
 *      −200vh top margin, with a sticky-pinned inner container so the
 *      heading sits perfectly still at viewport-top while its opacity
 *      cross-fades from 0 → 1. Combined with the hero's matching
 *      opacity-fade-out, this gives the "freeze the scene, fade the next
 *      component in over it" feel the user asked for - no parallax, no
 *      scroll motion.
 *
 *   2. The cards grid below it, scrolling normally. Each card has its
 *      original `whileInView` reveal animation, so once the user keeps
 *      scrolling past the cross-fade the cards animate in one by one.
 *
 * Both blocks are inside one <section> so anchor links (`#problem`) still
 * jump to the right place, and so the layout reads as a single block.
 */
export function Problem() {
  // Pin/fade target. `start start → end start` means scrollYProgress goes
  // 0 at "wrapper top hits viewport top" and 1 at "wrapper bottom hits
  // viewport top" - i.e. exactly the 100vh window during which our sticky
  // child stays pinned.
  const overlapRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: overlapRef,
    offset: ["start start", "end start"],
  });

  // Map overlap progress to header opacity. The wrapper is 200vh tall and
  // sticky-pins for the first 100vh of its range (= the hero's freeze /
  // cross-fade window). scrollYProgress=0 ⇄ exitP=0, scrollYProgress=0.5
  // ⇄ exitP=1 (where exitP is the hero's freeze-window progress).
  //
  // We deliberately make the hand-off SEQUENTIAL, not overlapping:
  //   • Hero fades OUT  over exitP [0, 0.5]  → scrollYProgress [0, 0.25]
  //   • Problem fades IN over exitP [0.5, 1] → scrollYProgress [0.25, 0.5]
  //
  // Earlier versions cross-faded both at once, which looked busy because
  // the phone is centred and the headline is wide enough to extend past
  // the phone - both layers occupied the same area at the same time and
  // it felt "overlapped". Sequencing gives a clean "phone fades away,
  // then text appears" hand-off in the same fixed viewport. The bg
  // ambience layer stays at full opacity throughout so the brief moment
  // in between is just dark + warm gradient, not a black flash.
  const headerOpacity = useTransform(scrollYProgress, [0.25, 0.5], [0, 1]);
  // A tiny matching translate gives the fade a hair of upward
  // momentum - enough to feel deliberate, small enough to read as
  // "appearing in place" rather than "sliding in".
  const headerY = useTransform(scrollYProgress, [0.25, 0.5], [12, 0]);

  return (
    <section id="problem" className="relative">
      {/* ─── Cross-fade overlap region ──────────────────────────────────
          • -mt-[200vh] makes this block start at the same scroll position
            where the hero's freeze window begins (hero is 100vh taller
            than original; this block is 200vh tall and pinned by its
            sticky child for the first 100vh of its own range).
          • z-10 lifts it above the hero so the fading-in header paints
            on top of the still-pinned phone canvas.
          • pointer-events-none on the wrapper so the user can still
            interact with the snapshot UI behind it during the early
            part of the fade; the sticky child re-enables them. */}
      <div
        ref={overlapRef}
        className={cn(
          "pointer-events-none relative z-10 -mt-[200vh] h-[200vh]",
        )}
      >
        <motion.div
          style={{ opacity: headerOpacity, y: headerY }}
          className={cn(
            "pointer-events-auto sticky top-0 flex h-screen w-full",
            "items-center justify-center px-6",
          )}
        >
          <div className="mx-auto w-full max-w-7xl">
            <div className="flex flex-col items-start gap-5 md:max-w-[820px]">
              <Chip>The Problem</Chip>
              <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
                Detection is losing the war.
                <br />
                <em>Provenance has to start at capture.</em>
              </h2>
              <p className="max-w-[640px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
                The forensic stack we inherited assumes you can spot fakes
                after the fact. That contract is broken. Three independent
                failures push the legal and social burden back onto the
                subject of the lie.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ─── Cards grid in normal flow ─────────────────────────────────
          Sits immediately below the sticky wrapper, so it scrolls into
          view the instant the sticky releases - i.e. the instant the
          cross-fade window ends. Cards keep their original whileInView
          reveal so they animate in as the user keeps scrolling. */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-32 md:pb-44">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {THREATS.map((t, i) => (
            <motion.article
              key={t.title}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={cardVariants}
              className={cn(
                "group relative flex flex-col gap-6 overflow-hidden rounded-2xl",
                "border border-border bg-surface/50 p-7 backdrop-blur-sm",
                "transition-colors duration-300 hover:border-border-strong",
              )}
            >
              <div className="flex items-start justify-between">
                <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
                  0{i + 1} · {t.tag}
                </span>
                <span className="opacity-60 transition-opacity duration-300 group-hover:opacity-100">
                  {t.glyph}
                </span>
              </div>

              <div className="hairline" />

              <h3 className="display text-2xl md:text-[26px] leading-tight">
                {t.title}
              </h3>

              <p className="text-[14.5px] leading-[1.65] text-fg-muted">{t.body}</p>

              <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                <div className="absolute inset-0 bg-[radial-gradient(400px_240px_at_50%_0%,rgba(212,184,138,0.06),transparent_70%)]" />
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ----- Inline SVG glyphs ----- */

function GlyphMetadata() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden>
      <rect
        x="6"
        y="9"
        width="22"
        height="16"
        rx="2"
        stroke="currentColor"
        strokeOpacity="0.6"
        className="text-fg-muted"
      />
      <path
        d="M10 14H24M10 17H20M10 20H22"
        stroke="currentColor"
        strokeWidth="1"
        className="text-fg-dim"
      />
      <path
        d="M20 20L26 14M20 14L26 20"
        stroke="currentColor"
        strokeWidth="1.2"
        className="text-accent"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GlyphSatellite() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden>
      <circle
        cx="17"
        cy="17"
        r="4"
        stroke="currentColor"
        strokeOpacity="0.7"
        className="text-fg-muted"
      />
      <circle
        cx="17"
        cy="17"
        r="9"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeDasharray="2 3"
        className="text-fg-muted"
      />
      <circle
        cx="17"
        cy="17"
        r="14"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeDasharray="2 5"
        className="text-fg-muted"
      />
      <circle cx="17" cy="17" r="1.4" fill="currentColor" className="text-accent" />
    </svg>
  );
}

function GlyphFace() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden>
      <rect
        x="6.5"
        y="6.5"
        width="21"
        height="21"
        rx="3"
        stroke="currentColor"
        strokeOpacity="0.55"
        className="text-fg-muted"
      />
      <path
        d="M12 14H14M20 14H22"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="text-fg"
      />
      <path
        d="M12 21C14 22.5 20 22.5 22 21"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="text-fg-muted"
      />
      <path
        d="M9 9L11 11M25 9L23 11M9 25L11 23M25 25L23 23"
        stroke="currentColor"
        strokeWidth="1"
        className="text-accent"
      />
    </svg>
  );
}
