import Link from "next/link";
import { cn } from "@/lib/cn";

/**
 * Morphic-style editorial footer:
 *
 *   ┌─ outro headline / status ──────────────────────────────────┐
 *   ├─ hairline ─────────────────────────────────────────────────┤
 *   │  brand + tagline           [chip][chip][chip][chip][chip]  │
 *   │                            [chip][chip][chip][chip][chip]  │
 *   ├─ giant low-contrast PRAMA watermark fills the bottom ──────┤
 *   │  © + court-admissible cert chip          status · socials  │
 *   └────────────────────────────────────────────────────────────┘
 *
 * Everything PRAMA-specific (Protocol / Company / Legal links, "court-
 * admissible by construction" credential, "all systems anchored" status)
 * is preserved - only the layout is reorganised into the chip-nav +
 * wordmark composition the user asked for.
 */

// Only chips that resolve to real destinations ship. Anything that
// pointed at "#" before launch (Manifesto, Court use guide, Press,
// Careers, Privacy, Terms, Responsible disclosure) is removed rather
// than placeholdered, so every chip in the footer is honest. Re-add
// them here once their pages exist.
//
// Homepage anchors are written as "/#anchor" rather than "#anchor" so
// the chips also work from /blueprint (or any future non-home route);
// otherwise the browser just rewrites the current URL's hash and
// nothing happens because that id isn't in the current document.
const CHIP_LINKS: { label: string; href: string; external?: boolean }[] = [
  { label: "How it works", href: "/#how" },
  { label: "Architecture", href: "/#architecture" },
  { label: "Voices", href: "/#voices" },
  { label: "FAQ", href: "/#faq" },
  { label: "Blueprint", href: "/blueprint" },
  { label: "Early access", href: "/#early-access" },
  { label: "Contact", href: "mailto:hello@prama.io" },
];

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className={cn(
        "relative isolate overflow-hidden border-t border-border bg-bg-elev/40",
      )}
    >
      {/* Subtle warm gradient seeping up from the wordmark, in keeping with
          the rest of the page. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[60%] bg-gradient-to-t from-accent/[0.035] via-transparent to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1280px] px-6 pt-20 pb-0 md:px-8">
        {/* ─── Outro headline ───────────────────────────────────────── */}
        <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
          <div className="flex max-w-[560px] flex-col gap-5">
            <span className="mono text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
              Prama protocol
            </span>
            <p className="display text-balance text-3xl md:text-[40px] md:leading-[1.05]">
              The physics of your surroundings,
              <br />
              <em>translated into evidence.</em>
            </p>
          </div>

          <div className="mono flex flex-wrap items-center gap-3 text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
            <span className="inline-flex items-center gap-2">
              <span className="dot text-signal" />
              All systems anchored
            </span>
            <span aria-hidden>·</span>
            <span>v1.0.0-alpha</span>
          </div>
        </div>

        <div className="hairline my-14" />

        {/* ─── Brand + chip nav ────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          {/* Brand block */}
          <div className="flex flex-col gap-5 md:col-span-4">
            <Wordmark />
            <p className="max-w-[28ch] text-[13px] leading-[1.65] text-fg-muted">
              Cryptographic alibi protocol. Continuous, biometrically bound,
              zero-knowledge. Built so the truth of where you were survives
              every cross-examination.
            </p>

            {/* Mini cert row */}
            <div className="mono mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] uppercase tracking-[0.22em] text-fg-dim">
              <span>Hashed locally</span>
              <Sep />
              <span>Anchored publicly</span>
              <Sep />
              <span className="text-fg-muted">Roughtime ±42 ms</span>
            </div>
          </div>

          {/* Chip nav - flows into two right-aligned rows on desktop.
              `self-start` keeps the grid item content-sized (otherwise the
              cell stretches to the brand block's height); `content-start`
              prevents flex-wrap rows from being vertically distributed,
              and `items-start` keeps individual chips at their intrinsic
              height instead of stretching to the tallest row. */}
          <nav
            aria-label="Footer"
            className={cn(
              "flex flex-wrap gap-2 md:col-span-8 md:justify-end md:gap-2.5",
              "self-start content-start items-start",
            )}
          >
            {CHIP_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                {...(link.external && {
                  target: "_blank",
                  rel: "noreferrer noopener",
                })}
                className={cn(
                  "inline-flex items-center rounded-full px-4 py-2",
                  "border border-border bg-bg-elev/60",
                  "text-[12px] text-fg-muted",
                  "transition-all duration-200",
                  "hover:border-border-strong hover:bg-surface/80 hover:text-fg",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* ─── Giant wordmark watermark ─────────────────────────────── */}
        {/* Sits in normal flow, clipped by the footer's overflow:hidden,
            and the baseline bar is absolutely positioned on top of it. */}
        <div className="relative mt-24 md:mt-32">
          <h2
            aria-hidden
            className={cn(
              "display select-none whitespace-nowrap font-semibold",
              // Slightly stronger than fg/0.045 so the wordmark reads as
              // an intentional watermark on dark backgrounds.
              "text-fg/[0.055] leading-[0.78]",
              // 5 letters pushed past full-bleed: at desktop sizes the
              // wordmark overshoots the container width so its sides bleed
              // off into the page edge, exactly like Morphic's watermark.
              "text-[30vw] md:text-[24vw] lg:text-[22vw]",
              // Pull it down so the lower curves of the letters are
              // clipped by the baseline bar, giving the "carved into the
              // bottom of the page" feeling.
              "translate-y-[12%]",
              // Negative letter-spacing so the Playfair serif reads as one
              // weighty mass rather than five separate characters.
              "tracking-[-0.05em]",
              // Centre the wordmark in the container (otherwise the
              // wide whitespace inside the serif glyphs makes it feel
              // shifted left).
              "text-center",
            )}
          >
            PRAMA
          </h2>

          {/* Baseline bar - overlaid on the wordmark, anchored to the
              bottom of the footer. */}
          <div
            className={cn(
              "absolute inset-x-0 bottom-0",
              "flex flex-col items-start justify-between gap-4",
              "border-t border-border/70 bg-bg-elev/30 backdrop-blur-[2px]",
              "px-0 py-5",
              "sm:flex-row sm:items-center",
            )}
          >
            {/* Left: copyright + court-admissible cert */}
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[11.5px] text-fg-dim">
                © {year} PRAMA · prove reality, don&apos;t detect fakes.
              </p>
              <CertBadge />
            </div>

            {/* Right: live status + social icons */}
            <div className="flex items-center gap-4">
              <span className="mono inline-flex items-center gap-2 text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
                <span className="dot text-signal" />
                Live
              </span>

              <span aria-hidden className="h-3 w-px bg-border" />

              <div className="flex items-center gap-1">
                <SocialIcon
                  href="https://github.com/prama-protocol"
                  label="GitHub"
                >
                  <GitHubGlyph />
                </SocialIcon>
                <SocialIcon href="https://x.com/pramaprotocol" label="X">
                  <XGlyph />
                </SocialIcon>
                <SocialIcon href="mailto:hello@prama.io" label="Email">
                  <MailGlyph />
                </SocialIcon>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ───────────────── sub-components ───────────────── */

function Sep() {
  return (
    <span aria-hidden className="text-fg-dim/60">
      ·
    </span>
  );
}

function CertBadge() {
  return (
    <span
      className={cn(
        "mono inline-flex items-center gap-2 rounded-full",
        "border border-signal/25 bg-signal/[0.06] px-3 py-1",
        "text-[10px] uppercase tracking-[0.2em] text-signal",
      )}
    >
      <CheckGlyph />
      <span>FRE 901 · 803(6) · Daubert audited</span>
    </span>
  );
}

function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width="22"
        height="22"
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
      <span className="display text-[22px] tracking-[0.04em] text-fg">
        PRAMA
      </span>
    </span>
  );
}

function SocialIcon({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  const isExternal = href.startsWith("http");
  return (
    <Link
      href={href}
      aria-label={label}
      {...(isExternal && { target: "_blank", rel: "noreferrer noopener" })}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-full",
        "border border-transparent text-fg-dim",
        "transition-colors duration-200",
        "hover:border-border hover:bg-surface/60 hover:text-fg",
      )}
    >
      {children}
    </Link>
  );
}

function CheckGlyph() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path
        d="M1.5 5 L4 7.5 L8.5 2.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GitHubGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0016 8c0-4.42-3.58-8-8-8z"
      />
    </svg>
  );
}

function XGlyph() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
      <path d="M12.6 1.5h2.45l-5.35 6.12 6.3 8.38h-4.94l-3.87-5.06-4.43 5.06H.31l5.73-6.55L0 1.5h5.06l3.5 4.63 4.04-4.63zm-.86 13.04h1.36L4.34 2.87H2.88l8.86 11.67z" />
    </svg>
  );
}

function MailGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect
        x="1.5"
        y="3"
        width="13"
        height="10"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M2 4l6 4.5L14 4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
