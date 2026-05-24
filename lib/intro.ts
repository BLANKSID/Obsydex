/**
 * Site intro timing - coordinated with `components/Loader.tsx`.
 *
 * Sequence (all times in ms from page mount):
 *
 *   0      hash starts scrambling
 *   1240   hash fully locked (gold)
 *   1500   MORPH BEGINS - the hash element itself transforms:
 *            · brackets fade out fast (220ms) - too thin to morph cleanly
 *            · width animates from hash-width to chip-width
 *            · background fades transparent → bg-bg-elev/50
 *            · border fades transparent → accent/30
 *            · border-radius animates 0 → 9999px (pill)
 *            · padding grows 0 → 4px 12px
 *            · transform translates centre → chip's measured centre
 *            · INSIDE: hash text fades out (280ms), chip text + dot
 *              fade in (delayed 380ms, 280ms)
 *          The element STAYS at opacity 1 the whole time - the user
 *          sees one continuous element transforming, not a fade-and-
 *          replace. That's the "convert into the chip" feel.
 *   2050   hero intro begins - chip + everything else fade up. The
 *          real chip materialises in the same spot the morphed hash is
 *          landing, so the loader's morph proxy and the real chip
 *          align pixel-perfectly during the handoff.
 *   2300   MORPH ENDS - the loader element is now visually identical
 *          to the chip, sitting at the chip's exact position. The dark
 *          overlay (veil) begins its fade-out from here.
 *   2900   overlay fully invisible - by this point the real hero chip
 *          is at ~77% intro opacity and continues its settle motion.
 *   2950   loader hard-unmounts (safety).
 *   3150   hero intro finishes (final focus + settle motion).
 *
 * Numbers are duplicated here (rather than imported from Loader.tsx)
 * for two reasons:
 *   1. The Loader stays self-contained and readable top-to-bottom.
 *   2. framer-motion's `transition.delay` must be a plain number at
 *      call-site, not a computed expression that drags in side
 *      effects from the Loader module.
 */

/** When the hash starts morphing to the chip. Mirrors Loader.tsx. */
export const LOADER_MORPH_START_MS = 1500;

/** Duration of the hash → chip morph. Mirrors Loader.tsx. */
export const LOADER_MORPH_DURATION_MS = 800;

/** When the hash has fully arrived at the chip position. */
export const LOADER_MORPH_END_MS =
  LOADER_MORPH_START_MS + LOADER_MORPH_DURATION_MS;

/**
 * Mirrors `HIDE_AT_MS` in components/Loader.tsx (overlay fade start).
 * Equal to LOADER_MORPH_END_MS - the veil only starts dissolving
 * AFTER the morph completes, so the user sees the whole transformation
 * happen against a dark backdrop before the page appears.
 */
export const LOADER_HIDE_AT_MS = LOADER_MORPH_END_MS;

/** Mirrors `FADE_OUT_MS` in components/Loader.tsx (overlay fade dur). */
export const LOADER_FADE_OUT_MS = 600;

/**
 * Delay (ms after page mount) before hero intro animations begin.
 *
 * Starts WITH the morph (1500ms). The whole hero fade-in happens
 * UNDER the still-opaque loader veil - so by the time the veil starts
 * to dissolve (LOADER_MORPH_END_MS = 2300ms), every hero element
 * (chip, headline, phone, etc.) is already at opacity 1, just hidden
 * behind the dark overlay.
 *
 * This matters most for the eyebrow chip during the morph handoff.
 * Earlier timings had the chip fading in (0 → 1) while the morph
 * proxy was simultaneously fading out (1 → 0). The two overlapping
 * opacity ramps composed to a perceptible "dip" in the middle -
 * roughly 75% at t=2600ms - which the user reads as a flicker / blink
 * at the chip area as the loader leaves.
 *
 * With the chip already at opacity 1 by the time the proxy starts
 * fading, the chip is a fully-opaque pixel underneath the fading
 * proxy. Compositing math: visible = chip + (1 − chip) × proxy = 1,
 * always. No dip, no blink - the chip is a solid backdrop that the
 * proxy can fade away from cleanly.
 */
export const INTRO_DELAY_MS = LOADER_MORPH_START_MS;

/**
 * Duration of intro fade-in animations. Sized to complete by morph
 * end, so the hero is fully rendered behind the still-opaque loader
 * veil and ready to be revealed by the veil's fade. See INTRO_DELAY_MS
 * for the reasoning.
 */
export const INTRO_DURATION_MS = LOADER_MORPH_DURATION_MS;

/** Easing for all intro animations. Same curve the loader uses. */
export const INTRO_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Pre-built framer-motion `transition` object for the most common
 * intro case: a directional rise (y + scale + blur + opacity) that
 * lands as the loader leaves.
 *
 * Note: framer-motion takes durations and delays in SECONDS, not ms.
 */
export const INTRO_TRANSITION = {
  duration: INTRO_DURATION_MS / 1000,
  delay: INTRO_DELAY_MS / 1000,
  ease: INTRO_EASE,
} as const;
