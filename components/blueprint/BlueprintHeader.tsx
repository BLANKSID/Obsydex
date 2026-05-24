"use client";

import { motion } from "framer-motion";
import { INTRO_EASE } from "@/lib/intro";
import { BLUEPRINT_SECTIONS } from "./data";

/**
 * BlueprintHeader, the page's hero block.
 *
 * Aesthetic continuity with the loader and the hero's eyebrow chip:
 *
 *   ─────────────────────────────         <-- bracket draws in
 *   PRAMA · SYSTEM ARCHITECTURE · v1.0    <-- eyebrow chip echo
 *   ─────────────────────────────         <-- bracket draws in
 *
 *   The Blueprint                         <-- serif display
 *   How PRAMA actually works,
 *   *from your lock screen down.*         <-- italic accent close
 *
 *   7 SECTIONS · ~10 MIN READ · v1.0      <-- meta strip
 *
 * The brackets reuse the same scaleX-from-centre keyframe as the
 * loader's hairlines so the page entry visually quotes the protocol
 * boot sequence; opening the dossier feels like opening another
 * proof, just longer.
 */
export function BlueprintHeader() {
  return (
    <header className="relative mx-auto w-full max-w-[1280px] px-6 pt-40 pb-28 md:px-8 md:pt-44 md:pb-32">
      {/* Warm radial bloom from the top, identical recipe to the hero
          ambience layer so the header doesn't read as a separate scene. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-[460px] bg-[radial-gradient(900px_460px_at_50%_0%,rgba(212,184,138,0.08),transparent_70%)]"
      />

      <div className="relative flex flex-col items-center text-center">
        {/* Top bracket - draws in from centre, same gesture as the loader. */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: INTRO_EASE, delay: 0.05 }}
          style={{ transformOrigin: "50% 50%" }}
          className="h-px w-[180px] bg-accent/35 md:w-[260px]"
        />

        {/* Eyebrow chip - same family as the hero's "Proof-of-life
            protocol · v1.0", but identified for this document. */}
        <motion.span
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: INTRO_EASE, delay: 0.25 }}
          className="mt-6 mb-6 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-bg-elev/50 px-3 py-1 mono uppercase tracking-[0.18em] text-[10.5px] text-accent"
        >
          <span className="dot text-accent" />
          System architecture · v1.0
        </motion.span>

        {/* Big display title. The accent close ("a market & IP landscape")
            sits in italic gold, matching the homepage h1 grammar. */}
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: INTRO_EASE, delay: 0.35 }}
          className="display text-balance text-[44px] leading-[1.02] sm:text-[64px] md:text-[88px] md:leading-[0.98] max-w-[980px]"
        >
          The <em>Blueprint</em>.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: INTRO_EASE, delay: 0.5 }}
          className="mt-7 max-w-[640px] text-balance text-[15.5px] leading-[1.65] text-fg-muted md:text-base"
        >
          How PRAMA actually works, from your phone's lock screen down to
          the cryptographic core that survives a courtroom. Seven sections,
          written from a user's view first.
        </motion.p>

        {/* Meta strip - read time / section count / version. Same mono
            typographic register as the chip + nav codes. */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: INTRO_EASE, delay: 0.65 }}
          className="mono mt-10 flex flex-wrap items-center justify-center gap-3 text-[10.5px] uppercase tracking-[0.22em] text-fg-dim"
        >
          <span className="inline-flex items-center gap-2">
            <span className="dot text-signal" />
            Live document
          </span>
          <Sep />
          <span>{BLUEPRINT_SECTIONS.length} sections</span>
          <Sep />
          <span>~10 min read</span>
          <Sep />
          <span>v1.0 · 2026</span>
        </motion.div>

        {/* Bottom bracket - mirrored draw-in below the meta strip. */}
        <motion.div
          initial={{ scaleX: 0, opacity: 0 }}
          animate={{ scaleX: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: INTRO_EASE, delay: 0.8 }}
          style={{ transformOrigin: "50% 50%" }}
          className="mt-10 h-px w-[180px] bg-accent/35 md:w-[260px]"
        />
      </div>
    </header>
  );
}

function Sep() {
  return (
    <span aria-hidden className="text-fg-dim/50">
      ·
    </span>
  );
}
