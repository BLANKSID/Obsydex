"use client";

import { useEffect, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  type Variants,
} from "framer-motion";
import { INTRO_EASE } from "@/lib/intro";
import { cn } from "@/lib/cn";
import {
  ANTI_CHEATS,
  BLUEPRINT_SECTIONS,
  EDGE_LAYERS,
  JURISDICTIONS,
  ON_DEVICE,
  ON_SERVER,
  RESILIENCE,
  SNAPSHOT_SENSORS,
  type BlueprintSection,
} from "./data";

/**
 * BlueprintBody, the long-form architecture overview.
 *
 *   1. Top scroll-progress hairline fills in accent gold as you scroll.
 *   2. Sticky left rail (desktop) lists the seven sections; the active
 *      row glows gold + grows a vertical accent rail. Click to scroll.
 *   3. Seven sections, each with a unique visual layout matched to its
 *      content:
 *          01 Premise         thesis / pull-quote split
 *          02 Reality snapshot sensor fan → Superhash
 *          03 Edge engine     five layered modules on a hairline rail
 *          04 Zero-knowledge   two-column "device vs server"
 *          05 Anti-cheats     threat / defense card pairs
 *          06 Courtrooms      jurisdiction compliance grid
 *          07 Resilience      scenario Q&A list
 *
 * All section data lives in ./data.ts. Visual composition lives here.
 * Intro animations all share the same INTRO_EASE / viewport once-only
 * pattern so the page reads as one rhythm.
 */
export function BlueprintBody() {
  const [activeId, setActiveId] = useState<string>(BLUEPRINT_SECTIONS[0].id);

  // Scroll-spy: the active section is "the latest one whose top edge
  // sits above the trigger line (~40% from the top of the viewport)".
  // Same logic Notion / GitHub-readme TOCs use; picks the deepest
  // section the user has scrolled into. IntersectionObserver was less
  // reliable here because long cards (matrices, grids) often outweigh
  // the NEXT section's heading by visible area.
  useEffect(() => {
    const TRIGGER_RATIO = 0.4;

    const compute = () => {
      const triggerY = window.innerHeight * TRIGGER_RATIO;
      let candidate = BLUEPRINT_SECTIONS[0].id;
      for (const { id } of BLUEPRINT_SECTIONS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= triggerY) {
          candidate = id;
        } else {
          break;
        }
      }
      setActiveId((prev) => (prev === candidate ? prev : candidate));
    };

    compute();
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        compute();
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", compute);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", compute);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="relative">
      <ScrollProgress />

      <div className="mx-auto w-full max-w-[1280px] px-6 pb-32 md:px-8 md:pb-40">
        <div className="relative grid grid-cols-1 gap-14 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-16">
          <TableOfContents activeId={activeId} />

          <main className="min-w-0">
            <SectionPremise />
            <SectionSnapshot />
            <SectionEdge />
            <SectionZeroKnowledge />
            <SectionAntiCheats />
            <SectionCourtrooms />
            <SectionResilience />
          </main>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Top scroll progress bar                                              */
/* ──────────────────────────────────────────────────────────────────── */

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 30,
    mass: 0.5,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-accent/60 via-accent to-accent/60"
      aria-hidden
    />
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Sticky left TOC                                                       */
/* ──────────────────────────────────────────────────────────────────── */

function TableOfContents({ activeId }: { activeId: string }) {
  return (
    <aside className="hidden lg:block">
      <div className="sticky top-[120px] flex flex-col gap-1">
        <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
          Contents
        </span>
        <ol className="mt-4 flex flex-col gap-0.5">
          {BLUEPRINT_SECTIONS.map((s) => (
            <TocItem key={s.id} section={s} active={activeId === s.id} />
          ))}
        </ol>
      </div>
    </aside>
  );
}

function TocItem({
  section,
  active,
}: {
  section: BlueprintSection;
  active: boolean;
}) {
  return (
    <li>
      <a
        href={`#${section.id}`}
        onClick={(e) => {
          e.preventDefault();
          const el = document.getElementById(section.id);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
          }
          history.replaceState(null, "", `#${section.id}`);
        }}
        className={cn(
          "group relative block rounded-lg py-2.5 pl-5 pr-3",
          "transition-colors duration-200",
          active
            ? "bg-accent/[0.05] text-fg"
            : "text-fg-muted hover:bg-surface/40 hover:text-fg",
        )}
        style={{
          textShadow: active ? "0 0 10px rgba(212,184,138,0.18)" : "none",
        }}
      >
        <span
          aria-hidden
          className={cn(
            "absolute left-0 top-1/2 -translate-y-1/2",
            "h-5 w-px origin-center bg-accent",
            "transition-[transform,opacity] duration-[400ms]",
            "ease-[cubic-bezier(0.22,1,0.36,1)]",
          )}
          style={{
            transform: active ? "scaleY(1)" : "scaleY(0)",
            opacity: active ? 1 : 0,
          }}
        />
        <div className="flex items-baseline gap-2.5">
          <span
            className={cn(
              "mono text-[10px] uppercase tracking-[0.22em] tabular-nums",
              active ? "text-accent" : "text-fg-dim",
            )}
          >
            {section.number}
          </span>
          <span className="text-[13.5px]">{section.label}</span>
        </div>
        <span className="ml-[28px] mt-0.5 block text-[11.5px] leading-snug text-fg-dim">
          {section.blurb}
        </span>
      </a>
    </li>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Section wrapper                                                       */
/* ──────────────────────────────────────────────────────────────────── */

const sectionReveal: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: INTRO_EASE },
  },
};

