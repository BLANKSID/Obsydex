"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// useLayoutEffect warns on SSR - alias to useEffect on the server.
const useIsoLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * PRAMA loader - hash-anchor with TRUE shared-element morph.
 *
 *   A 16-character hex hash sits at centre, scrambling as if being
 *   computed. Character-by-character, left to right, it locks into a
 *   final value - each locked character shifts from dim white to a
 *   warm gold with a subtle glow, like a notarisation landing.
 *
 *   Then the hash element itself TRANSFORMS into the hero's eyebrow
 *   chip. Not a fade-and-replace - a continuous geometric morph. In a
 *   single 800ms gesture the same DOM element:
 *
 *     · slides to the chip's measured centre (translate3d)
 *     · shrinks its width from hash-width to chip-width
 *     · grows a pill background (transparent → bg-bg-elev/50)
 *     · grows a gold border (transparent → accent/30)
 *     · rounds its corners 0 → 9999px
 *     · grows padding 0 → 4px / 12px
 *     · crossfades its inner text from the hex hash to
 *       "● Proof-of-life protocol · v1.0"
 *
 *   The container stays at opacity 1 the entire time. The user sees a
 *   single element converting into the chip, not a thing fading away
 *   while another thing appears. When the morph completes, the dark
 *   backdrop dissolves to reveal the rest of the hero - and the real
 *   <Chip> in HeroOverlay (sitting at the exact same position with
 *   identical styling) takes over from the morph proxy seamlessly.
 *
 *   The whole sequence - hash being computed, hash being anchored,
 *   hash becoming protocol - *is* the product narrative. PRAMA's
 *   whole proposition is anchoring a cryptographic hash of a moment;
 *   the loader literally shows that act and then hands the anchored
 *   proof off to the page.
 *
 * Display:
 *
 *     ──────────────────────────         <-- faint bracket (fades early)
 *     7F3A · 9D2C · 4B81 · E0F2          <-- monospace, morphs to chip
 *     ──────────────────────────         <-- faint bracket (fades early)
 *
 * Implementation notes:
 *   • No framer-motion in this component. Earlier iterations used
 *     <AnimatePresence>+<motion.div> for the exit fade, but on
 *     React 19 + Next 15 RSC the AnimatePresence exit was unreliable
 *     and occasionally left the overlay stuck on screen. We now drive
 *     all transitions with plain CSS plus a hard unmount timeout, so
 *     the overlay *cannot* get stuck.
 *   • The morph target (real chip) is measured at MORPH START via
 *     querySelector for [data-morph-target="eyebrow"]. This works
 *     even though the chip is at opacity 0 (inside Hero's intro
 *     wrapper) because layout dimensions are computed independently
 *     of opacity. If the target can't be found we fall back to a
 *     generic upward fly.
 *   • Width is animated explicitly (CSS can't interpolate `auto`),
 *     so we capture the hash text's natural rendered width with a
 *     useLayoutEffect on first paint, then animate to the chip's
 *     measured width when the morph fires.
 *   • The scramble runs off a single setInterval that reads a closure
 *     variable for the "locked count", so the resolve-step timers
 *     don't need to retrigger the effect.
 *   • Initial state (`PLACEHOLDER` middle-dots) is deterministic so
 *     SSR/CSR match - the scramble only starts in useEffect.
 *
 * Timeline (see lib/intro.ts for the canonical numbers):
 *   0      overlay paints; hash is "····"; scroll locked
 *   0      scramble interval starts (50ms cadence)
 *   280ms  bracket hairlines finish drawing in from centre
 *   280ms  first character locks; one more every 60ms
 *   1240ms last character locks (full hash visible)
 *   1500ms MORPH BEGINS - single 800ms gesture transforms the hash
 *          element into the chip:
 *            · brackets fade out (220ms) - too thin to morph cleanly
 *            · hash text fades out (280ms) - making room for chip text
 *            · width animates from hash-width to chip-width
 *            · bg / border / radius / padding all animate to chip
 *            · transform translates centre → chip's centre
 *            · chip text + dot fade in at +380ms (mid-morph)
 *          The container stays at opacity 1 throughout - it transforms,
 *          it doesn't fade. The user sees ONE element converting.
 *   2050ms hero intro begins - chip + everything else fade up. The
 *          real chip materialises in the same spot the morphed hash
 *          is converging on.
 *   2300ms MORPH ENDS - morphed element is now visually identical to
 *          the chip, sitting at the chip's exact position. The dark
 *          backdrop begins its own fade-out from here.
 *   2900ms overlay fully invisible - by this point the real chip in
 *          HeroOverlay is ~77% intro opacity and continues its settle.
 *   2950ms `unmount` flips, overlay removed from DOM (safety unmount
 *          even if the CSS transitions were skipped).
 */

const TARGET_HASH = "7F3A9D2C4B81E0F2"; // 16 hex chars, picked for visual balance
const HEX = "0123456789ABCDEF";
const PLACEHOLDER = "·";
const TOTAL_CHARS = TARGET_HASH.length;

const SCRAMBLE_INTERVAL_MS = 50;
const RESOLVE_START_MS = 280;
const RESOLVE_STEP_MS = 60;
const RESOLVE_END_MS = RESOLVE_START_MS + TOTAL_CHARS * RESOLVE_STEP_MS;

// Morph timings. MUST stay in sync with lib/intro.ts - the hero's
// chip intro is timed so the real chip is at full opacity right as
// the loader overlay finishes fading, taking over from the morphed
// element seamlessly.
const MORPH_START_MS = 1500;
const MORPH_DURATION_MS = 800;
// Text crossfade inside the morph: hash fades out at start, chip
// fades in mid-way. Both are quick so the swap feels decisive.
const TEXT_FADE_MS = 280;
const CHIP_TEXT_FADE_IN_DELAY_MS = 380;
const BRACKET_FADE_MS = 220;

// Overlay (dark veil) fade. Starts AFTER the morph completes so the
// user sees the full morph happen against the dark backdrop - the
// element clearly transforms into the chip - and then the veil
// dissolves to reveal the rest of the page behind it.
const HIDE_AT_MS = MORPH_START_MS + MORPH_DURATION_MS; // 2300
const FADE_OUT_MS = 600;
const UNMOUNT_AT_MS = HIDE_AT_MS + FADE_OUT_MS + 50;

// Chip styling - these MUST match the actual <Chip tone="gold"> in
// HeroOverlay so the morphed element is visually indistinguishable
// from the real chip when it lands. Hard-coded rather than imported
// from theme tokens because we need raw rgba values to interpolate
// from "transparent" on the morph in/out.
const CHIP_BG = "rgba(16, 14, 10, 0.5)"; // matches bg-bg-elev/50
const CHIP_BORDER = "rgba(212, 184, 138, 0.3)"; // matches border-accent/30
const CHIP_PADDING_X = 12; // px-3
const CHIP_PADDING_Y = 4; // py-1

type ChipMorph = {
  /** Pixels to translate the hash centre to the chip centre. */
  tx: number;
  ty: number;
  /** Final width of the morphed element (matches chip's measured width). */
  width: number;
  /** Final height of the morphed element (matches chip's measured height). */
  height: number;
};

export function Loader() {
  // The loader's morph target lives in the homepage's HeroOverlay (the
  // eyebrow chip). On any other route the morph would fall back to a
  // generic upward fly, which reads as broken motion - and there's no
  // narrative payoff on a content page anyway. We hard-gate the loader
  // to the homepage so deep-linking into /blueprint (or returning via
  // back-nav) feels like opening a document, not booting the protocol.
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [chars, setChars] = useState<string[]>(() =>
    Array(TOTAL_CHARS).fill(PLACEHOLDER),
  );
  const [lockedCount, setLockedCount] = useState(0);
  const [morphing, setMorphing] = useState(false);
  const [hide, setHide] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  // Hash element ref so we can measure its centre at morph time and
  // compute the exact translate offset to land on the chip.
  const hashRef = useRef<HTMLDivElement>(null);
  // Ref to the hash text content (the actual hex chars) so we can
  // measure its natural rendered width BEFORE the morph starts.
  // We need a numeric pixel width to animate FROM, because CSS
  // transitions can't interpolate `auto → 220px`.
  const hashTextRef = useRef<HTMLDivElement>(null);
  // Natural rendered width of the hash text. Captured once after the
  // first paint via useLayoutEffect; null until measured.
  const [hashWidth, setHashWidth] = useState<number | null>(null);
  // Chip morph target. Initially null; populated when the morph begins
  // (we measure as late as possible so any layout settling has
  // completed and the chip is in its final position).
  const [chipMorph, setChipMorph] = useState<ChipMorph | null>(null);

  // Measure the hash text's natural width as soon as it's painted. We
  // need this BEFORE the morph starts so we can hand the CSS engine a
  // numeric `from` value for the width animation. useLayoutEffect runs
  // synchronously between the DOM update and the browser paint, so the
  // user never sees a layout flash.
  useIsoLayoutEffect(() => {
    if (!isHome) return;
    if (hashTextRef.current) {
      setHashWidth(hashTextRef.current.getBoundingClientRect().width);
    }
  }, [isHome]);

  useEffect(() => {
    // Skip the entire setup on non-home routes. The early return at
    // the bottom of the component prevents the overlay from rendering,
    // but without this guard the scroll lock + timers would still
    // fire (hooks run before any conditional return).
    if (!isHome) return;

    // Lock page scroll for the duration of the loader. The hero's
    // sticky scroll math assumes the user starts at scrollY=0, and
    // Lenis can otherwise pick up wheel events that fire before we
    // finish.
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    // Closure-tracked locked count. The scramble interval reads this
    // directly so it doesn't need to retrigger the effect every time
    // a character locks (which would also restart the interval).
    let locked = 0;
    let alive = true;

    const scrambleId = window.setInterval(() => {
      if (!alive) return;
      setChars((prev) => {
        const next = [...prev];
        for (let i = locked; i < TOTAL_CHARS; i++) {
          next[i] = HEX[Math.floor(Math.random() * 16)];
        }
        return next;
      });
    }, SCRAMBLE_INTERVAL_MS);

    // Schedule one lock per character, left-to-right.
    const resolveTimers: number[] = [];
    for (let i = 0; i < TOTAL_CHARS; i++) {
      const id = window.setTimeout(() => {
        locked = i + 1;
        setLockedCount(i + 1);
        setChars((prev) => {
          const next = [...prev];
          next[i] = TARGET_HASH[i];
          return next;
        });
      }, RESOLVE_START_MS + i * RESOLVE_STEP_MS);
      resolveTimers.push(id);
    }

    // Kick off the morph. Measure the target NOW (rather than at mount)
    // so any post-hydration layout shifts have settled - measurements
    // taken at mount can be 1-2px off if fonts are still loading or if
    // the hero scene is still calculating its sticky sizing.
    const morphTimer = window.setTimeout(() => {
      const target = document.querySelector<HTMLElement>(
        '[data-morph-target="eyebrow"]',
      );
      const hash = hashRef.current;
      if (target && hash) {
        const targetRect = target.getBoundingClientRect();
        const hashRect = hash.getBoundingClientRect();
        // We want the hash's CENTRE to end up at the target's CENTRE,
        // so the delta is (targetCentre − hashCentre). Because we're
        // applying transform on the hash, this delta is what
        // translate3d() needs to move us there. Width/height match the
        // chip exactly so the morphed element is visually identical to
        // the real chip when it lands.
        //
        // Both rects are taken in viewport coordinates AT THIS MOMENT.
        // For the delta to remain correct after the loader unmounts,
        // the page layout must NOT shift when our scroll lock is
        // released. We achieve that with `scrollbar-gutter: stable` on
        // <html> (see app/globals.css), which reserves the scrollbar
        // gutter even while overflow:hidden is applied below - without
        // it, removing the scrollbar would widen the page and shift
        // the chip ~8px right, leaving the morphed proxy hanging to
        // the right of where the real chip ends up.
        setChipMorph({
          tx: targetRect.left + targetRect.width / 2
            - (hashRect.left + hashRect.width / 2),
          ty: targetRect.top + targetRect.height / 2
            - (hashRect.top + hashRect.height / 2),
          width: targetRect.width,
          height: targetRect.height,
        });
      }
      // We stop the scramble interval as the morph begins - by this
      // point all characters are locked anyway, but stopping it means
      // the morphing element isn't doing pointless state updates
      // during its flight.
      clearInterval(scrambleId);
      setMorphing(true);
    }, MORPH_START_MS);

    // Start the OVERLAY (dark veil) fade. By now the hash element has
    // morphed into a chip-shaped pill at the chip's exact position;
    // the dark backdrop dissolves to reveal the hero page underneath,
    // and the real chip in HeroOverlay takes over from the morph proxy.
    const hideTimer = window.setTimeout(() => {
      setHide(true);
      document.documentElement.style.overflow = prevOverflow;
    }, HIDE_AT_MS);

    // Hard unmount timeout - guarantees the overlay leaves the DOM
    // even if the CSS transitions are dropped (paused tab, GPU stutter).
    const unmountTimer = window.setTimeout(() => {
      setUnmounted(true);
    }, UNMOUNT_AT_MS);

    return () => {
      alive = false;
      clearInterval(scrambleId);
      resolveTimers.forEach(clearTimeout);
      clearTimeout(morphTimer);
      clearTimeout(hideTimer);
      clearTimeout(unmountTimer);
      document.documentElement.style.overflow = prevOverflow;
    };
  }, [isHome]);

  if (!isHome) return null;
  if (unmounted) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-bg"
      style={{
        opacity: hide ? 0 : 1,
        pointerEvents: hide ? "none" : "auto",
        transition: `opacity ${FADE_OUT_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
      }}
      aria-busy={hide ? undefined : "true"}
      aria-hidden={hide ? "true" : undefined}
      aria-label="PRAMA anchoring proof"
    >
      {/* Bg ambience - identical to the hero's, so the cross-fade out
          reveals matching pixels behind. */}
      <div
        className="absolute inset-0 grid-overlay"
        style={{
          WebkitMaskImage:
            "linear-gradient(to bottom, #000 0%, #000 55%, transparent 95%)",
          maskImage:
            "linear-gradient(to bottom, #000 0%, #000 55%, transparent 95%)",
        }}
      >
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_30%,rgba(212,184,138,0.07),transparent_70%)]" />
      </div>

      {/* Inner content group. The HASH inside is what morphs into the
          chip; the BRACKETS fade out separately at morph start because
          thin hairlines look weird when scaled to tiny sizes. */}
      <div className="relative flex flex-col items-center gap-4">
        {/* Top bracket - fades on morph start, doesn't follow the flight */}
        <div
          className="prama-loader-bracket h-px w-[260px] bg-accent/35 md:w-[360px]"
          aria-hidden
          style={{
            opacity: morphing ? 0 : 1,
            transition: `opacity ${BRACKET_FADE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        />

        {/* MORPH CONTAINER - this is the single element that physically
            transforms into the chip. Every visual property of the chip
            (width, background, border, border-radius, padding) is
            animated on THIS div, while the text content swaps inside
            via a crossfade. The element stays at opacity 1 the entire
            time - the user sees one continuous element changing shape,
            not a fade-and-replace.

            Layout: position relative with both text layers absolutely
            positioned and centred. The CONTAINER's width is animated
            explicitly from the measured hash text width to the measured
            chip width, so width can interpolate smoothly (CSS can't
            animate `auto`). Height is left to auto + min-height so the
            container snugly fits whichever text is currently visible. */}
        <div
          ref={hashRef}
          aria-live="polite"
          style={{
            // Geometry - animates from hash size at viewport centre to
            // chip size at the chip's measured location.
            width:
              morphing && chipMorph
                ? `${chipMorph.width}px`
                : hashWidth != null
                  ? `${hashWidth}px`
                  : "auto",
            minHeight:
              morphing && chipMorph
                ? `${chipMorph.height}px`
                : "1.5em",
            transform:
              morphing && chipMorph
                ? `translate3d(${chipMorph.tx}px, ${chipMorph.ty}px, 0)`
                : morphing
                  // Fallback if the chip couldn't be measured - fly
                  // upward to roughly where the chip would be.
                  ? "translate3d(0, -40vh, 0)"
                  : "translate3d(0, 0, 0)",
            transformOrigin: "center",

            // Chip-shape styling - these CSS properties animate
            // independently from "naked text" to "pill chip". All on
            // the same timing curve so they feel like one motion.
            backgroundColor: morphing ? CHIP_BG : "rgba(16, 14, 10, 0)",
            border: "1px solid",
            borderColor: morphing ? CHIP_BORDER : "rgba(212, 184, 138, 0)",
            borderRadius: morphing ? "9999px" : "0px",
            paddingLeft: morphing ? `${CHIP_PADDING_X}px` : "0px",
            paddingRight: morphing ? `${CHIP_PADDING_X}px` : "0px",
            paddingTop: morphing ? `${CHIP_PADDING_Y}px` : "0px",
            paddingBottom: morphing ? `${CHIP_PADDING_Y}px` : "0px",

            // Layout for the two stacked text layers.
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
            boxSizing: "border-box",

            // Single transition spec covering every animated property.
            // The same cubic-bezier across all properties means width,
            // bg, border, padding, radius, and transform all "arrive"
            // together - that synchronicity is what reads as a single
            // morphing element rather than several things changing.
            transition: [
              `width ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              `min-height ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              `transform ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              `background-color ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              `border-color ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              `border-radius ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
              `padding ${MORPH_DURATION_MS}ms cubic-bezier(0.65, 0, 0.35, 1)`,
            ].join(", "),
            willChange:
              "transform, width, background-color, border-color, border-radius, padding",
          }}
        >
          {/* HASH TEXT LAYER - visible until morph starts, then fades
              out fast. Position absolute so it doesn't fight with the
              chip text for the container's natural width (the hash is
              wider; we want the container width to be CHIP-sized at
              the end). */}
          <div
            ref={hashTextRef}
            className="font-mono uppercase tabular-nums text-[15px] tracking-[0.16em] md:text-[20px] md:tracking-[0.22em] select-none whitespace-nowrap"
            style={{
              opacity: morphing ? 0 : 1,
              transition: `opacity ${TEXT_FADE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
              // Centred regardless of container width.
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%)",
              willChange: "opacity",
            }}
          >
            {[0, 1, 2, 3].map((group) => (
              <Fragment key={group}>
                {group > 0 && (
                  <span className="mx-1.5 text-accent/30 md:mx-2.5">·</span>
                )}
                {chars
                  .slice(group * 4, group * 4 + 4)
                  .map((c, i) => {
                    const idx = group * 4 + i;
                    const isLocked = idx < lockedCount;
                    return (
                      <span
                        key={idx}
                        className={
                          isLocked ? "text-accent" : "text-fg/35"
                        }
                        style={{
                          transition:
                            "color 220ms ease, text-shadow 220ms ease",
                          textShadow: isLocked
                            ? "0 0 8px rgba(212,184,138,0.28)"
                            : "none",
                        }}
                      >
                        {c}
                      </span>
                    );
                  })}
              </Fragment>
            ))}
          </div>

          {/* CHIP TEXT LAYER - invisible until mid-morph, then fades
              in. Same content + styling as the real <Chip tone="gold">
              in HeroOverlay so the morphed element is visually
              indistinguishable from the real chip when it lands. */}
          <div
            className="font-mono uppercase tracking-[0.18em] text-[10.5px] text-accent inline-flex items-center gap-2 whitespace-nowrap"
            style={{
              opacity: morphing ? 1 : 0,
              transition: `opacity ${TEXT_FADE_MS}ms cubic-bezier(0.22, 1, 0.36, 1) ${
                morphing ? CHIP_TEXT_FADE_IN_DELAY_MS : 0
              }ms`,
              willChange: "opacity",
            }}
            aria-hidden
          >
            <span className="dot text-accent" />
            Proof-of-life protocol · v1.0
          </div>
        </div>

        {/* Bottom bracket - fades on morph start, same as top */}
        <div
          className="prama-loader-bracket h-px w-[260px] bg-accent/35 md:w-[360px]"
          aria-hidden
          style={{
            opacity: morphing ? 0 : 1,
            transition: `opacity ${BRACKET_FADE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
          }}
        />
      </div>
    </div>
  );
}
