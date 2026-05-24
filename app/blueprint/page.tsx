import type { Metadata } from "next";
import { BlueprintNav } from "@/components/blueprint/BlueprintNav";
import { BlueprintHeader } from "@/components/blueprint/BlueprintHeader";
import { BlueprintBody } from "@/components/blueprint/BlueprintBody";
import { Footer } from "@/components/Footer";

/**
 * /blueprint, the PRAMA system architecture overview.
 *
 * A standalone long-form page written from a user's POV first, with
 * restrained technical depth. Distilled from the team's master system
 * architecture document. Composition:
 *
 *   ┌─ ScrollProgress (top hairline, accent gold) ──────────────────┐
 *   ├─ BlueprintNav (brand · back-to-home) ─────────────────────────┤
 *   │                                                                │
 *   │  ─────── System architecture · v1.0 ───────                    │
 *   │             The Blueprint.                                     │
 *   │  how PRAMA actually works, from your lock screen down.         │
 *   │  ─────── 7 sections · ~10 min read ───────                     │
 *   │                                                                │
 *   │  [sticky TOC]  │  [01 Premise]                                 │
 *   │                │  [02 Reality snapshot]    (sensor fan)        │
 *   │                │  [03 Edge engine]         (5 layered modules) │
 *   │                │  [04 Zero-knowledge]      (device vs server)  │
 *   │                │  [05 Anti-cheats]         (threat / defense)  │
 *   │                │  [06 Courtrooms]          (jurisdiction grid) │
 *   │                │  [07 Resilience]          (scenario Q&A)      │
 *   │                                                                │
 *   ├─ Footer (shared) ──────────────────────────────────────────────┤
 *
 * The page is reached via the "Read the blueprint" CTAs on the
 * homepage. The PRAMA loader is gated to the homepage only (see
 * components/Loader.tsx), so navigating in / out of /blueprint is a
 * pure framer-motion intro; no protocol-boot replay.
 */
export const metadata: Metadata = {
  title: "The Blueprint · PRAMA",
  description:
    "How PRAMA actually works: the edge engine, the zero-knowledge envelope, and the legal export. From your phone's lock screen down to the cryptographic core that survives a courtroom.",
  openGraph: {
    title: "The Blueprint · PRAMA",
    description:
      "How PRAMA actually works: the edge engine, the zero-knowledge envelope, and the legal export. From your phone's lock screen down to the cryptographic core that survives a courtroom.",
    type: "article",
  },
};

export default function BlueprintPage() {
  return (
    <main className="relative">
      <BlueprintNav />
      <BlueprintHeader />
      <BlueprintBody />
      <Footer />
    </main>
  );
}
