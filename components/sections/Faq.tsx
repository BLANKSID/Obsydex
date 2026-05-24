"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";

/**
 * FAQ - "The Deposition"
 *
 * The site's vocabulary is already courtroom-native (FRE 901, Daubert,
 * Lizarraga-Tirado, the Voices section's "Case 01–06"), so a generic
 * accordion would feel like a different product. Instead the FAQ is
 * staged as a cross-examination: five Exhibits, nineteen questions,
 * PRAMA on the stand. The vocabulary, mono prefixes (Q.01 / A.),
 * gold-accent edge marker, and the closing "verify.prama.id" callback
 * all reinforce the same trust narrative the rest of the page argues.
 *
 * Structural choices were dictated by the user's constraint that the
 * page not get "unneededly big":
 *
 *   - Two-column layout. The sticky exhibit rail occupies ~3 cols on
 *     desktop, the transcript panel takes the rest. Mobile collapses
 *     the rail into a horizontal pill strip up top so the section
 *     never grows taller than ~750px on either form factor.
 *
 *   - Only ONE exhibit is rendered at a time. Switching exhibits
 *     swaps panel content in place, not vertically. Without this we'd
 *     be stacking 19 collapsed accordion rows + 5 category headers,
 *     ~1500px+ of dead air.
 *
 *   - The panel has a min-h sized to the tallest exhibit so swapping
 *     exhibits never shifts the EarlyAccess section below it.
 *
 *   - First Q of each exhibit auto-expands on category change so the
 *     user always lands on content, never a wall of closed rows.
 *
 * The active-exhibit gold edge accent uses framer-motion `layoutId`
 * so it glides between exhibits on click - small but distinct, and
 * mirrors the morph language used by the loader → hero handoff.
 *
 * Editorial note - em dashes have been stripped from every answer
 * per the standing house style (they read as AI-generated and the
 * user has called them out before). Replaced with periods, commas,
 * or colons as the sentence rhythm allows.
 */

type QA = { id: string; q: string; a: string };
type Exhibit = { id: string; number: string; title: string; qa: QA[] };