function Section({
  id,
  number,
  label,
  title,
  children,
}: {
  id: string;
  number: string;
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-120px" }}
      variants={sectionReveal}
      className="scroll-mt-32 pb-28 first:pt-12 md:pb-32"
    >
      <SectionHeader number={number} label={label} title={title} />
      <div className="mt-10 md:mt-14">{children}</div>
    </motion.section>
  );
}

function SectionHeader({
  number,
  label,
  title,
}: {
  number: string;
  label: string;
  title: string;
}) {
  return (
    <div className="flex flex-col gap-5">
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-120px" }}
        transition={{ duration: 0.8, ease: INTRO_EASE }}
        style={{ transformOrigin: "0% 50%" }}
        className="h-px w-full bg-gradient-to-r from-accent/40 via-border-strong to-transparent"
      />
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span className="mono text-[11px] uppercase tracking-[0.24em] tabular-nums text-accent">
          / {number}
        </span>
        <span className="mono text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
          {label}
        </span>
      </div>
      <h2 className="display text-balance text-3xl leading-[1.06] md:text-[44px] md:leading-[1.04]">
        {title}
      </h2>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  01 · Premise                                                          */
/* ──────────────────────────────────────────────────────────────────── */

function SectionPremise() {
  return (
    <Section
      id="premise"
      number="01"
      label="Premise"
      title="Stop chasing fakes. Prove what's real."
    >
      <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-6">
          <p className="text-[16px] leading-[1.7] text-fg-muted md:text-[17px]">
            Every detection model loses to the next generation of synthesis.
            By the time forensics tools learn to spot a deepfake's
            artefacts, the next model has trained against them. PRAMA flips
            the argument: instead of asking{" "}
            <span className="text-fg">"is this video fake?"</span> we hand
            you a continuous, cryptographic record of where you actually
            were. The court can verify it in any browser. There is nothing
            left to argue about.
          </p>
          <p className="text-[15px] leading-[1.7] text-fg-muted">
            Architecturally, PRAMA is your phone's{" "}
            <span className="text-fg">black-box flight recorder</span>. It
            runs quietly in the background, fuses six independent sensors
            every few minutes, hashes the result, and stores the encrypted
            timeline on your device. Nothing readable ever reaches our
            servers. Everything we hold is, by construction, gibberish
            without your seed phrase.
          </p>
        </div>

        <aside className="relative rounded-2xl border border-accent/20 bg-accent/[0.03] p-7">
          <span className="mono absolute -top-3 left-6 bg-bg px-2 text-[10px] uppercase tracking-[0.22em] text-accent">
            The thesis
          </span>
          <p className="display text-balance text-[22px] leading-[1.3] text-fg md:text-[26px] md:leading-[1.25]">
            <em>
              Reverse deepfake defense. Prove the reality of the subject,
              not the fakeness of the artefact.
            </em>
          </p>
          <p className="mono mt-5 text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
            PRAMA · core USP
          </p>
        </aside>
      </div>
    </Section>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  02 · Reality snapshot                                                 */
/* ──────────────────────────────────────────────────────────────────── */

function SectionSnapshot() {
  return (
    <Section
      id="snapshot"
      number="02"
      label="Reality snapshot"
      title="Six sensors, one cryptographic fingerprint."
    >
      <p className="max-w-[720px] text-[15.5px] leading-[1.7] text-fg-muted">
        On its own, any single sensor reading can be spoofed. Together,
        they triangulate truth. Every five minutes (or earlier on
        significant events), PRAMA quietly fuses these six streams into a
        single SHA-256 hash called the{" "}
        <span className="mono text-accent">Superhash</span>.
      </p>

      <ul className="mt-12 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {SNAPSHOT_SENSORS.map((sensor, i) => (
          <motion.li
            key={sensor.name}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.55,
              ease: INTRO_EASE,
              delay: i * 0.05,
            }}
            className={cn(
              "group relative flex flex-col gap-2.5 rounded-2xl",
              "border border-border bg-bg-elev/40 p-5 md:p-6",
              "transition-colors duration-300 hover:border-accent/30",
            )}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="display text-[20px] leading-[1.1] text-fg">
                {sensor.name}
              </span>
              <span className="mono text-[9.5px] uppercase tracking-[0.22em] tabular-nums text-fg-dim">
                / {(i + 1).toString().padStart(2, "0")}
              </span>
            </div>
            <span className="mono text-[10px] uppercase tracking-[0.22em] text-accent">
              {sensor.spec}
            </span>
            <p className="text-[13px] leading-[1.65] text-fg-muted">
              {sensor.note}
            </p>
          </motion.li>
        ))}
      </ul>

      {/* Visualisation of the fusion → Superhash. A small diagram that
          shows six sensor labels collapsing into a hash. Stays on-brand
          (mono / accent gold / hairlines) and reinforces the section
          intuition without needing the reader to imagine it. */}
      <FusionDiagram />

      {/* iOS callout, explains the event-driven trigger model so the
          "every five minutes" line above doesn't trip a reader who knows
          Apple kills timer-based tasks. */}
      <Callout label="iOS · event-driven model">
        We don't rely on{" "}
        <span className="mono text-fg">BGProcessingTask</span>; iOS will
        silently throttle it as soon as your battery dips. Instead,
        snapshots fire on significant location changes,{" "}
        <span className="mono text-fg">
          applicationProtectedDataDidBecomeAvailable
        </span>{" "}
        (every device unlock), and Apple Watch HealthKit observers. So the
        timeline tracks real-life events without spawning the blue tracking
        pill across the status bar.
      </Callout>
    </Section>
  );
}

