"use client";

import { useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";

/**
 * Voices - "the proof gap" section.
 *
 * Each card has two faces: the human VOICE (raw, serif, emotional) and
 * the PRAMA RECEIPT (mono, technical, restrained) that explains what
 * cryptographic proof would have changed the outcome of *this specific*
 * case. The reader toggles per-card via a tiny segmented control in the
 * header. The two states cross-fade in place; cards have a min-height
 * so the swap never reflows the page.
 *
 * The use-case surface PRAMA covers is much broader than deepfakes
 * alone - anywhere a person needs to prove where they were, what they
 * were doing, who they were with, at a specific moment, in a way a
 * counter-party cannot dismiss. The six cards here are chosen to span
 * that surface:
 *
 *   1. School deepfake (parent POV)        → continuous device-bound timeline
 *   2. Taxi/gig false sexual assault       → always-on, signed ride recording
 *   3. Staged-crash insurance fraud        → multi-sensor impact reconstruction
 *   4. Rideshare wrongful deactivation     → platform-independent ride receipts
 *   5. False personal accusation           → multi-year presence record
 *   6. AI voice-clone family scam          → real-time signed proof-of-life
 *
 * Provenance - every quote here is verbatim from a named, on-record
 * public source. All six source URLs return HTTP 200 as of this commit.
 *
 *   1. Audrey Greenberg - NBC10 Philadelphia, Mar 2026 Shapiro roundtable
 *      on the Radnor HS deepfake incident.
 *   2. Mohammed Asif - Metro (UK), 2013. Quote and the trial judge's
 *      sentencing remark both reported verbatim.
 *   3. Ashpia Natasha - People magazine, Oct 2024. NY Belt Parkway
 *      staged-crash, prosecutors later charged the alleged organisers
 *      (Patch, Oct 2024).
 *   4. Mirwais Noory - CalMatters / NSPR, Apr 2026. California
 *      driver-deactivation lawsuit against Uber.
 *   5. Corey Wade - Tyler Morning Telegraph / Longview News-Journal,
 *      Mar 2026. Acquitted by Gregg County jury after a 2-year
 *      indictment that destroyed his finances and family life.
 *   6. Sharon Brightwell - The Hill / WFLA, Jul 2025. Florida woman
 *      conned out of $15,000 by an AI-cloned voice of her daughter.
 *
 * Reddit/X verbatim quotes are deliberately omitted: research ethics
 * (and Reddit's own bot-blocking) make it neither safe nor reliable to
 * scrape anonymous user-generated text and reproduce it on a marketing
 * page. The cases above all chose to speak publicly with their names.
 */

type Voice = {
  id: string;
  source: string;        // top-left in mono, e.g. "NBC10 Philadelphia"
  date: string;          // top-right in mono, e.g. "Mar 2026"
  quote: string;
  name: string;          // bottom-left attribution
  context: string;       // second line under name, the situation in one breath
  url: string;           // canonical source URL
  receipt: string;       // PRAMA RECEIPT panel body
  caseTag: string;       // tiny tag rendered above the receipt body
  size: "hero" | "md" | "sm";
};

const VOICES: Voice[] = [
  {
    id: "greenberg",
    source: "NBC10 Philadelphia",
    date: "Mar 2026",
    quote:
      "I hear my daughter screaming upstairs, 'Mom, mom.' I run up the stairs. I say 'What's going on?' She said 'Somebody in school made naked videos of me.' And my heart dropped.",
    name: "Audrey Greenberg",
    context: "Parent · Radnor HS deepfake · Pennsylvania",
    url: "https://www.nbcphiladelphia.com/news/local/ai-generated-images-safety-round-table-radnor-high-school-school-pennsylvania/4371569/",
    caseTag: "Case 01 · School deepfake",
    receipt:
      "Her daughter's phone was on the nightstand, in her bedroom, paired to the home Wi-Fi, with her own biometric attestation on the lock screen, at every timestamp the video claims she was elsewhere. PRAMA produces that timeline by default. Anchored to a public chain. Notarised at capture. Court-admissible the moment the question is asked, not months later.",
    size: "hero",
  },
  {
    id: "wade",
    source: "Tyler Morning Telegraph",
    date: "Mar 2026",
    quote:
      "If you're going to take something to trial, wouldn't you have to have something better than what they presented? You really ruined my life for that. Lost everything I had for that.",
    name: "Corey Wade",
    context: "Acquitted after 2-year indictment · East Texas",
    url: "https://tylerpaper.com/2026/04/06/a-false-sexual-assault-allegation-destroyed-this-east-texas-mans-life-in-some-ways-his-new-one-is-better/",
    caseTag: "Case 02 · False personal accusation",
    receipt:
      "A continuous, cryptographically anchored record of where he actually was, what devices were within Bluetooth range of his, and whose biometric was bound to his phone, on every single day inside the two-year window the indictment covered. The DA's case never reaches a grand jury. The house, the cars, the 401K, the marriage all stay intact.",
    size: "md",
  },
  {
    id: "natasha",
    source: "People · WPIX New York",
    date: "Oct 2024",
    quote:
      "I just proceeded to treat it like an accident. I asked them if they were okay. I watched the video multiple times and that's when it hit me. Oh my God, this is probably a setup.",
    name: "Ashpia Natasha",
    context: "Targeted in a staged crash · Belt Parkway, Queens",
    url: "https://people.com/woman-records-dash-cam-video-of-car-backing-into-her-vehicle-alleges-insurance-scam-attempt-8732378",
    caseTag: "Case 03 · Insurance fraud",
    receipt:
      "Multi-sensor fingerprints from the moment of impact: which vehicle decelerated first, heading vectors, accelerometer signatures, the exact impact axis, and the Wi-Fi/Bluetooth witnesses present at that intersection at that second. The adjuster reviews physics, not narratives. The fake claim is denied before it ever reaches the insurer's payout queue.",
    size: "md",
  },
  {
    id: "asif",
    source: "Metro · UK",
    date: "2013",
    quote:
      "She really has turned my life upside down and I truly wish I can go back to how I used to be, but life is hard at the moment.",
    name: "Mohammed Asif",
    context: "Taxi driver · falsely accused of sexual assault · Nottingham",
    url: "https://metro.co.uk/2013/07/04/cab-driver-saved-by-app-over-false-sex-claims-3869867/",
    caseTag: "Case 04 · Gig worker accusation",
    receipt:
      "The trial judge said openly that without the phone recording, Mohammed would still be in custody awaiting trial. PRAMA is that recording, always-on, by default, with cryptographic signatures that make it tamper-evident. Innocence stops being a gamble on whether the camera happened to be rolling that day.",
    size: "sm",
  },
  {
    id: "noory",
    source: "CalMatters · NSPR",
    date: "Apr 2026",
    quote:
      "I'm the only one with income. It has turned my life upside down.",
    name: "Mirwais Noory",
    context: "Rideshare driver, 8 years · deactivated, dashcam ignored",
    url: "https://www.mynspr.org/news/2026-04-20/rideshare-drivers-sue-uber-over-being-kicked-off-app-in-new-challenge-to-california-law",
    caseTag: "Case 05 · Wrongful deactivation",
    receipt:
      "He had dashcam footage. The platform refused to look at it. PRAMA produces a platform-independent receipt for every fare, bound to his biometric identity and anchored publicly. When deactivation arrives with no explanation, the appeal is no longer his word against the rider's. It is the same kind of evidence a court would accept.",
    size: "sm",
  },
  {
    id: "brightwell",
    source: "The Hill · WFLA",
    date: "Jul 2025",
    quote:
      "There is nobody that could convince me that it wasn't her. I know my daughter's cry.",
    name: "Sharon Brightwell",
    context: "$15,000 lost to an AI voice-clone scam · Florida",
    url: "https://thehill.com/policy/technology/5404134-florida-woman-ai-scam-clone-daughters-voice/",
    caseTag: "Case 06 · AI voice impersonation",
    receipt:
      "The clone called from a spoofed number with her daughter's exact voice, in distress. PRAMA inverts the problem: instead of trusting the voice on the line, she could request a signed proof-of-life receipt from her daughter's actual device in seconds: real location, real biometric, real timestamp. Voices can be cloned. Cryptographic presence cannot.",
    size: "sm",
  },
];

// Tailwind needs literal class strings present in source for the JIT to
// extract them. Size → desktop col-span.
const COL_SPAN: Record<Voice["size"], string> = {
  hero: "md:col-span-12",
  md: "md:col-span-6",
  sm: "md:col-span-4",
};

// Min-heights tuned so the VOICE↔RECEIPT cross-fade never reflows the
// page AND nothing is ever clipped. Because the inner faces are
// absolutely positioned (to prevent mid-animation reflow), anything
// taller than the inner box gets cut off - so we size the min-h to
// whatever the *receipt* face needs in the worst case for each size:
// the receipt is always the taller face (case tag + 6–8 line body +
// proof chip row + attribution row). The voice face simply gets a
// little extra breathing room inside the same envelope, which reads
// as editorial whitespace rather than emptiness.
const MIN_HEIGHT: Record<Voice["size"], string> = {
  hero: "min-h-[300px] md:min-h-[360px]",
  md: "min-h-[380px] md:min-h-[420px]",
  sm: "min-h-[460px] md:min-h-[500px]",
};

// Hero gets the largest quote treatment; md gets standard pull-quote;
// sm cards trade some quote size for room for the receipt panel.
const QUOTE_SIZE: Record<Voice["size"], string> = {
  hero: "text-[24px] md:text-[34px] leading-[1.25]",
  md: "text-[19px] md:text-[22px] leading-[1.4]",
  sm: "text-[17px] md:text-[18.5px] leading-[1.45]",
};

const cardReveal = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.06 },
  }),
};

