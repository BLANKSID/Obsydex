"use client";

import { motion, useTransform, type MotionValue } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Stat } from "@/components/ui/Stat";

type Props = {
  progress: MotionValue<number>;
};

// "Mean blockchain anchor" lived here previously. Removed because the
// blockchain-anchor surface is being de-emphasised across the site and
// the stat would point at material the rest of the page no longer
// claims. The remaining three are the live, accurate boast.
const STATS = [
  { value: "0", label: "Bytes of plaintext stored" },
  { value: "2%", label: "Max daily battery drain" },
  { value: "~3ms", label: "Per snapshot chain hash" },
];

export function HeroOverlay({ progress }: Props) {
  // ---- Opening composition (headline + CTAs + stats)
  // Fully visible at progress 0 (text-only frame). Cross-fades with the
  // black "fade-to-black" handled inside PhoneModel (which runs 0.05 → 0.20).
  // Text completes its fade slightly before the black hits full opacity so
  // it doesn't read against a near-black background.
  const openingOpacity = useTransform(progress, [0, 0.03, 0.16], [1, 1, 0]);
  const openingY = useTransform(progress, [0, 0.16], [0, -24]);
  const openingBlur = useTransform(progress, [0, 0.16], [0, 8]);
  const openingFilter = useTransform(openingBlur, (b) => `blur(${b}px)`);

  // ---- Scroll hint fades the moment the user starts.
  const hintOpacity = useTransform(progress, [0, 0.04], [1, 0]);

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* ----- Opening composition (headline + CTAs + stats) ----- */}
      <motion.div
        style={{ opacity: openingOpacity, y: openingY, filter: openingFilter }}
        className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
      >
        {/* data-morph-target lets the Loader find this element on
            mount and animate the resolved hash's exit to land at this
            chip's exact position - the hash literally "becomes" the
            eyebrow chip. Wrapped in an inline-flex span so the data
            attribute lives on a DOM element the Loader can measure
            without needing to modify the Chip component itself. */}
        <span
          data-morph-target="eyebrow"
          className="mb-7 inline-flex"
        >
          <Chip tone="gold">
            <span className="dot text-accent" />
            Proof-of-life protocol · v1.0
          </Chip>
        </span>

        <h1 className="display text-balance text-[40px] leading-[1.04] sm:text-[56px] md:text-[80px] lg:text-[92px] md:leading-[0.96] max-w-[1100px]">
          Prove <em>reality</em>,
          <br />
          don&apos;t detect <em>fakes</em>.
        </h1>

        <p className="mt-7 max-w-[640px] text-balance text-[15.5px] leading-[1.6] text-fg-muted md:text-base">
          PRAMA is a cryptographic alibi engine that mathematically proves where you
          were, when you were there, producing court-admissible evidence that
          survives hostile legal scrutiny.
        </p>

        <div className="pointer-events-auto mt-9 flex flex-wrap items-center justify-center gap-3">
          <ButtonLink href="#early-access" variant="primary" size="lg" icon={<Arrow />}>
            Request early access
          </ButtonLink>
          <ButtonLink href="/blueprint" variant="secondary" size="lg">
            Read the blueprint
          </ButtonLink>
        </div>

        <div className="mt-16 grid w-full max-w-[720px] grid-cols-1 gap-y-8 sm:grid-cols-3">
          {STATS.map((s) => (
            <Stat key={s.label} value={s.value} label={s.label} />
          ))}
        </div>

        <motion.div
          style={{ opacity: hintOpacity }}
          className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-3"
        >
          <span className="mono text-[10.5px] uppercase tracking-[0.28em] text-fg-dim">
            Scroll
          </span>
          <span className="scroll-hint" aria-hidden />
        </motion.div>
      </motion.div>
    </div>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