function FusionDiagram() {
  // SVG diagram: six labelled rails on the left, a converging beam in the
  // middle, the Superhash on the right. Pure presentation, no animation;
  // legibility wins over motion here. The same gold/dim grammar as the
  // rest of the page.
  return (
    <div className="mt-14 overflow-hidden rounded-2xl border border-border bg-bg-elev/30 p-6 md:p-10">
      <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1.1fr_auto_1fr]">
        {/* Left, sensor list */}
        <ul className="mono flex flex-col gap-2.5 text-[11px] uppercase tracking-[0.18em] text-fg-muted">
          {SNAPSHOT_SENSORS.map((sensor) => (
            <li
              key={sensor.name}
              className="flex items-center gap-3"
            >
              <span className="inline-block h-1 w-8 bg-accent/50" />
              <span>{sensor.name}</span>
            </li>
          ))}
        </ul>

        {/* Middle, arrow */}
        <div className="flex flex-col items-center gap-2 self-stretch justify-self-center">
          <span className="mono text-[9.5px] uppercase tracking-[0.22em] text-fg-dim">
            SHA-256
          </span>
          <svg
            width="64"
            height="120"
            viewBox="0 0 64 120"
            fill="none"
            aria-hidden
            className="text-accent/60"
          >
            <path
              d="M2 8 L48 56 M2 28 L48 58 M2 48 L48 60 M2 68 L48 62 M2 88 L48 64 M2 108 L48 66"
              stroke="currentColor"
              strokeWidth="1"
            />
            <path
              d="M48 60 L62 60"
              stroke="currentColor"
              strokeWidth="1.4"
            />
            <path
              d="M58 56 L62 60 L58 64"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        {/* Right, Superhash output */}
        <div className="flex flex-col gap-2">
          <span className="mono text-[9.5px] uppercase tracking-[0.22em] text-fg-dim">
            Output · Superhash
          </span>
          <code className="mono break-all rounded-lg border border-accent/25 bg-accent/[0.04] px-4 py-3 text-[12.5px] tabular-nums text-accent">
            a9b3 · 7f2c · 4d18 · e6f0 · 1c54 · 882a · 9bc1 · 4e8c
          </code>
          <span className="text-[11.5px] leading-snug text-fg-dim">
            One 256-bit value identifying this exact moment in this exact
            place. The plaintext sensor data is never transmitted. Only
            this hash leaves the device's edge.
          </span>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  03 · Edge engine                                                      */
/* ──────────────────────────────────────────────────────────────────── */

function SectionEdge() {
  return (
    <Section
      id="edge"
      number="03"
      label="Edge engine"
      title="Your phone is the entire system."
    >
      <p className="max-w-[720px] text-[15.5px] leading-[1.7] text-fg-muted">
        Five tightly-coupled modules ship inside the app. Together they
        form a self-sufficient personal black box. Sensor capture,
        cryptography, storage, and legal PDF export all happen on the
        device. The cloud is just the receipt counter.
      </p>

      {/* Layered timeline. Each layer is a single grid row of three columns:
          [bullet 24px] · [meta 132px: LAYER ## + stack] · [content 1fr].
          The vertical hairline rail lives on the bullet column so the bullets
          land exactly on it, and the meta + content columns sit at fixed,
          predictable left edges instead of drifting with each layer's text
          width. Mobile collapses to a single column with the bullet rail
          still on the left. */}
      <ol className="mt-14 flex flex-col">
        {EDGE_LAYERS.map((layer, i) => (
          <motion.li
            key={layer.index}
            initial={{ opacity: 0, x: -16 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.6,
              ease: INTRO_EASE,
              delay: i * 0.06,
            }}
            className={cn(
              "group grid items-start pb-10 md:pb-12",
              "grid-cols-[24px_minmax(0,1fr)] gap-x-5",
              "md:grid-cols-[24px_132px_minmax(0,1fr)] md:gap-x-8",
              i === EDGE_LAYERS.length - 1 && "pb-0",
            )}
          >
            {/* Bullet column: holds both the vertical rail (via border-r)
                and the dot. self-stretch lets the rail span the full row. */}
            <div className="relative self-stretch border-r border-border-strong">
              <span
                aria-hidden
                className={cn(
                  "absolute -right-[6px] top-2 h-3 w-3 rounded-full",
                  "border border-accent bg-bg",
                  "transition-colors duration-300 group-hover:bg-accent",
                )}
              />
            </div>

            {/* Meta column: layer index + tech stack. Mobile shows them
                inline with the content via order, desktop pins them in
                their own 132px column. */}
            <div className="col-start-2 md:row-start-1 md:col-start-2 flex flex-col gap-1 md:pt-0.5">
              <span className="mono text-[10px] uppercase tracking-[0.22em] tabular-nums text-fg-dim">
                Layer {layer.index}
              </span>
              <span className="mono text-[10px] uppercase tracking-[0.22em] text-accent">
                {layer.stack}
              </span>
            </div>

            {/* Content column: title + body. On mobile it shares col-2 and
                sits below the meta block; on desktop it's the third column. */}
            <div className="col-start-2 md:row-start-1 md:col-start-3 mt-3 flex flex-col gap-3 md:mt-0">
              <h3 className="display text-[22px] leading-[1.12] md:text-[26px]">
                {layer.name}
              </h3>
              <p className="text-[14.5px] leading-[1.7] text-fg-muted md:max-w-[560px]">
                {layer.body}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>

      <Callout label="Why Rust + Flutter">
        We can't write the hashing logic separately in Swift CryptoKit and
        Android Keystore; tiny differences in byte-serialisation would
        break verification on the other platform. One Rust core, called
        via{" "}
        <span className="mono text-fg">flutter_rust_bridge</span>, means
        the math is byte-identical everywhere.
      </Callout>
    </Section>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  04 · Zero-knowledge                                                   */
/* ──────────────────────────────────────────────────────────────────── */

function SectionZeroKnowledge() {
  return (
    <Section
      id="zero-knowledge"
      number="04"
      label="Zero-knowledge"
      title="The server is blind by design."
    >
      <p className="max-w-[720px] text-[15.5px] leading-[1.7] text-fg-muted">
        On Day 1, your phone generates a 12-word seed phrase. From it, the
        Rust core derives an AES-256 master key. We{" "}
        <span className="text-fg">never see</span> that key and cannot
        reconstruct it. Your timeline is encrypted with that key before it
        ever leaves the device. Here's the honest accounting of who holds
        what.
      </p>

      <div className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:grid-cols-2">
        <ZKColumn
          tone="device"
          title="On your phone"
          subtitle="Plaintext · stays on the device"
          items={ON_DEVICE}
        />
        <ZKColumn
          tone="server"
          title="On our servers"
          subtitle="Encrypted · we cannot decrypt it"
          items={ON_SERVER}
        />
      </div>

      <Callout tone="warn" label="Subpoena scenario">
        If we receive a court order, the data we can lawfully hand over is
        an AES-encrypted blob and a Superhash. Without your 12-word seed
        phrase, that blob is mathematically gibberish. The reality of
        where you were stays in your pocket, even when we try to comply.
      </Callout>
    </Section>
  );
}

function ZKColumn({
  tone,
  title,
  subtitle,
  items,
}: {
  tone: "device" | "server";
  title: string;
  subtitle: string;
  items: string[];
}) {
  const isDevice = tone === "device";
  return (
    <div className="bg-bg p-6 md:p-8">
      {/* Subtitle row reserves a single-line height so the two columns'
          h3s always land at the same Y, even if a future subtitle gets
          long enough to wrap at narrow breakpoints. */}
      <div className="flex h-[14px] items-center gap-3">
        <span
          className={cn(
            "dot",
            isDevice ? "text-signal" : "text-fg-dim",
          )}
        />
        <span className="mono truncate text-[10px] uppercase tracking-[0.22em] text-fg-dim">
          {subtitle}
        </span>
      </div>
      <h3 className="display mt-3 text-[26px] leading-[1.1]">{title}</h3>

      <ul className="mt-8 flex flex-col gap-3.5">
        {items.map((item, i) => (
          <motion.li
            key={item}
            initial={{ opacity: 0, x: isDevice ? -8 : 8 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{
              duration: 0.45,
              ease: INTRO_EASE,
              delay: i * 0.05,
            }}
            className="flex items-start gap-3 text-[13.5px] leading-[1.6] text-fg-muted"
          >
            <span
              aria-hidden
              className={cn(
                "mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full",
                isDevice ? "bg-signal" : "bg-fg-dim",
              )}
            />
            <span>{item}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  05 · Anti-cheats                                                      */
/* ──────────────────────────────────────────────────────────────────── */

function SectionAntiCheats() {
  return (
    <Section
      id="anti-cheats"
      number="05"
      label="Anti-cheats"
      title="Every common attack, mathematically blocked."
    >
      <p className="max-w-[720px] text-[15.5px] leading-[1.7] text-fg-muted">
        Five attack vectors come up over and over against alibi systems.
        Each one is closed by a specific architectural choice, not by a
        runtime heuristic that could be tuned around. The honest version
        names both sides.
      </p>

      <ul className="mt-14 grid grid-cols-1 gap-3 md:grid-cols-2">
        {ANTI_CHEATS.map((entry, i) => (
          <motion.li
            key={entry.id}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.6,
              ease: INTRO_EASE,
              delay: i * 0.05,
            }}
            className={cn(
              "group relative grid grid-cols-1 overflow-hidden rounded-2xl border border-border bg-bg-elev/40",
              "transition-colors duration-300 hover:border-border-strong",
            )}
          >
            {/* Threat half, warm warn-tinted */}
            <div className="border-b border-border/70 p-6 md:p-7">
              <div className="flex items-center gap-2 mono text-[9.5px] uppercase tracking-[0.22em] text-warn">
                <span className="dot text-warn" />
                Threat · {(i + 1).toString().padStart(2, "0")}
              </div>
              <h3 className="display mt-3 text-[20px] leading-[1.18]">
                {entry.threat}
              </h3>
              <p className="mt-3 text-[13.5px] leading-[1.6] text-fg-muted">
                {entry.scenario}
              </p>
            </div>

            {/* Defense half, signal-tinted */}
            <div className="p-6 md:p-7">
              <div className="flex items-center gap-2 mono text-[9.5px] uppercase tracking-[0.22em] text-signal">
                <span className="dot text-signal" />
                Defense
              </div>
              <h4 className="mt-3 text-[15px] leading-[1.3] text-fg">
                {entry.defenseTitle}
              </h4>
              <p className="mt-2.5 text-[13px] leading-[1.65] text-fg-muted">
                {entry.defense}
              </p>
            </div>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  06 · Courtrooms                                                       */
/* ──────────────────────────────────────────────────────────────────── */

function SectionCourtrooms() {
  return (
    <Section
      id="courtrooms"
      number="06"
      label="Courtrooms"
      title="Built to pass the evidentiary bar."
    >
      <p className="max-w-[720px] text-[15.5px] leading-[1.7] text-fg-muted">
        Cryptographic primitives with decades of peer review. Export
        formats matched to the actual evidence statutes of each
        jurisdiction. No proprietary "black-box" detection model to
        defend in cross-examination.
      </p>

      <ul className="mt-14 flex flex-col gap-3">
        {JURISDICTIONS.map((j, i) => (
          <motion.li
            key={j.framework}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.55,
              ease: INTRO_EASE,
              delay: i * 0.05,
            }}
            className={cn(
              "group grid grid-cols-1 gap-6 rounded-2xl border border-border bg-bg-elev/40 p-6 md:gap-8 md:p-8",
              "md:grid-cols-[240px_minmax(0,1fr)]",
              "transition-colors duration-300 hover:border-border-strong",
            )}
          >
            <div className="flex flex-col gap-2">
              <span className="mono text-[10px] uppercase tracking-[0.22em] text-accent">
                {j.region}
              </span>
              <h3 className="display text-[19px] leading-[1.2]">
                {j.framework}
              </h3>
            </div>

            <div className="flex flex-col gap-4 border-t border-border/60 pt-5 md:border-l md:border-t-0 md:pl-8 md:pt-0">
              <div>
                <p className="mono text-[9.5px] uppercase tracking-[0.22em] text-fg-dim">
                  Requires
                </p>
                <p className="mt-1.5 text-[13.5px] leading-[1.65] text-fg-muted">
                  {j.requires}
                </p>
              </div>
              <div>
                <p className="mono text-[9.5px] uppercase tracking-[0.22em] text-signal">
                  PRAMA satisfies
                </p>
                <p className="mt-1.5 text-[13.5px] leading-[1.65] text-fg">
                  {j.satisfies}
                </p>
              </div>
            </div>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  07 · Resilience                                                       */
/* ──────────────────────────────────────────────────────────────────── */

function SectionResilience() {
  return (
    <Section
      id="resilience"
      number="07"
      label="Resilience"
      title="PRAMA still works when life doesn't."
    >
      <p className="max-w-[720px] text-[15.5px] leading-[1.7] text-fg-muted">
        Long-form alibi systems break the moment a single edge case isn't
        handled. Battery, dead zones, lost devices, hostile network
        actors. Each has an explicit answer, not a hope.
      </p>

      <ol className="mt-14 flex flex-col gap-3">
        {RESILIENCE.map((qa, i) => (
          <motion.li
            key={qa.scenario}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.5,
              ease: INTRO_EASE,
              delay: i * 0.05,
            }}
            className={cn(
              "group grid grid-cols-1 gap-6 rounded-2xl border border-border bg-bg-elev/40 p-6 md:gap-10 md:p-8",
              "md:grid-cols-[1fr_1.5fr]",
              "transition-colors duration-300 hover:border-border-strong",
            )}
          >
            <div className="flex flex-col gap-3">
              <span className="mono text-[10px] uppercase tracking-[0.22em] tabular-nums text-fg-dim">
                Scenario · {(i + 1).toString().padStart(2, "0")}
              </span>
              <h3 className="display text-balance text-[20px] leading-[1.2] md:text-[22px]">
                {qa.scenario}
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-[14px] leading-[1.7] text-fg-muted">
                {qa.answer}
              </p>
              <p className="mono mt-1 text-[10px] uppercase tracking-[0.22em] text-accent">
                / {qa.mechanism}
              </p>
            </div>
          </motion.li>
        ))}
      </ol>

      {/* Closing brackets + sign-off, replacing the previous
          "Conclusion" tile so the page ends on a definitive beat
          without a redundant repeat of the thesis. */}
      <ClosingSignoff />
    </Section>
  );
}

function Callout({
  label,
  tone = "accent",
  children,
}: {
  label: string;
  tone?: "accent" | "warn";
  children: React.ReactNode;
}) {
  const isWarn = tone === "warn";
  return (
    <aside
      className={cn(
        "mt-10 flex flex-col gap-3 rounded-2xl border p-5 md:flex-row md:items-start md:gap-6 md:p-6",
        isWarn
          ? "border-warn/25 bg-warn/[0.03]"
          : "border-accent/20 bg-accent/[0.025]",
      )}
    >
      <span
        className={cn(
          "mono inline-flex items-center gap-2 whitespace-nowrap text-[10px] uppercase tracking-[0.22em]",
          isWarn ? "text-warn" : "text-accent",
        )}
      >
        <span
          className="dot"
          style={{ color: "currentColor" }}
        />
        {label}
      </span>
      <p
        className={cn(
          "text-[13.5px] leading-[1.7]",
          isWarn ? "text-fg" : "text-fg-muted",
        )}
      >
        {children}
      </p>
    </aside>
  );
}

function ClosingSignoff() {
  return (
    <div className="mt-20 flex flex-col items-center text-center">
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: INTRO_EASE }}
        style={{ transformOrigin: "50% 50%" }}
        className="h-px w-[180px] bg-accent/35 md:w-[260px]"
      />
      <p className="display mt-8 text-balance text-[22px] leading-[1.3] md:text-[26px] md:leading-[1.25] max-w-[640px]">
        Six sensors. One Superhash.{" "}
        <em>An alibi any browser can verify.</em>
      </p>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: INTRO_EASE, delay: 0.15 }}
        style={{ transformOrigin: "50% 50%" }}
        className="mt-8 h-px w-[180px] bg-accent/35 md:w-[260px]"
      />
      <p className="mono mt-6 text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
        End of blueprint · v1.0 · 2026
      </p>
    </div>
  );
}