const faceFade = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
};

export function Voices() {
  return (
    <section id="voices" className="relative py-32 md:py-44">
      <div className="mx-auto max-w-7xl px-6">
        {/* ─── Header ─────────────────────────────────────────────── */}
        <div className="flex flex-col items-start gap-5 md:max-w-[860px]">
          <Chip>Field cases · The proof gap</Chip>
          <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
            These are not
            <br />
            <em>hypothetical.</em>
          </h2>
          <p className="max-w-[700px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
            Six real people, on the record, across six different attacks:
            a school deepfake, a wrongful indictment, a staged crash, a
            falsely accused taxi driver, a livelihood deactivated overnight,
            a family scammed by an AI-cloned voice. Every card has two
            faces. The voice. And the receipt that would have changed the
            outcome.
          </p>
        </div>

        {/* ─── Card grid ──────────────────────────────────────────── */}
        <div className="mt-16 grid grid-cols-1 gap-4 md:mt-20 md:grid-cols-12 md:gap-5">
          {VOICES.map((v, i) => (
            <VoiceCard key={v.id} voice={v} index={i} />
          ))}
        </div>

        {/* ─── Closing thesis bridge ───────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "mt-16 flex flex-col items-start gap-3 border-t border-border pt-10",
            "md:mt-20 md:flex-row md:items-center md:justify-between",
          )}
        >
          <p className="display max-w-[720px] text-[19px] leading-[1.45] text-fg md:text-[22px]">
            Six different attacks. Six different industries. Same missing
            piece:
            <em> proof that what they say happened, actually happened.</em>
          </p>
          <span className="mono text-[10.5px] uppercase tracking-[0.22em] text-fg-dim">
            PRAMA is that proof, captured before the attack.
          </span>
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────────────────────────────────────────────────────────── */
/*  Card                                                                */
/* ──────────────────────────────────────────────────────────────────── */

type Face = "voice" | "receipt";

function VoiceCard({ voice, index }: { voice: Voice; index: number }) {
  const [face, setFace] = useState<Face>("voice");
  const isReceipt = face === "receipt";

  return (
    <motion.article
      custom={index}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      variants={cardReveal}
      className={cn(
        "group relative flex flex-col gap-5 overflow-hidden rounded-2xl",
        "border bg-surface/50 p-7 backdrop-blur-sm md:p-8",
        "transition-colors duration-500",
        isReceipt
          ? "border-accent/40 bg-bg-elev/70"
          : "border-border hover:border-border-strong",
        MIN_HEIGHT[voice.size],
        COL_SPAN[voice.size],
      )}
    >
      {/* ─── Header strip: source · date · VOICE / RECEIPT toggle ── */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="mono truncate text-[10px] uppercase tracking-[0.22em] text-fg-dim">
            {voice.source}
          </span>
          <span className="mono text-[9px] uppercase tracking-[0.22em] text-fg-dim/70">
            {voice.date}
          </span>
        </div>
        <FaceToggle face={face} onChange={setFace} />
      </div>

      <div
        className={cn(
          "h-px w-full transition-colors duration-500",
          isReceipt
            ? "bg-gradient-to-r from-transparent via-accent/40 to-transparent"
            : "bg-gradient-to-r from-transparent via-border-strong to-transparent",
        )}
      />

      {/* ─── Face content (cross-fades on toggle) ─────────────────── */}
      {/*  Each face is absolutely positioned inside this relative box  */}
      {/*  so the card's height is governed only by min-h on the        */}
      {/*  article. Without this, the brief moment when AnimatePresence */}
      {/*  has the exiting face still mounted alongside the entering    */}
      {/*  one would push the parent flex container taller and cause a  */}
      {/*  visible mid-animation pop. With absolute positioning the     */}
      {/*  faces stack and the envelope stays rock-stable.              */}
      <div className="relative flex-1">
        <AnimatePresence mode="wait" initial={false}>
          {isReceipt ? (
            <motion.div
              key="receipt"
              {...faceFade}
              className="absolute inset-0 flex flex-col gap-4"
            >
              <ReceiptFace voice={voice} />
            </motion.div>
          ) : (
            <motion.div
              key="voice"
              {...faceFade}
              className="absolute inset-0 flex flex-col gap-4"
            >
              <VoiceFace voice={voice} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hero gets a slightly warmer hover glow because it carries the
          emotional weight of the section. Receipt mode replaces the
          glow with a quiet gold edge that ties to the toggle's accent. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-500",
          isReceipt
            ? "opacity-100 bg-[radial-gradient(520px_300px_at_50%_0%,rgba(212,184,138,0.06),transparent_70%)]"
            : "opacity-0 group-hover:opacity-100 bg-[radial-gradient(420px_260px_at_50%_0%,rgba(212,184,138,0.07),transparent_70%)]",
        )}
      />
    </motion.article>
  );
}

/* ─── VOICE face ─────────────────────────────────────────────────── */

function VoiceFace({ voice }: { voice: Voice }) {
  return (
    <>
      <blockquote className="relative flex flex-1 flex-col">
        <span
          aria-hidden
          className="display absolute -left-1 -top-3 select-none text-[44px] leading-none text-accent/40"
        >
          “
        </span>
        <p
          className={cn(
            "display pl-4 pt-2 text-fg",
            QUOTE_SIZE[voice.size],
          )}
        >
          {voice.quote}
        </p>
      </blockquote>

      <FooterRow voice={voice} mode="voice" />
    </>
  );
}

/* ─── RECEIPT face ───────────────────────────────────────────────── */

function ReceiptFace({ voice }: { voice: Voice }) {
  return (
    <>
      <div className="flex flex-1 flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="dot text-accent" />
          <span className="mono text-[10px] uppercase tracking-[0.22em] text-accent">
            {voice.caseTag}
          </span>
        </div>

        <p
          className={cn(
            "text-fg",
            // Receipt text is slightly tighter & smaller than the quote
            // so the technical paragraph reads as evidence, not poetry.
            voice.size === "hero"
              ? "text-[16.5px] leading-[1.55] md:text-[18px] md:leading-[1.55]"
              : "text-[14px] leading-[1.6] md:text-[14.5px]",
          )}
        >
          {voice.receipt}
        </p>

        <ProofChipRow size={voice.size} />
      </div>

      <FooterRow voice={voice} mode="receipt" />
    </>
  );
}

// Three small mono pills that name the cryptographic primitives behind
// every PRAMA receipt. They're identical across cards on purpose -
// PRAMA is one engine, not six different products.
function ProofChipRow({ size }: { size: Voice["size"] }) {
  const chips = ["Continuous capture", "Biometric bind", "Anchored"];
  return (
    <ul
      className={cn(
        "flex flex-wrap gap-1.5",
        size === "hero" ? "mt-1" : "mt-auto",
      )}
    >
      {chips.map((c) => (
        <li
          key={c}
          className={cn(
            "mono rounded-full border border-accent/25 bg-accent/5 px-2 py-0.5",
            "text-[9px] uppercase tracking-[0.22em] text-accent/90",
          )}
        >
          {c}
        </li>
      ))}
    </ul>
  );
}

/* ─── Shared footer row (attribution + source link) ───────────────── */

function FooterRow({ voice, mode }: { voice: Voice; mode: Face }) {
  return (
    <div
      className={cn(
        "mt-auto flex flex-wrap items-end justify-between gap-x-4 gap-y-3 pt-2",
        // In receipt mode the attribution dims slightly so the receipt
        // body carries the focus. In voice mode the attribution holds
        // its own as the visible signature on the quote.
        mode === "receipt" && "opacity-80",
      )}
    >
      <div className="flex min-w-0 flex-col gap-1">
        <span className="mono truncate text-[11px] uppercase tracking-[0.18em] text-fg">
          {voice.name}
        </span>
        <span className="mono truncate text-[9.5px] uppercase tracking-[0.22em] text-fg-dim">
          {voice.context}
        </span>
      </div>
      <a
        href={voice.url}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "mono inline-flex shrink-0 items-center gap-1.5 text-[9.5px]",
          "uppercase tracking-[0.22em] text-fg-dim",
          "transition-colors duration-200 hover:text-accent",
        )}
      >
        View source
        <ArrowOut />
      </a>
    </div>
  );
}

/* ─── Tiny segmented control: VOICE / RECEIPT ────────────────────── */

function FaceToggle({
  face,
  onChange,
}: {
  face: Face;
  onChange: (next: Face) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Card face"
      className={cn(
        "shrink-0 inline-flex items-center gap-1 rounded-full border",
        "border-border bg-bg/60 px-1 py-0.5",
      )}
    >
      <ToggleButton
        active={face === "voice"}
        activeTone="fg"
        onClick={() => onChange("voice")}
      >
        Voice
      </ToggleButton>
      <span aria-hidden className="text-fg-dim/60">
        ·
      </span>
      <ToggleButton
        active={face === "receipt"}
        activeTone="accent"
        onClick={() => onChange("receipt")}
      >
        Receipt
      </ToggleButton>
    </div>
  );
}

function ToggleButton({
  active,
  activeTone,
  onClick,
  children,
}: {
  active: boolean;
  activeTone: "fg" | "accent";
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "mono rounded-full px-2 py-0.5 text-[9px] uppercase tracking-[0.22em]",
        "transition-colors duration-200",
        active
          ? activeTone === "accent"
            ? "text-accent"
            : "text-fg"
          : "text-fg-dim hover:text-fg-muted",
      )}
    >
      {children}
    </button>
  );
}

function ArrowOut() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      aria-hidden
      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    >
      <path
        d="M2.5 7.5L7.5 2.5M7.5 2.5H3.5M7.5 2.5V6.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