const FAQ_EXHIBITS: Exhibit[] = [
  {
    id: "privacy",
    number: "01",
    title: "Privacy & data",
    qa: [
      {
        id: "see-location",
        q: "Can PRAMA see my location?",
        a: "No. Your location data is encrypted on your device before it ever leaves your phone. Our servers store only encrypted data that we mathematically cannot read. Not now. Not ever.",
      },
      {
        id: "data-collected",
        q: "What data does PRAMA actually collect?",
        a: "PRAMA fuses GPS coordinates, nearby Wi-Fi networks, atmospheric pressure, and your biometric state into a single encrypted snapshot. Raw data never leaves your device in readable form.",
      },
      {
        id: "sell-data",
        q: "Does PRAMA sell my data?",
        a: "No. We have no plaintext data to sell. Your actual location is never stored on our servers, only encrypted hashes that are mathematically meaningless without your private key.",
      },
      {
        id: "servers-hacked",
        q: "What happens if PRAMA's servers get hacked?",
        a: "An attacker would find only encrypted blobs they cannot decode. Your private AES key never leaves your device, so breaching our servers yields zero personal information about you.",
      },
    ],
  },
  {
    id: "how",
    number: "02",
    title: "How it works",
    qa: [
      {
        id: "prove-without-storing",
        q: "How does PRAMA prove I was somewhere without storing my location?",
        a: "Instead of storing your location, PRAMA creates a mathematical fingerprint of it: a hash. That fingerprint is anchored to a public blockchain every 2 hours. A judge can verify the math without ever seeing your raw data.",
      },
      {
        id: "blockchain-purpose",
        q: "What is the blockchain used for?",
        a: "The blockchain acts as an independent, tamper-proof timestamp. Every 2 hours, millions of user fingerprints are compressed into one root hash and permanently written to the Arbitrum L2 blockchain. Retroactive tampering is mathematically impossible.",
      },
      {
        id: "offline",
        q: "Does PRAMA work without internet?",
        a: "Yes. PRAMA continues recording snapshots offline and stores them securely in an encrypted vault on your device. Everything syncs automatically once you reconnect.",
      },
      {
        id: "snapshot-frequency",
        q: "How often does PRAMA record a snapshot?",
        a: "By default, PRAMA captures a snapshot every time you unlock your phone or change cell towers, typically every few minutes. Users who need minute-by-minute coverage can enable High-Security Mode.",
      },
    ],
  },
  {
    id: "legal",
    number: "03",
    title: "Legal & court use",
    qa: [
      {
        id: "admissible",
        q: "Is PRAMA evidence admissible in court?",
        a: "Yes. PRAMA exports a cryptographic Merkle Proof PDF that is independently verifiable by any judge or lawyer directly against the public blockchain. No trust in PRAMA is required. The math speaks for itself.",
      },
      {
        id: "alibi-use",
        q: "How do I use PRAMA as an alibi?",
        a: "Open the app, select the date and time range, and tap Export. PRAMA generates a court-ready PDF in seconds containing your cryptographic proof, blockchain anchor, and legal certificate.",
      },
      {
        id: "pdf-tamper",
        q: "Can the exported PDF be faked or tampered with?",
        a: "No. Every PDF is embedded with C2PA cryptographic metadata, the same standard used by global media verification tools. Any tampering with the document invalidates the cryptographic signature instantly.",
      },
      {
        id: "outside-india",
        q: "Is PRAMA valid outside India?",
        a: "Yes. PRAMA is architected to meet legal evidence standards across multiple jurisdictions including India (BSA 2023, Section 63), the United States (Daubert Standard), and GDPR-regulated regions.",
      },
    ],
  },
  {
    id: "account",
    number: "04",
    title: "Account & device",
    qa: [
      {
        id: "seed-phrase",
        q: "What is the 12-word seed phrase?",
        a: "Your seed phrase is a master recovery key generated on your device during setup. It is the only key that can decrypt your historical timeline. Write it down and store it safely. PRAMA cannot recover it for you.",
      },
      {
        id: "lose-phone",
        q: "What happens if I lose my phone?",
        a: "Install PRAMA on a new device and enter your 12-word seed phrase. Your entire encrypted timeline will restore automatically from the cloud.",
      },
      {
        id: "lose-seed",
        q: "What if I lose my seed phrase?",
        a: "Your historical data becomes permanently unrecoverable. This is intentional. If we could recover it, so could a court subpoena. We strongly recommend storing your phrase in a secure physical location.",
      },
      {
        id: "battery",
        q: "Will PRAMA drain my battery?",
        a: "No. PRAMA is engineered to use less than 2% battery per day. All cryptographic operations are handled by a hyper-efficient Rust core that completes in milliseconds and immediately goes back to sleep.",
      },
    ],
  },
  {
    id: "trust",
    number: "05",
    title: "Trust & verification",
    qa: [
      {
        id: "not-faking",
        q: "How do I know PRAMA isn't faking my data?",
        a: "You don't have to trust us. Every alibi is verified directly against the public Arbitrum blockchain at verify.prama.id, a portal open to anyone, including judges and lawyers, with no PRAMA account needed.",
      },
      {
        id: "spoof-laptop",
        q: "Can someone spoof a PRAMA snapshot from a laptop?",
        a: "No. Every snapshot must include a live hardware attestation token from Apple or Google, mathematically proving the data came from physical silicon, not a script, emulator, or server farm.",
      },
      {
        id: "clock-tamper",
        q: "What stops someone from tampering with their phone's clock?",
        a: "PRAMA bypasses the device clock entirely. Timestamps are sourced from Cloudflare's Roughtime, an independent cryptographic time-sync network that is immune to OS-level clock manipulation.",
      },
    ],
  },
];

