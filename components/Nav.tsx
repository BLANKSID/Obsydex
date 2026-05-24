"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { INTRO_TRANSITION } from "@/lib/intro";

/**
 * Nav - three glass pills with a coordinated "anchor lock" hover idiom.
 *
 * The site's identity is cryptographic anchoring: the loader takes a
 * 16-char hash, scrambles it, then locks it character-by-character
 * left-to-right while it morphs into the hero's eyebrow chip. The nav's
 * hover behaviour deliberately mirrors that gesture at a much smaller
 * scale so the whole page reads as one design language:
 *
 *   Central nav pill (the showpiece):
 *     · pill widens horizontally with a soft spring on enter
 *     · a gold hairline draws in from the centre BELOW the pill -
 *       same `scaleX 0 → 1` origin and easing as `.prama-loader-bracket`
 *     · each link reveals a tiny mono hex coordinate (01 / 02 / 03 / 04)
 *       that SCRAMBLES through random hex chars and LOCKS to its target
 *       value, staggered left-to-right per link - direct quote of the
 *       loader's character-by-character lock cadence
 *     · individual links: a frosted gold "lens" (bg-accent/7,
 *       border-accent/25) glides between hovered items via framer-motion
 *       `layoutId` shared-element animation, with a spring transition.
 *       The hovered link's text + code switch to accent gold with a
 *       subtle text-shadow glow (same glow used on locked loader chars)
 *
 *   Brand pill:
 *     · on hover, the `V1.0` mono label scrambles through hex for a few
 *       frames and locks BACK to `V1.0` - a tiny one-shot of the loader
 *     · the hexagon glyph picks up a soft gold drop-shadow
 *
 *   CTA pill:
 *     · a narrow gold gradient shimmer sweeps left → right once per
 *       hover entry, like a scan line passing over the surface
 *     · border warms from fg/8 to accent/35
 *
 * All hover affordances respect the `scrolled` padding transition, the
 * existing `INTRO_TRANSITION` mount fade, and don't change any link
 * semantics or hrefs.
 */

type NavLink = { label: string; href: string; code: string };

// Homepage anchors are written as "/#anchor" so the nav also works
// from /blueprint (or any future non-home route). A bare "#anchor"
// would only rewrite the current URL's hash and silently do nothing
// when the target id isn't in the current document.
const NAV_LINKS: NavLink[] = [
  { label: "Protocol", href: "/#problem", code: "01" },
  { label: "How it works", href: "/#how", code: "02" },
  { label: "Architecture", href: "/#architecture", code: "03" },
  { label: "Blueprint", href: "/blueprint", code: "04" },
];

const HEX = "0123456789ABCDEF";

export function Nav() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  // Whether the cursor is over the central nav pill. Drives the
  // pill-wide effects: widening, border warm, hairline draw-in,
  // hex-code reveal. Tracked at the pill level (not per-link) so all
  // four codes lock in sync as soon as the cursor crosses the pill,
  // exactly like the loader's hash starts resolving on a global tick.
  const [navHover, setNavHover] = useState(false);
  // Index of the currently hovered link within the nav, or null when
  // the cursor is over the pill but between links (a rare slice of
  // padding) or outside the pill entirely. Drives the layoutId lens.
  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 32);
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        // Wait for the loader to start fading, then cross-fade in with
        // it. See lib/intro.ts for the coordinated timing across Nav,
        // Hero, and Loader.
        transition={INTRO_TRANSITION}
        className={cn(
          "pointer-events-auto mx-auto flex w-full max-w-[1280px] items-center",
          "justify-between gap-3 px-5 py-4 md:px-8",
          "transition-[padding] duration-300",
          scrolled ? "py-3" : "py-5",
        )}
      >
        <BrandPill />
        <CenterNav
          navHover={navHover}
          activeIdx={activeIdx}
          onNavEnter={() => setNavHover(true)}
          onNavLeave={() => {
            setNavHover(false);
            setActiveIdx(null);
          }}
          onItemEnter={setActiveIdx}
        />
        <CTAPill />
      </motion.div>
    </header>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Central nav pill                                                    */
