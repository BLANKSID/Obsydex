"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/cn";

const STANDARDS = [
  {
    key: "daubert",
    label: "Daubert",
    blurb:
      "Method is testable, peer-reviewed, has a known error rate, and is generally accepted in the cryptographic community.",
  },
  {
    key: "fre901",
    label: "FRE 901",
    blurb:
      "Authentication. A machine-generated, hardware-attested Merkle root is self-authenticating under Rule 901(b)(9).",
  },
  {
    key: "fre803",
    label: "FRE 803(6)",
    blurb:
      "Business records exception. Continuous, automated capture by a regularly conducted activity is admissible as a record.",
  },
  {
    key: "fre702",
    label: "FRE 702",
    blurb:
      "Expert testimony. ZK proofs are derived from peer-reviewed cryptography, satisfying the reliability prong.",
  },
  {
    key: "lizarraga",
    label: "Lizarraga-Tirado",
    blurb:
      "Computer-generated coordinates are not hearsay. The assertion is the machine's, not a human declarant's.",
  },
];

export function TrustBar() {
  const [open, setOpen] = useState<string | null>(null);

  return (
    <div className="rounded-2xl border border-border bg-bg-elev/60 p-5 md:p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="mono text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
          Court-admissible by construction
        </p>
        <p className="mono hidden text-[10.5px] uppercase tracking-[0.22em] text-fg-dim md:block">
          US Federal Rules of Evidence · Daubert standard
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {STANDARDS.map((s) => {
          const active = open === s.key;
          return (
            <button
              key={s.key}
              onMouseEnter={() => setOpen(s.key)}
              onMouseLeave={() => setOpen(null)}
              onFocus={() => setOpen(s.key)}
              onBlur={() => setOpen(null)}
              className={cn(
                "group inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5",
                "mono text-[10.5px] uppercase tracking-[0.18em]",
                "transition-colors duration-200",
                active
                  ? "border-accent/50 bg-accent/10 text-accent"
                  : "border-border bg-bg text-fg-muted hover:border-border-strong hover:text-fg",
              )}
            >
              <span className={cn("dot", active ? "text-accent" : "text-fg-dim")} />
              {s.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {open && (
          <motion.p
            key={open}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mt-4 text-[13px] leading-[1.6] text-fg-muted"
          >
            {STANDARDS.find((s) => s.key === open)?.blurb}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