export function Faq() {
  const [activeExhibitId, setActiveExhibitId] = useState<string>(
    FAQ_EXHIBITS[0].id,
  );
  const [activeQuestionId, setActiveQuestionId] = useState<string | null>(
    FAQ_EXHIBITS[0].qa[0].id,
  );

  const activeExhibit =
    FAQ_EXHIBITS.find((e) => e.id === activeExhibitId) ?? FAQ_EXHIBITS[0];

  // Switching exhibits auto-opens the first question of the new exhibit.
  // Without this the user lands on a wall of closed rows and has to
  // hunt for the first answer, which is precisely the FAQ failure mode
  // we're trying to avoid.
  const handleExhibitChange = (id: string) => {
    if (id === activeExhibitId) return;
    const next = FAQ_EXHIBITS.find((e) => e.id === id);
    setActiveExhibitId(id);
    setActiveQuestionId(next?.qa[0]?.id ?? null);
  };

  const handleQuestionToggle = (id: string) => {
    setActiveQuestionId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="relative py-32 md:py-44">
      <div className="mx-auto max-w-7xl px-6">
        <Header />

        <div className="mt-14 grid grid-cols-1 gap-8 md:mt-20 md:grid-cols-12 md:gap-10 lg:gap-14">
          <ExhibitTabsMobile
            exhibits={FAQ_EXHIBITS}
            activeId={activeExhibitId}
            onChange={handleExhibitChange}
          />
          <ExhibitRail
            exhibits={FAQ_EXHIBITS}
            activeId={activeExhibitId}
            onChange={handleExhibitChange}
          />
          <TranscriptPanel
            exhibit={activeExhibit}
            activeQuestionId={activeQuestionId}
            onToggle={handleQuestionToggle}
          />
        </div>
      </div>
    </section>
  );
}

/* ─── Header ─────────────────────────────────────────────────────── */

function Header() {
  return (
    <div className="flex flex-col items-start gap-5 md:max-w-[820px]">
      <Chip>Cross-examination · Q.A</Chip>
      <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
        Everything you
        <br />
        <em>need to know.</em>
      </h2>
      <p className="max-w-[640px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
        Five exhibits. Nineteen questions. The same answers PRAMA gives
        any judge, lawyer, or opposing party who walks into the room.
      </p>
    </div>
  );
}

/* ─── Desktop exhibit rail (sticky) ──────────────────────────────── */

type RailProps = {
  exhibits: Exhibit[];
  activeId: string;
  onChange: (id: string) => void;
};