/* ──────────────────────────────────────────────────────────────────── */

function CenterNav({
  navHover,
  activeIdx,
  onNavEnter,
  onNavLeave,
  onItemEnter,
}: {
  navHover: boolean;
  activeIdx: number | null;
  onNavEnter: () => void;
  onNavLeave: () => void;
  onItemEnter: (idx: number) => void;
}) {
  return (
    <nav
      aria-label="Primary"
      onMouseEnter={onNavEnter}
      onMouseLeave={onNavLeave}
      className={cn(
        "relative hidden md:flex items-center rounded-full py-2 glass",
        // Pill widens horizontally on hover (px + gap grow). Animating
        // padding/gap rather than transform:scale keeps the text crisp
        // and the hit area honest - no fractional-pixel blur.
        "transition-all duration-300 ease-out",
        navHover
          ? "gap-1.5 px-3 border-accent/25 shadow-[0_0_0_1px_rgba(212,184,138,0.06),0_10px_30px_-14px_rgba(212,184,138,0.22)]"
          : "gap-1 px-2",
      )}
    >
      {NAV_LINKS.map((link, idx) => (
        <NavItem
          key={link.href}
          link={link}
          idx={idx}
          navHover={navHover}
          isActive={activeIdx === idx}
          onEnter={() => onItemEnter(idx)}
        />
      ))}

      {/* Hairline beneath the pill - draws in from centre using the
          exact same scaleX-origin gesture as the loader brackets
          (`.prama-loader-bracket`). Easing curve and origin are kept
          identical so the nav's hover state visually quotes the
          loader's anchor motion.

          Anchored via `inset-x-3` (equal left/right offsets) rather
          than `left:50% + width:% + translateX(-50%)`. The inset
          approach auto-sizes the line to the pill's interior and
          guarantees its natural centre lines up with the pill's
          centre - so the only thing the inline transform has to do is
          scaleX, with no risk of a translateX getting out of sync
          with the percentage width during the pill's own widening
          transition. */}
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute -bottom-[10px] inset-x-3",
          "h-px bg-accent/45 origin-center",
          "transition-[transform,opacity] duration-[500ms]",
          "ease-[cubic-bezier(0.22,1,0.36,1)]",
        )}
        style={{
          transform: navHover ? "scaleX(1)" : "scaleX(0)",
          opacity: navHover ? 1 : 0,
        }}
      />
    </nav>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Central nav - individual item                                       */
/* ──────────────────────────────────────────────────────────────────── */

function NavItem({
  link,
  idx,
  navHover,
  isActive,
  onEnter,
}: {
  link: NavLink;
  idx: number;
  navHover: boolean;
  isActive: boolean;
  onEnter: () => void;
}) {
  return (
    <a
      href={link.href}
      onMouseEnter={onEnter}
      // `isolate` establishes a stacking context on the link so the
      // lens's `-z-10` stays scoped under the link's own content
      // (instead of slipping behind the nav's glass background).
      className={cn(
        "relative isolate inline-flex items-center rounded-full",
        "px-3.5 py-1.5 text-[12.5px]",
        // Color is interpolated via inline style for text-shadow so the
        // glow lands on the same easing as the colour change.
      )}
      style={{
        color: isActive
          ? "var(--color-accent)"
          : navHover
            ? "var(--color-fg)"
            : "var(--color-fg-muted)",
        textShadow: isActive
          ? "0 0 10px rgba(212,184,138,0.28)"
          : "0 0 0 rgba(212,184,138,0)",
        transition: "color 220ms ease, text-shadow 220ms ease",
      }}
    >
      {/* Frosted gold "lens" - only the actively-hovered item renders
          one. Because every NavItem renders this same `layoutId`, when
          activeIdx changes from A to B framer-motion sees the lens
          unmount from A and mount on B with the same layoutId, and
          springs it across - a magnetic glide between items, no manual
          DOM measurement required.

          `initial={false}` skips the opacity-mount animation; otherwise
          every move between items would re-fade the lens from 0→1 on
          top of the spring, leaving a faint "trail" feel. With it off,
          the spring is the only visible motion as the lens glides. */}
      {isActive && (
        <motion.span
          layoutId="nav-lens"
          aria-hidden
          initial={false}
          className={cn(
            "absolute inset-0 -z-10 rounded-full",
            "bg-accent/[0.07] border border-accent/25",
            "shadow-[0_0_18px_-6px_rgba(212,184,138,0.35)_inset]",
          )}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 32,
            mass: 0.8,
          }}
        />
      )}

      {/* Hex coordinate + label live in a relative span so they paint
          above the absolutely-positioned lens. */}
      <span className="relative inline-flex items-center">
        <HexCode
          target={link.code}
          active={navHover}
          delay={idx * 40}
          highlighted={isActive}
        />
        <span>{link.label}</span>
      </span>
    </a>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Hex coordinate code                                                 */
