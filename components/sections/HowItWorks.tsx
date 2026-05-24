"use client";

import { motion } from "framer-motion";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";

const STEPS = [
  {
    n: "01",
    title: "Capture",
    sub: "Multi-modal environmental fingerprint",
    body:
      "Every five minutes the device passively snapshots GPS, Wi-Fi BSSIDs, Bluetooth MAC addresses, motion, and an ENF spectral hash from ambient power-grid hum.",
    art: <ArtCapture />,
  },
  {
    n: "02",
    title: "Bind",
    sub: "Biometric attestation inside the Secure Enclave",
    body:
      "FaceID and a paired-wearable heartbeat sign the snapshot. Apple App Attest and Android Play Integrity certify the silicon is real, not an emulator.",
    art: <ArtBind />,
  },
  {
    n: "03",
    title: "Hash",
    sub: "Zero-knowledge Merkle tree, on device",
    body:
      "Raw telemetry never leaves the phone. A rolling Merkle tree commits a five-minute root that can later be opened with a zk-SNARK to prove a specific fact without revealing the trajectory.",
    art: <ArtHash />,
  },
  {
    n: "04",
    title: "Anchor",
    sub: "Public, immutable, Daubert-grade",
    body:
      "The Merkle root is published to an L1 chain with a Roughtime-verified timestamp. The receipt is a machine-generated record, non-hearsay under US v. Lizarraga-Tirado.",
    art: <ArtAnchor />,
  },
];

const stepReveal = {
  hidden: { opacity: 0, y: 36 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.07 },
  }),
};

export function HowItWorks() {
  return (
    <section id="how" className="relative py-32 md:py-44">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start gap-5 md:max-w-[820px]">
          <Chip>How it works</Chip>
          <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
            Silicon to courtroom,
            <br />
            <em>in four steps.</em>
          </h2>
          <p className="max-w-[640px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
            PRAMA runs as an invisible background protocol on your phone. Each layer
            adds a different proof: that the data came from real silicon, from your
            body, and from a moment in time that can never be re-written.
          </p>
        </div>

        {/* Step grid */}
        <ol className="mt-16 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-border bg-border md:mt-20 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.n}
              custom={i}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              variants={stepReveal}
              className={cn(
                "group relative flex flex-col gap-8 bg-bg p-7 md:p-8",
                "transition-colors duration-300 hover:bg-bg-elev",
              )}
            >
              <div className="flex items-start justify-between">
                <span className="mono text-[11px] uppercase tracking-[0.24em] text-fg-dim">
                  Step {step.n}
                </span>
                <span className="text-fg-muted opacity-80 transition-opacity duration-300 group-hover:opacity-100">
                  {step.art}
                </span>
              </div>

              <div className="flex flex-col gap-3">
                <h3 className="display text-[28px] leading-[1.05]">{step.title}</h3>
                <p className="mono text-[10.5px] uppercase tracking-[0.18em] text-accent">
                  {step.sub}
                </p>
              </div>

              <p className="text-[14px] leading-[1.65] text-fg-muted">{step.body}</p>

              {/* Bottom accent stripe */}
              <div className="mt-auto">
                <div className="h-px w-12 bg-fg/15 transition-all duration-500 group-hover:w-24 group-hover:bg-accent/50" />
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ----- Per-step SVG vignettes ----- */

// Precomputed at module load to avoid SSR/CSR float-precision hydration drift.
const CAPTURE_SPOKES: Array<{ x: string; y: string }> = [0, 60, 120, 180, 240, 300].map(
  (deg) => {
    const r = (deg * Math.PI) / 180;
    return {
      x: (23 + Math.cos(r) * 14).toFixed(3),
      y: (23 + Math.sin(r) * 14).toFixed(3),
    };
  },
);

function ArtCapture() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden>
      <circle cx="23" cy="23" r="3" fill="currentColor" className="text-accent" />
      {CAPTURE_SPOKES.map((p, i) => (
        <g key={i}>
          <line
            x1="23"
            y1="23"
            x2={p.x}
            y2={p.y}
            stroke="currentColor"
            strokeOpacity="0.3"
            className="text-fg-muted"
          />
          <circle
            cx={p.x}
            cy={p.y}
            r="1.8"
            fill="currentColor"
            className="text-fg-muted"
          />
        </g>
      ))}
    </svg>
  );
}

function ArtBind() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden>
      <rect
        x="11"
        y="11"
        width="24"
        height="24"
        rx="4"
        stroke="currentColor"
        strokeOpacity="0.5"
        className="text-fg-muted"
      />
      <circle
        cx="23"
        cy="20"
        r="3.5"
        stroke="currentColor"
        className="text-accent"
      />
      <path
        d="M16 30C18 27 28 27 30 30"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        className="text-accent"
      />
      <path
        d="M14 14L11 11M32 14L35 11M14 32L11 35M32 32L35 35"
        stroke="currentColor"
        strokeWidth="1"
        className="text-fg-muted"
      />
    </svg>
  );
}

function ArtHash() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden>
      {/* Merkle tree */}
      <circle cx="23" cy="9" r="2.6" stroke="currentColor" className="text-accent" />
      <circle cx="13" cy="22" r="2.2" stroke="currentColor" className="text-fg-muted" />
      <circle cx="33" cy="22" r="2.2" stroke="currentColor" className="text-fg-muted" />
      <circle cx="8" cy="35" r="1.8" stroke="currentColor" className="text-fg-muted" />
      <circle cx="18" cy="35" r="1.8" stroke="currentColor" className="text-fg-muted" />
      <circle cx="28" cy="35" r="1.8" stroke="currentColor" className="text-fg-muted" />
      <circle cx="38" cy="35" r="1.8" stroke="currentColor" className="text-fg-muted" />
      <path
        d="M22 11L14 20M24 11L32 20M12 24L9 33M14 24L17 33M32 24L29 33M34 24L37 33"
        stroke="currentColor"
        strokeOpacity="0.4"
        className="text-fg-muted"
      />
    </svg>
  );
}

function ArtAnchor() {
  return (
    <svg width="46" height="46" viewBox="0 0 46 46" fill="none" aria-hidden>
      {/* Chain blocks */}
      <rect
        x="6"
        y="20"
        width="9"
        height="9"
        rx="1.5"
        stroke="currentColor"
        strokeOpacity="0.5"
        className="text-fg-muted"
      />
      <rect
        x="18.5"
        y="20"
        width="9"
        height="9"
        rx="1.5"
        stroke="currentColor"
        className="text-accent"
      />
      <rect
        x="31"
        y="20"
        width="9"
        height="9"
        rx="1.5"
        stroke="currentColor"
        strokeOpacity="0.5"
        className="text-fg-muted"
      />
      <path
        d="M15 24.5H18.5M27.5 24.5H31"
        stroke="currentColor"
        strokeOpacity="0.6"
        className="text-fg-muted"
      />
      {/* Anchor down to current block */}
      <path
        d="M23 14V20"
        stroke="currentColor"
        strokeWidth="1.3"
        className="text-accent"
      />
      <circle cx="23" cy="13" r="2" fill="currentColor" className="text-accent" />
    </svg>
  );
}
