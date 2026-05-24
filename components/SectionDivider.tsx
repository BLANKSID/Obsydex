/**
 * A near-invisible hairline that punctuates major content boundaries.
 *
 * Placement is deliberate. Used ONLY at "topic break" seams between
 * standalone sections (Problem → HowItWorks, HowItWorks → Architecture,
 * Architecture → EarlyAccess). It is NOT placed at:
 *
 *   • Hero → Problem
 *       The hero is sticky-pinned (h-[340vh]) and the Problem section
 *       overlaps via -mt-[200vh] to cross-fade its headline in OVER
 *       the still-pinned phone. A hairline drawn across that seam
 *       would print right through the morph.
 *
 *   • EarlyAccess → Footer
 *       The footer already carries `border-t border-border` plus its
 *       own internal `hairline my-14` before the chip-nav. A divider
 *       here would double up against those.
 *
 * The line is constrained to the same max-w-7xl column the sections
 * use, so it aligns with the editorial column rather than running
 * edge-to-edge.
 */
export function SectionDivider() {
  return (
    <div aria-hidden className="mx-auto w-full max-w-7xl px-6">
      <div className="hairline" />
    </div>
  );
}