/* ──────────────────────────────────────────────────────────────────── */

/**
 * Tiny mono hex label that performs the loader's signature anchor-lock
 * gesture in miniature: scrambles through random hex chars then locks
 * to its target value left-to-right. Rendered inline before each nav
 * link's label; the four codes lock in sequence across the pill, giving
 * the nav a "coordinate readout" feel that visually quotes the loader.
 *
 *   inactive → max-width: 0, opacity 0, margin 0 - collapses out of the
 *              flow entirely so the label sits exactly where it would
 *              without the code; no layout jump on hover-in/out.
 *   active   → grows to ~3.5ch, fades in, and begins the scramble after
 *              `delay` ms; characters lock 60ms apart.
 */
function HexCode({
  target,
  active,
  delay,
  highlighted,
}: {
  target: string;
  active: boolean;
  delay: number;
  highlighted: boolean;
}) {
  const [chars, setChars] = useState<string[]>(() => target.split(""));

  useEffect(() => {
    if (!active) {
      // Snap back to target chars on deactivate so the next hover-in
      // starts from a stable state. The visual cue is the opacity/
      // max-width collapse - the chars themselves don't need to fade.
      setChars(target.split(""));
      return;
    }

    let lockedCount = 0;
    let intervalId: number | undefined;

    // Stagger start so codes "land" left-to-right across the pill.
    const startTimer = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setChars((prev) =>
          prev.map((_, i) =>
            i < lockedCount
              ? target[i]
              : HEX[Math.floor(Math.random() * 16)],
          ),
        );
      }, 40);
    }, delay);

    // Schedule one lock per character, 60ms apart - the same cadence
    // as the loader's per-character resolve (RESOLVE_STEP_MS in
    // components/Loader.tsx).
    const lockTimers: number[] = [];
    for (let i = 0; i < target.length; i++) {
      const t = window.setTimeout(
        () => {
          lockedCount = i + 1;
        },
        delay + 80 + i * 60,
      );
      lockTimers.push(t);
    }

    // Final settle - stop the scramble interval once all chars are
    // locked and snap to the exact target string.
    const finalTimer = window.setTimeout(
      () => {
        if (intervalId !== undefined) clearInterval(intervalId);
        setChars(target.split(""));
      },
      delay + 80 + target.length * 60 + 20,
    );
    lockTimers.push(finalTimer);

    return () => {
      clearTimeout(startTimer);
      if (intervalId !== undefined) clearInterval(intervalId);
      lockTimers.forEach(clearTimeout);
    };
  }, [active, target, delay]);

  return (
    <span
      aria-hidden
      className={cn(
        "mono inline-block overflow-hidden whitespace-nowrap",
        "tabular-nums uppercase text-[9.5px] tracking-[0.18em]",
        "transition-all duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
      )}
      style={{
        maxWidth: active ? "3.5ch" : "0ch",
        opacity: active ? 1 : 0,
        marginRight: active ? "0.55em" : "0em",
        color: highlighted
          ? "var(--color-accent)"
          : "var(--color-fg-dim)",
      }}
    >
      {chars.join("")}
    </span>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Brand pill                                                          */
/* ──────────────────────────────────────────────────────────────────── */

/**
 * Brand pill - on hover, the `V1.0` mono label briefly scrambles
 * through hex and locks BACK to `V1.0`. A small, deliberate quote of
 * the loader's anchoring gesture as a wink to the protocol identity.
 * The hexagon glyph also picks up a soft gold drop-shadow.
 */
function BrandPill() {
  const [hovered, setHovered] = useState(false);

  return (
    <Link
      href="/"
      aria-label="PRAMA Home"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group inline-flex items-center gap-2 rounded-full px-4 py-2",
        "glass transition-all duration-300",
        hovered ? "border-accent/25" : "hover:border-fg/20",
      )}
    >
      <Logo glow={hovered} />
      <VersionLabel hovered={hovered} />
    </Link>
  );
}

