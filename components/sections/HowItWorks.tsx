"use client";

/**
 * HOW IT WORKS, the four card film
 * ──────────────────────────────────────────────────────────────────
 * The section is one viewport sticky pinned for ~4 screens of scroll.
 * As the user scrolls, four refined product cards crossfade in place
 * on the right: Capture, Bind, Seal, Anchor. Each card is a self
 * contained mini product screen in the same visual family as the
 * Architecture NearbyNetworksPanel, with a rounded glass shell, a
 * title strip, a list body, and a quiet footer caption.
 *
 * The left rail tracks the same scroll progress: an active step list
 * plus the active step's title and supporting copy, swapped with a
 * tight 220ms cross. A four segment progress bar at the top fills as
 * scroll advances through each act.
 *
 * Mobile or prefers reduced motion drops the pin and renders the four
 * cards in a clean vertical stack, same artifacts, just sequential.
 */

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValueEvent,
  AnimatePresence,
  type MotionValue,
} from "framer-motion";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";

/* ────────────────────────────────────────────────────────────── */

const STEPS = [
  {
    n: "01",
    key: "capture",
    title: "Capture",
    sub: "A quiet record running in the background",
    body:
      "Your phone takes a snapshot whenever something changes. You unlock the screen, your cell tower swaps, your watch logs a heartbeat. No prompts, no timers, just a passive ledger of where you actually were.",
  },
  {
    n: "02",
    key: "bind",
    title: "Bind",
    sub: "Tied to you, on your real device",
    body:
      "Each snapshot is signed by Face ID and a private key that only your phone holds, then certified by Apple App Attest or Google Play Integrity. The frame is provably yours, from a real device, signed by you.",
  },
  {
    n: "03",
    key: "hash",
    title: "Seal",
    sub: "Encrypted on device, by you",
    body:
      "Your raw data is encrypted on your phone using a key only you hold. The server only ever sees a sealed blob and a unique fingerprint. The key stays with you, always.",
  },
  {
    n: "04",
    key: "anchor",
    title: "Anchor",
    sub: "Permanent, public, verifiable",
    body:
      "Every few hours your fingerprint is published to a public ledger with a verified timestamp. From that instant the snapshot is mathematically frozen. Anyone with the receipt can verify it independently, years later.",
  },
] as const;

/* ────────────────────────────────────────────────────────────── */

export function HowItWorks() {
  const film = useFilmEnabled();
  return (
    <section id="how" className="relative">
      {film ? <PinnedFilm /> : <StackedFallback />}
    </section>
  );
}

function useFilmEnabled(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setOk(wide.matches && !calm.matches);
    update();
    wide.addEventListener("change", update);
    calm.addEventListener("change", update);
    return () => {
      wide.removeEventListener("change", update);
      calm.removeEventListener("change", update);
    };
  }, []);
  return ok;
}

/* ──────────────────────────────────────────────────────────────────
   DESKTOP - pinned four-card film
   ────────────────────────────────────────────────────────────── */

