"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, useTransform } from "framer-motion";
import { useScrollProgress } from "@/lib/useScrollProgress";
import { INTRO_TRANSITION } from "@/lib/intro";
import { HeroOverlay } from "./HeroOverlay";

// React Three Fiber must be client-only; SSR-ing the canvas throws on Node.
const PhoneScene = dynamic(
  () => import("./PhoneScene").then((m) => m.PhoneScene),
  { ssr: false, loading: () => null },
);

/**
 * The hero is a tall section (340vh mobile, 420vh desktop) whose inner is
 * sticky-pinned for its entire range. The first ~70% of scroll plays the
 * phone storyboard (text → black → glass shine → reveal → snapshot UI).
 * The last viewport-worth of scroll is the "freeze + cross-fade" window:
 *
 *   - The phone scene stays exactly where it settled (no exit drift).
 *   - The hero contents (canvas + overlay) fade opacity 1 → 0.
 *   - The next section (<Problem/>) overlaps this same scroll range via a
 *     negative top margin and a sticky-pinned header, fading opacity 0 → 1.
 *
 *   To the user: the page appears to FREEZE on the settled phone, and the
 *   next component fades in over it - no parallax, no scroll motion.
 *
 * `freezeStart` is the progress value at which the storyboard ends and the
 * cross-fade begins. We compute it from the actual runway height so the
 * storyboard always finishes at exactly `(runway − 2 × viewport)` of scroll
 * - keeping the original animation pacing identical on every breakpoint.
 */
export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const progress = useScrollProgress(sectionRef);

  // Initial guess matches the desktop runway; gets corrected on mount.
  const [freezeStart, setFreezeStart] = useState(0.6875);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const compute = () => {
      const h = el.getBoundingClientRect().height;
      const vh = window.innerHeight;
      const total = h - vh;
      if (total <= 0) return;
      // Reserve one viewport-worth of scroll for the cross-fade; the rest
      // belongs to the phone storyboard.
      const story = Math.max(total - vh, total * 0.5);
      setFreezeStart(story / total);
    };

    compute();
    window.addEventListener("resize", compute);
    return () => window.removeEventListener("resize", compute);
  }, []);

  // Story-space progress. The global progress is [0..1] over the full
  // runway including the freeze tail; storyProgress squashes that so the
  // storyboard sees [0..1] over only the first `freezeStart` portion and
  // then saturates at 1 for the cross-fade window. Consumers (PhoneScene,
  // PhoneModel, HeroOverlay) keep their existing 0→1 storyboard windows
  // untouched - the freeze is invisible to them.
  const storyProgress = useTransform(progress, (p) =>
    Math.min(1, p / Math.max(freezeStart, 0.0001)),
  );

  // Exit-space progress: 0 at the start of the freeze window, 1 at the
  // end. PhoneModel uses this to stagger the on-screen UI fade ahead of
  // the phone-body fade - the snapshot content powers down first, then
  // the body dissolves - which reads as a "screen goes dark, then phone
  // disappears" rather than a uniform whole-scene fade.
  const exitProgress = useTransform(progress, [freezeStart, 1], [0, 1]);

  // Hero contents fade out during the freeze window. The bg ambience stays
  // (so the page never reveals a hard seam to the section below); only the
  // phone canvas + headline overlay cross-fade with the next section.
  //
  // The hero and the Problem header occupy overlapping regions of the
  // viewport (phone centred horizontally, headline left-aligned but wide
  // enough to extend past the phone), so a *simultaneous* cross-fade
  // looks visually busy - phone bezel and headline serifs share the
  // same area at the same time. To avoid that we run a sequential
  // hand-off: the phone fades out over the FIRST half of the freeze
  // window, then the Problem header fades in over the SECOND half. No
  // shared screen time, no "two layered things at once" feel. The bg
  // ambience stays at full opacity throughout so the brief moment in
  // between never reads as a blank frame - just dark + warm gradient.
  const heroOpacity = useTransform(
    progress,
    [freezeStart, freezeStart + 0.5 * (1 - freezeStart)],
    [1, 0],
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-[340vh] md:h-[420vh]"
      aria-label="Hero"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Background ambience: warm radial fade + faint grid. Stays at
            full opacity through the cross-fade so the dark/warm tone of the
            hero blends seamlessly into the Problem section above it.
            The mask-image vignette fades the bottom ~35% of the layer
            to transparent so the grid never terminates in a hard
            horizontal line where the sticky container ends - instead
            it tapers off into the body bg, hiding the section seam. */}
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

        {/* Everything that should cross-fade out lives inside this layer. */}
        <motion.div
          style={{ opacity: heroOpacity }}
          className="absolute inset-0"
        >
          {/* INTRO wrapper: phone canvas + headline overlay fade in
              as the loader's morphed hash settles onto the page.

              This animates OPACITY ONLY - deliberately no y, scale, or
              blur transforms. Earlier versions had a "rise into focus"
              with y: +14 → 0, scale: 1.03 → 1, blur: 8px → 0, which
              looked nice in isolation but caused a visible "blink" /
              settling motion at the chip during the loader → hero
              handoff:

                · The Loader measures the chip's position when the
                  morph fires (at t=1500ms). At that moment the wrapper
                  is at its initial state (y=+14), so the chip's
                  measured position is y+14. The morph proxy lands
                  there.
                · The real chip is inside this wrapper, so it inherits
                  the wrapper's animating transforms. While the proxy
                  is fading out at y+14, the real chip is sliding from
                  y+14 → y+0 with a blur clearing. The two no longer
                  share the exact same visual state.
                · User perceives a "blink" - the chip area shifts and
                  re-focuses during the handoff.

              By stripping the wrapper down to opacity-only, the chip's
              measured position == its final position. The proxy lands
              exactly where the chip lives permanently, and the chip is
              at that same position throughout the handoff. No
              repositioning, no blur differential, no blink.

              The bg ambience above is excluded because it matches the
              loader's bg ambience pixel-for-pixel - leaving it at full
              opacity throughout means the loader's fade reveals only
              new foreground (phone + chip + text), never a bg flash.

              Timing shared with Nav via lib/intro.ts. */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={INTRO_TRANSITION}
            className="absolute inset-0"
            style={{ willChange: "opacity" }}
          >
            <PhoneScene
              progress={storyProgress}
              exitProgress={exitProgress}
            />
            <HeroOverlay progress={storyProgress} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