function VersionLabel({ hovered }: { hovered: boolean }) {
  // 4-character display label. Each frame, non-dot characters scramble
  // to a random hex digit; after ~6 frames we lock back to the target.
  // The dot stays put so the label stays parseable as a version.
  const TARGET = "V1.0";
  const [chars, setChars] = useState<string[]>(() => TARGET.split(""));

  useEffect(() => {
    if (!hovered) {
      setChars(TARGET.split(""));
      return;
    }

    let frame = 0;
    const intervalId = window.setInterval(() => {
      frame += 1;
      if (frame > 6) {
        setChars(TARGET.split(""));
        clearInterval(intervalId);
        return;
      }
      setChars(
        TARGET.split("").map((c) =>
          c === "." ? "." : HEX[Math.floor(Math.random() * 16)],
        ),
      );
    }, 40);

    return () => clearInterval(intervalId);
  }, [hovered]);

  return (
    <span
      className={cn(
        "mono text-[10.5px] uppercase tracking-[0.22em] tabular-nums",
        "transition-colors duration-300",
        hovered ? "text-accent" : "text-fg-muted group-hover:text-fg",
      )}
    >
      {chars.join("")}
    </span>
  );
}

function Logo({ glow }: { glow: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width="18"
        height="18"
        viewBox="0 0 18 18"
        fill="none"
        aria-hidden
        className={cn(
          "text-accent transition-[filter] duration-300 ease-out",
          glow && "drop-shadow-[0_0_6px_rgba(212,184,138,0.55)]",
        )}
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
    </span>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  CTA pill                                                            */
/* ──────────────────────────────────────────────────────────────────── */

/**
 * CTA pill - on hover, a narrow gold-tinted gradient sweeps left → right
 * across the surface once per hover entry, like a scan line passing
 * over a sensor. Re-keyed on the hover flip via `motion.span key` so
 * the animation restarts cleanly every time the pill is re-entered.
 */
function CTAPill() {
  const [hovered, setHovered] = useState(false);
  // Bumped each time the cursor enters so the shimmer remounts and
  // replays from x:-120% even if the user wiggles in/out fast.
  const [enterCount, setEnterCount] = useState(0);

  return (
    <a
      href="/#early-access"
      onMouseEnter={() => {
        setHovered(true);
        setEnterCount((c) => c + 1);
      }}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "relative inline-flex items-center gap-2 rounded-full px-4 py-2 glass",
        "text-[12.5px] uppercase tracking-wide text-fg overflow-hidden",
        "transition-all duration-300",
        hovered ? "border-accent/35 bg-surface/80" : "",
      )}
    >
      {hovered && (
        <motion.span
          key={enterCount}
          aria-hidden
          initial={{ x: "-120%", opacity: 0 }}
          animate={{ x: "120%", opacity: 1 }}
          transition={{
            x: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
            opacity: { duration: 0.18 },
          }}
          className={cn(
            "pointer-events-none absolute inset-y-0 w-1/2",
            "bg-gradient-to-r from-transparent via-accent/25 to-transparent",
            // Tilt the shimmer a few degrees so it reads as a scan beam
            // rather than a flat wipe.
            "[transform-origin:center] skew-x-[-12deg]",
          )}
        />
      )}

      <span className="relative dot text-signal" />
      <span className="relative hidden sm:inline">Request access</span>
      <span className="relative sm:hidden">Access</span>
    </a>
  );
}