function PinnedFilm() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = p < 0.25 ? 0 : p < 0.5 ? 1 : p < 0.75 ? 2 : 3;
    if (next !== active) setActive(next);
  });

  // Card opacities with narrow crossfade overlaps so only one card is
  // ever truly readable at a time.
  const op1 = useTransform(scrollYProgress, [0.0, 0.04, 0.23, 0.27], [1, 1, 1, 0]);
  const op2 = useTransform(scrollYProgress, [0.23, 0.27, 0.48, 0.52], [0, 1, 1, 0]);
  const op3 = useTransform(scrollYProgress, [0.48, 0.52, 0.73, 0.77], [0, 1, 1, 0]);
  const op4 = useTransform(scrollYProgress, [0.73, 0.77, 1.0, 1.0], [0, 1, 1, 1]);

  const fills = [
    useTransform(scrollYProgress, [0.0, 0.25], [0, 1]),
    useTransform(scrollYProgress, [0.25, 0.5], [0, 1]),
    useTransform(scrollYProgress, [0.5, 0.75], [0, 1]),
    useTransform(scrollYProgress, [0.75, 1.0], [0, 1]),
  ];

  return (
    <div ref={wrapperRef} className="relative h-[440vh]">
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden">
        <div className="grid-overlay pointer-events-none absolute inset-0" />

        <div className="relative mx-auto flex h-full w-full max-w-7xl flex-col px-6 pb-14 pt-24">
          {/* Header - matches Architecture / Problem / Voices / Faq pattern */}
          <div className="flex flex-col items-start gap-6 md:max-w-[820px]">
            <Chip>How it works</Chip>
            <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
              Silicon to courtroom,
              <br />
              <em>in four steps.</em>
            </h2>
          </div>

          <ProgressRail fills={fills} active={active} />

          <div className="mt-6 grid flex-1 grid-cols-12 items-start gap-12">
            <StepRail active={active} />
            <div className="relative col-span-7 flex items-start justify-end pr-0 lg:pr-2">
              <CardStage>
                <motion.div style={{ opacity: op1 }} className="absolute inset-0 flex items-center justify-center">
                  <CaptureCard />
                </motion.div>
                <motion.div style={{ opacity: op2 }} className="absolute inset-0 flex items-center justify-center">
                  <BindCard />
                </motion.div>
                <motion.div style={{ opacity: op3 }} className="absolute inset-0 flex items-center justify-center">
                  <HashCard />
                </motion.div>
                <motion.div style={{ opacity: op4 }} className="absolute inset-0 flex items-center justify-center">
                  <AnchorCard />
                </motion.div>
              </CardStage>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* Top progress rail - four hairlines that fill as scroll advances. */
function ProgressRail({ fills, active }: { fills: MotionValue<number>[]; active: number }) {
  return (
    <div className="mt-10 grid grid-cols-4 gap-6 md:gap-10">
      {STEPS.map((s, i) => {
        const isActive = active === i;
        const isPast = active > i;
        return (
          <div key={s.key} className="flex flex-col gap-2.5">
            <div className="relative h-px w-full overflow-hidden bg-border">
              <motion.div
                className={cn(
                  "absolute inset-y-0 left-0 origin-left",
                  isPast || isActive ? "bg-accent" : "bg-accent/0",
                )}
                style={{ scaleX: fills[i], width: "100%" }}
              />
            </div>
            <span
              className={cn(
                "mono text-[10.5px] uppercase tracking-[0.22em] transition-colors duration-300",
                isActive ? "text-accent" : isPast ? "text-fg-muted" : "text-fg-dim",
              )}
            >
              {s.n} · {s.title}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* Left rail. Step list pinned to the top of the cell, body cluster
   pinned to the BOTTOM of the card (not the bottom of the grid cell,
   which on tall viewports stretches well past the 500px card). We
   lock the rail's height to the card stage height so `mt-auto` parks
   the body's last line exactly at the card's lower edge across every
   viewport size. */
function StepRail({ active }: { active: number }) {
  const step = STEPS[active];
  return (
    <div className="col-span-5 flex h-[500px] flex-col self-start pr-4 pt-1">
      <ol className="flex flex-col gap-3">
        {STEPS.map((s, i) => {
          const isActive = i === active;
          return (
            <li
              key={s.key}
              className={cn(
                "flex items-center gap-4 transition-opacity duration-500",
                isActive ? "opacity-100" : "opacity-30",
              )}
            >
              <span
                className={cn(
                  "h-px transition-all duration-500",
                  isActive ? "w-10 bg-accent" : "w-5 bg-fg/25",
                )}
              />
              <span
                className={cn(
                  "mono text-[11px] uppercase tracking-[0.22em]",
                  isActive ? "text-accent" : "text-fg-muted",
                )}
              >
                {s.n} · {s.title}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="hairline mt-10" />

      <div className="relative mt-auto min-h-[220px] pb-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={step.key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4"
          >
            <p className="mono text-[10.5px] uppercase tracking-[0.22em] text-accent">
              {step.sub}
            </p>
            <h3 className="display text-[40px] leading-[1.02]">{step.title}.</h3>
            <p className="max-w-[440px] text-[14.5px] leading-[1.65] text-fg-muted">
              {step.body}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* Card stage - holds the four absolutely-stacked product mocks. */
function CardStage({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-[500px] w-full max-w-[460px]">
      <div
        className="pointer-events-none absolute -inset-10"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 50%, rgba(212,184,138,0.07), transparent 70%)",
        }}
      />
      {children}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   Shared card primitives - one design language for all four acts.
   Modelled directly on NearbyNetworksPanel so the family reads as one.
   ────────────────────────────────────────────────────────────── */

function ProductCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden rounded-3xl",
        "border border-border-strong bg-bg-elev/85 backdrop-blur-md",
        "shadow-[0_30px_60px_-30px_rgba(0,0,0,0.75)]",
      )}
    >
      {children}
      <div
        className="pointer-events-none absolute inset-0 rounded-3xl"
        style={{
          background:
            "radial-gradient(120% 50% at 50% -10%, rgba(212,184,138,0.05), transparent 60%)",
        }}
      />
    </div>
  );
}

function CardHeader({ title, kicker }: { title: string; kicker?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-6 pt-6">
      <h4 className="display text-[22px] leading-[1.05]">{title}</h4>
      {kicker ? (
        <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
          {kicker}
        </span>
      ) : null}
    </div>
  );
}

function CardFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-x-0 bottom-0 border-t border-border bg-surface/50 px-6 py-3">
      <p className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
        {children}
      </p>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────
   ACT 1 - CAPTURE
   ────────────────────────────────────────────────────────────── */

const CAPTURE_ROWS = [
  { icon: "pin", label: "Location", value: "38.9954°N · 76.93°W", aux: "±2.4 m" },
  { icon: "wifi", label: "Wi-Fi", value: "14 BSSIDs nearby", aux: "52 dBm" },
  { icon: "bt", label: "Bluetooth", value: "9 devices", aux: "paired" },
  { icon: "tower", label: "Cell tower", value: "T-Mobile · LTE 66", aux: "locked" },
  { icon: "altitude", label: "Altitude", value: "142 m", aux: "stable" },
  { icon: "hr", label: "Heart rate", value: "68 bpm", aux: "steady" },
] as const;

function CaptureCard() {
  return (
    <ProductCard>
      <CardHeader title="Capturing signals" />
      <ul className="mt-4 divide-y divide-border px-6 pb-16">
        {CAPTURE_ROWS.map((r) => (
          <li
            key={r.label}
            className="flex items-center gap-4 py-3"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-bg/70 text-fg-muted">
              <SensorIcon kind={r.icon} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] text-fg leading-tight">{r.label}</p>
              <p className="mono mt-1 text-[10.5px] tracking-[0.04em] text-fg-dim">
                {r.value}
              </p>
            </div>
            <span className="mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
              {r.aux}
            </span>
          </li>
        ))}
      </ul>
      <CardFooter>Hashed locally, never transmitted</CardFooter>
    </ProductCard>
  );
}

function SensorIcon({ kind }: { kind: string }) {
  switch (kind) {
    case "pin":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 1.5C4.79 1.5 3 3.27 3 5.45 3 8.4 7 12.5 7 12.5s4-4.1 4-7.05C11 3.27 9.21 1.5 7 1.5z" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="7" cy="5.5" r="1.4" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "wifi":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 5.2C4.5 2.7 9.5 2.7 12 5.2" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M4 7.7C5.5 6.2 8.5 6.2 10 7.7" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="7" cy="10.6" r="0.9" fill="currentColor" />
        </svg>
      );
    case "bt":
      return (
        <svg width="11" height="14" viewBox="0 0 11 14" fill="none">
          <path d="M2.5 3.5L8.5 10.5L5.5 13V1L8.5 3.5L2.5 10.5" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      );
    case "tower":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 4v9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M4.5 1.6c-1 1.5-1 4.6 0 6M9.5 1.6c1 1.5 1 4.6 0 6" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="7" cy="4" r="1.2" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "altitude":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M1.5 11.5L5.5 5.5L8 8.5L10 6L12.5 11.5Z" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" />
        </svg>
      );
    case "hr":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M2 7.5h2.5l1-2 1.5 4 1.5-3 1 1h2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

/* ──────────────────────────────────────────────────────────────────
   ACT 2, BIND
   The snapshot is bound to four independent things: your face, your
   body, your real device, and your private key. Each row is one of
   those bindings, weighted equally, no hero.
   ────────────────────────────────────────────────────────────── */

const BIND_ROWS = [
  { icon: "face", label: "Face ID", value: "Verified", aux: "this unlock" },
  { icon: "heart", label: "Heartbeat", value: "68 bpm", aux: "paired watch" },
  { icon: "device", label: "Real device", value: "App Attest", aux: "passed" },
  { icon: "key", label: "Your signature", value: "Ed25519", aux: "stamped" },
] as const;

function BindCard() {
  return (
    <ProductCard>
      <CardHeader title="Identity bound" />
      <ul className="mt-4 divide-y divide-border px-6 pb-16">
        {BIND_ROWS.map((r) => (
          <li key={r.label} className="flex items-center gap-4 py-3.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-bg/70 text-fg-muted">
              <BindGlyph kind={r.icon} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13.5px] text-fg leading-tight">{r.label}</p>
              <p className="mono mt-1 text-[10.5px] tracking-[0.04em] text-fg-dim">
                {r.value}
              </p>
            </div>
            <span className="mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
              {r.aux}
            </span>
          </li>
        ))}
      </ul>
      <CardFooter>Signed inside hardware, never exported</CardFooter>
    </ProductCard>
  );
}

function BindGlyph({ kind }: { kind: string }) {
  switch (kind) {
    case "face":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <rect x="2" y="2" width="10" height="10" rx="2.4" stroke="currentColor" strokeWidth="1.1" />
          <path d="M5 6v1M9 6v1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M5.5 9c.8.7 2.2.7 3 0" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case "heart":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path
            d="M7 11.6S2 8.6 2 5.4C2 3.9 3.2 2.9 4.4 2.9c1 0 1.8.6 2.6 1.6.8-1 1.6-1.6 2.6-1.6 1.2 0 2.4 1 2.4 2.5 0 3.2-5 6.2-5 6.2z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "device":
      return (
        <svg width="11" height="14" viewBox="0 0 11 14" fill="none">
          <rect x="1.2" y="1" width="8.6" height="12" rx="1.6" stroke="currentColor" strokeWidth="1.1" />
          <circle cx="5.5" cy="11" r="0.55" fill="currentColor" />
        </svg>
      );
    case "key":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="4" cy="7" r="2.4" stroke="currentColor" strokeWidth="1.1" />
          <path d="M6.4 7H12.5M10 7v2M12.5 7v2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

/* ──────────────────────────────────────────────────────────────────
   ACT 3, SEAL
   Plain English version of Superhash + envelope encryption: one
   focal fingerprint at the top (what the server gets to see), then
   three rows that contrast what stays on the phone vs what leaves it.
   ────────────────────────────────────────────────────────────── */

const SEAL_ROWS = [
  {
    icon: "lock",
    label: "Your data",
    value: "Encrypted on your phone",
  },
  {
    icon: "key",
    label: "Your key",
    value: "Stays on your phone, always",
  },
  {
    icon: "cloud",
    label: "Server sees",
    value: "The sealed blob and fingerprint only",
  },
] as const;

function HashCard() {
  return (
    <ProductCard>
      <CardHeader title="Sealed on device" />

      <div className="px-6 pt-5">
        <div className="rounded-2xl border border-accent/45 bg-bg/50 px-5 py-4 shadow-[0_0_36px_-14px_rgba(212,184,138,0.55)]">
          <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
            Your fingerprint
          </span>
          <p className="mono mt-2 text-[15.5px] tracking-[0.08em] text-accent">
            0xC4 92F1 7AB8 9D7E
          </p>
        </div>

        <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-bg/30">
          {SEAL_ROWS.map((r) => (
            <li key={r.label} className="flex items-center gap-4 px-4 py-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-bg/70 text-fg-muted">
                <SealGlyph kind={r.icon} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] text-fg leading-tight">{r.label}</p>
                <p className="mono mt-1 text-[10.5px] tracking-[0.04em] text-fg-dim">
                  {r.value}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <CardFooter>Only you can open your snapshot</CardFooter>
    </ProductCard>
  );
}

function SealGlyph({ kind }: { kind: string }) {
  switch (kind) {
    case "lock":
      return (
        <svg width="12" height="14" viewBox="0 0 12 14" fill="none">
          <rect x="1.6" y="6" width="8.8" height="6.5" rx="1.3" stroke="currentColor" strokeWidth="1.1" />
          <path d="M3.8 6V4.2C3.8 3 4.8 2 6 2c1.2 0 2.2 1 2.2 2.2V6" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );
    case "key":
      return (
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="4" cy="7" r="2.4" stroke="currentColor" strokeWidth="1.1" />
          <path d="M6.4 7H12.5M10 7v2M12.5 7v2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      );
    case "cloud":
      return (
        <svg width="16" height="14" viewBox="0 0 16 14" fill="none">
          <path
            d="M4.2 10.6C2.5 10.6 1.2 9.3 1.2 7.7 1.2 6.2 2.4 5 3.9 4.9 4.4 3.3 5.8 2.3 7.4 2.3c2 0 3.6 1.5 3.8 3.5 1.7.1 3 1.4 3 3 0 1.7-1.3 2.9-3 2.9H4.2z"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </svg>
      );
    default:
      return null;
  }
}

/* ──────────────────────────────────────────────────────────────────
   ACT 4, ANCHOR
   A single status badge (Locked in time), then four plain English
   facts: when, where, who verified the clock, and the receipt anyone
   can look up. No PREV hashes, no neighbour blocks.
   ────────────────────────────────────────────────────────────── */

const ANCHOR_ROWS = [
  { label: "Time", value: "17:08:31 UTC · 24 May 2026" },
  { label: "Ledger", value: "Arbitrum public blockchain" },
  { label: "Verified", value: "3 independent time servers" },
  { label: "Receipt", value: "TX 0x4F3A…92E1" },
] as const;

function AnchorCard() {
  return (
    <ProductCard>
      <CardHeader title="Anchored" />

      <div className="px-6 pt-5">
        <div className="flex items-center gap-3 rounded-2xl border border-signal/45 bg-bg/50 px-5 py-4 shadow-[0_0_30px_-14px_rgba(80,200,120,0.55)]">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-signal/55"
            style={{ color: "var(--color-signal)" }}
          >
            <svg width="14" height="11" viewBox="0 0 14 11" fill="none" aria-hidden>
              <path d="M1.5 5.6L5 9L12.5 1.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <div className="flex flex-col gap-1">
            <p className="text-[15px] leading-tight text-fg">Locked in time</p>
            <p className="mono text-[10px] uppercase tracking-[0.22em] text-signal">
              Permanent record
            </p>
          </div>
        </div>

        <ul className="mt-5 divide-y divide-border rounded-2xl border border-border bg-bg/30">
          {ANCHOR_ROWS.map((r) => (
            <li
              key={r.label}
              className="grid grid-cols-[88px_1fr] items-center gap-3 px-4 py-3"
            >
              <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
                {r.label}
              </span>
              <span className="mono text-[11.5px] tracking-[0.04em] text-fg">
                {r.value}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <CardFooter>Anyone can verify independently</CardFooter>
    </ProductCard>
  );
}

/* ──────────────────────────────────────────────────────────────────
   MOBILE / REDUCED-MOTION FALLBACK
   ────────────────────────────────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: i * 0.06 },
  }),
};

function StackedFallback() {
  const cards = [<CaptureCard key="c" />, <BindCard key="b" />, <HashCard key="h" />, <AnchorCard key="a" />];
  return (
    <div className="relative py-32 md:py-44">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start gap-6 md:max-w-[820px]">
          <Chip>How it works</Chip>
          <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
            Silicon to courtroom,
            <br />
            <em>in four steps.</em>
          </h2>
          <p className="max-w-[640px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
            PRAMA runs as an invisible background protocol on your phone. Each
            layer adds a different proof: that the data came from real silicon,
            from your body, and from a moment in time that can never be
            rewritten.
          </p>
        </div>

        <ol className="mt-16 flex flex-col gap-16">
          {STEPS.map((s, i) => (
            <motion.li
              key={s.key}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={fadeUp}
              className="grid grid-cols-1 items-center gap-10 md:grid-cols-[1.1fr_1fr]"
            >
              <div className="flex flex-col gap-4">
                <span className="mono text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
                  Step {s.n}
                </span>
                <h3 className="display text-[34px] leading-[1.05]">{s.title}.</h3>
                <p className="mono text-[10.5px] uppercase tracking-[0.22em] text-accent">
                  {s.sub}
                </p>
                <p className="text-[14.5px] leading-[1.65] text-fg-muted">{s.body}</p>
              </div>
              <div className="relative mx-auto h-[500px] w-full max-w-[440px]">
                {cards[i]}
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </div>
  );
}