function ExhibitRail({ exhibits, activeId, onChange }: RailProps) {
  return (
    <nav
      aria-label="FAQ exhibits"
      className="hidden md:col-span-4 md:block lg:col-span-3"
    >
      <ul className="sticky top-24 flex flex-col gap-1">
        {exhibits.map((ex) => {
          const isActive = ex.id === activeId;
          return (
            <li key={ex.id} className="relative">
              {/* Gold edge accent rides between exhibits using a shared
                  layoutId so framer-motion physically glides it from
                  old → new position rather than fading. Same morph
                  language the loader → hero handoff uses. */}
              {isActive && (
                <motion.span
                  layoutId="faq-active-edge"
                  className="absolute left-0 top-2 bottom-2 w-[2px] rounded-full bg-accent"
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 34,
                  }}
                />
              )}
              <button
                type="button"
                onClick={() => onChange(ex.id)}
                className={cn(
                  "group flex w-full flex-col items-start gap-1 rounded-lg",
                  "border border-transparent px-4 py-3 text-left",
                  "transition-colors duration-300",
                  isActive
                    ? "bg-bg-elev/40"
                    : "hover:border-border hover:bg-bg-elev/25",
                )}
              >
                <span
                  className={cn(
                    "mono text-[9.5px] uppercase tracking-[0.22em]",
                    "transition-colors duration-300",
                    isActive ? "text-accent" : "text-fg-dim",
                  )}
                >
                  Exhibit {ex.number}
                </span>
                <span
                  className={cn(
                    "display text-[15px] leading-tight",
                    "transition-colors duration-300",
                    isActive
                      ? "text-fg"
                      : "text-fg-muted group-hover:text-fg",
                  )}
                >
                  {ex.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ─── Mobile exhibit pill strip (horizontal scroll) ──────────────── */

function ExhibitTabsMobile({ exhibits, activeId, onChange }: RailProps) {
  return (
    <nav
      aria-label="FAQ exhibits"
      // Bleed the strip to the viewport edge so partial pills at the
      // edge cue scrollability. Then re-pad the inner ul to align with
      // the section gutter.
      className={cn(
        "-mx-6 overflow-x-auto md:hidden",
        "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
      )}
    >
      <ul className="flex min-w-max items-stretch gap-2 px-6">
        {exhibits.map((ex) => {
          const isActive = ex.id === activeId;
          return (
            <li key={ex.id} className="shrink-0">
              <button
                type="button"
                onClick={() => onChange(ex.id)}
                className={cn(
                  "flex flex-col items-start gap-0.5 rounded-lg",
                  "border px-3 py-2 transition-colors duration-200",
                  isActive
                    ? "border-accent/40 bg-bg-elev/60"
                    : "border-border bg-bg-elev/20",
                )}
              >
                <span
                  className={cn(
                    "mono text-[9px] uppercase tracking-[0.22em]",
                    isActive ? "text-accent" : "text-fg-dim",
                  )}
                >
                  Exhibit {ex.number}
                </span>
                <span
                  className={cn(
                    "display whitespace-nowrap text-[13px] leading-tight",
                    isActive ? "text-fg" : "text-fg-muted",
                  )}
                >
                  {ex.title}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ─── Transcript panel ───────────────────────────────────────────── */

type PanelProps = {
  exhibit: Exhibit;
  activeQuestionId: string | null;
  onToggle: (id: string) => void;
};

function TranscriptPanel({
  exhibit,
  activeQuestionId,
  onToggle,
}: PanelProps) {
  return (
    // The min-h is sized to the worst case (4 questions, longest
    // expanded answer) so toggling exhibits never shifts the section
    // below this one. Hard-coded rather than measured because the
    // content is static and we want zero layout thrash.
    <div className="md:col-span-8 md:min-h-[560px] lg:col-span-9">
      <AnimatePresence mode="wait">
        <motion.div
          key={exhibit.id}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex items-center gap-2">
            <span className="dot" style={{ color: "var(--accent, #d4b88a)" }} />
            <span className="mono text-[10px] uppercase tracking-[0.22em] text-accent">
              Exhibit {exhibit.number} · {exhibit.title}
            </span>
          </div>
          <div className="mt-4 h-px w-full bg-gradient-to-r from-border-strong via-border-strong/40 to-transparent" />

          <ul className="mt-2 divide-y divide-border">
            {exhibit.qa.map((qa, i) => (
              <QuestionRow
                key={qa.id}
                qa={qa}
                index={i}
                isActive={qa.id === activeQuestionId}
                onToggle={() => onToggle(qa.id)}
              />
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ─── Single Q / A row ───────────────────────────────────────────── */

type RowProps = {
  qa: QA;
  index: number;
  isActive: boolean;
  onToggle: () => void;
};

function QuestionRow({ qa, index, isActive, onToggle }: RowProps) {
  const qLabel = `Q.${String(index + 1).padStart(2, "0")}`;
  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isActive}
        className="group flex w-full items-start gap-4 py-5 text-left"
      >
        <span
          className={cn(
            "mono mt-[6px] shrink-0 text-[10px] uppercase tracking-[0.22em]",
            "transition-colors duration-200",
            isActive ? "text-accent" : "text-fg-dim",
          )}
        >
          {qLabel}
        </span>
        <span
          className={cn(
            "display flex-1 text-[17px] leading-[1.4] md:text-[19px]",
            "transition-colors duration-200",
            isActive
              ? "text-fg"
              : "text-fg-muted group-hover:text-fg",
          )}
        >
          {qa.q}
        </span>
        <span
          aria-hidden
          className={cn(
            "mono mt-1 shrink-0 text-[16px] leading-none",
            "transition-colors duration-200",
            isActive
              ? "text-accent"
              : "text-fg-dim group-hover:text-fg-muted",
          )}
        >
          {isActive ? "−" : "+"}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isActive && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex gap-4 pb-6 pl-[44px] pr-8 md:pl-[52px]">
              <span className="mono mt-[5px] shrink-0 text-[10px] uppercase tracking-[0.22em] text-accent">
                A.
              </span>
              <p className="text-[14.5px] leading-[1.7] text-fg-muted md:text-[15px]">
                {qa.a}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
