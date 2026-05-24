/**
 * Data for the Blueprint page, distilled from the PRAMA master system
 * architecture document (Version 1.0.0, March 2026). Written from a
 * user's point of view first, with restrained technical depth.
 *
 * What's deliberately NOT here: the global blockchain-anchoring tier
 * (Tier 5 / Phase E in the source doc). The team is moving off
 * Arbitrum to a different notarization layer, so any specifics would
 * date the page within weeks. The general idea, that snapshots get
 * notarized externally for tamper-evidence, is mentioned in passing
 * inside the courtroom section without naming the substrate.
 */

export type BlueprintSection = {
  id: string;
  number: string;
  label: string;
  /** Short title shown in the TOC and as the section header. */
  title: string;
  /** One-line description shown in the TOC sub-text. */
  blurb: string;
};

export const BLUEPRINT_SECTIONS: BlueprintSection[] = [
  {
    id: "premise",
    number: "01",
    label: "Premise",
    title: "Reverse deepfake defense",
    blurb: "Stop detecting fakes, prove what's real",
  },
  {
    id: "snapshot",
    number: "02",
    label: "Reality snapshot",
    title: "What gets captured, every five minutes",
    blurb: "Six independent sensors, one cryptographic hash",
  },
  {
    id: "edge",
    number: "03",
    label: "Edge engine",
    title: "Your phone is the entire system",
    blurb: "UI · hardware bridge · Rust core · local vault",
  },
  {
    id: "zero-knowledge",
    number: "04",
    label: "Zero-knowledge",
    title: "The server is blind by design",
    blurb: "What stays on-device · what reaches us",
  },
  {
    id: "anti-cheats",
    number: "05",
    label: "Anti-cheats",
    title: "Five attacks, five mathematical blocks",
    blurb: "Spoofing · time · emulators · biometrics · SIM swap",
  },
  {
    id: "courtrooms",
    number: "06",
    label: "Courtrooms",
    title: "Built to pass the evidentiary bar",
    blurb: "Daubert · BSA §63 · DPDP · GDPR · C2PA",
  },
  {
    id: "resilience",
    number: "07",
    label: "Resilience",
    title: "When life breaks, PRAMA doesn't",
    blurb: "Battery · offline · lost phone · seed loss",
  },
];

/* ────────────────────────────────────────────────────────────────────── */
/*  02 · Reality snapshot                                                 */
/* ────────────────────────────────────────────────────────────────────── */

/** A single sensor that contributes to the snapshot's Superhash. */
export type SnapshotSensor = {
  /** Display name shown on the card. */
  name: string;
  /** Tiny mono spec, what it returns. */
  spec: string;
  /** Plain-English description of what it adds. */
  note: string;
};

export const SNAPSHOT_SENSORS: SnapshotSensor[] = [
  {
    name: "GPS",
    spec: "lat / lon · ±0.4 m",
    note:
      "Your position. Fast to lock, easy to spoof on its own, so it never travels alone.",
  },
  {
    name: "Wi-Fi BSSIDs",
    spec: "up to 12 networks",
    note:
      "Hardware MAC addresses of surrounding routers. Each one is a fixed physical anchor.",
  },
  {
    name: "Cell towers",
    spec: "MCC / MNC IDs",
    note:
      "Carrier identifiers. Bouncing these requires actual RF gear, not software.",
  },
  {
    name: "Bluetooth",
    spec: "proximity beacons",
    note:
      "BLE devices within range: laptops, headphones, retail beacons. A passive crowd.",
  },
  {
    name: "Barometer",
    spec: "altitude · hPa",
    note:
      "Air pressure. Catches floor changes inside multi-storey buildings GPS can't see.",
  },
  {
    name: "Biometric state",
    spec: "Face ID · HR",
    note:
      "Last Face ID unlock + a live Apple Watch heartbeat. Proves a human was holding it.",
  },
];

/* ────────────────────────────────────────────────────────────────────── */
/*  03 · Edge engine                                                      */
/* ────────────────────────────────────────────────────────────────────── */

export type EdgeLayer = {
  /** Layer index, used for the column on the left. */
  index: string;
  /** Display name of the module. */
  name: string;
  /** The tech stack, mono label under the name. */
  stack: string;
  /** Plain-English of what it does. */
  body: string;
};

export const EDGE_LAYERS: EdgeLayer[] = [
  {
    index: "01",
    name: "Mobile UI",
    stack: "Flutter · Dart",
    body:
      "What you see. Onboarding, dashboards, the privacy panel, and the export button. Pure presentation. It never touches a cryptographic key directly.",
  },
  {
    index: "02",
    name: "Hardware bridge",
    stack: "Kotlin · Swift",
    body:
      "Native OS code that runs as a foreground service on Android and an event-driven listener on iOS. Its only job is to ask the OS for raw sensor readings and pass them down.",
  },
  {
    index: "03",
    name: "Crypto core",
    stack: "Rust · FFI",
    body:
      "The brain. SHA-256, AES-256, Curve25519 / ECDH, PDF formatting. Compiled to ARM64, called through `flutter_rust_bridge` so the math is byte-identical on iOS and Android.",
  },
  {
    index: "04",
    name: "Local vault",
    stack: "SQLite · SQLCipher",
    body:
      "Your full chronological timeline, AES-256 encrypted, sitting on the device. It doubles as the offline sync queue; snapshots get written here when there's no signal.",
  },
  {
    index: "05",
    name: "Legal export",
    stack: "Rust · C2PA",
    body:
      "Turns hashes into a court-ready PDF. C2PA metadata is injected directly into the file so any provenance-aware tool flags it as hardware-verified.",
  },
];

/* ────────────────────────────────────────────────────────────────────── */
/*  04 · Zero-knowledge split panel                                       */
/* ────────────────────────────────────────────────────────────────────── */

export const ON_DEVICE: string[] = [
  "Raw GPS, Wi-Fi, BLE, biometric data",
  "AES master key (derived from your 12-word seed)",
  "Full chronological timeline (SQLCipher vault)",
  "Private signing key (Ed25519, from seed)",
  "Plaintext PDFs at export time",
];

export const ON_SERVER: string[] = [
  "AES-encrypted blob (we cannot decrypt it)",
  "Superhash · the snapshot's fingerprint",
  "Anonymous user identifier · no name, no email in the ledger",
  "Public keys only",
  "Hashed source IP · no geolocation possible",
];

/* ────────────────────────────────────────────────────────────────────── */
/*  05 · Anti-cheats                                                      */
/* ────────────────────────────────────────────────────────────────────── */

export type AntiCheat = {
  id: string;
  threat: string;
  /** One-line description of the attack scenario. */
  scenario: string;
  defenseTitle: string;
  defense: string;
};

export const ANTI_CHEATS: AntiCheat[] = [
  {
    id: "gps-spoof",
    threat: "GPS spoofing",
    scenario:
      "A $5 USB emulator can rewrite your coordinates to anywhere on Earth.",
    defenseTitle: "Multi-modal sensor fusion",
    defense:
      "Spoofing one signal is cheap. Simultaneously faking a coherent ring of 12 surrounding Wi-Fi BSSIDs, cell-tower MCC / MNC IDs, and a barometric pressure trace requires physical RF infrastructure. The Superhash binds them together.",
  },
  {
    id: "time-tamper",
    threat: "Time tampering",
    scenario:
      "The device clock is editable from Settings. An attacker rolls it backward to fabricate a past alibi.",
    defenseTitle: "Cloudflare Roughtime + hardware monotonic clock",
    defense:
      "Every online snapshot fetches a cryptographically-signed UTC from Roughtime, bypassing the OS clock entirely. Offline, PRAMA uses the device's hardware monotonic clock to measure exact elapsed time since the last anchor.",
  },
  {
    id: "emulator",
    threat: "Software emulator",
    scenario:
      "An attacker writes a Python script on a laptop and posts millions of fake payloads to the API.",
    defenseTitle: "Hardware attestation, ingress",
    defense:
      "Every payload carries a live Apple App Attest or Google Play Integrity token. The ingestion service mathematically verifies the call came from real silicon. Emulator payloads are dropped at the gateway, never touch the database.",
  },
  {
    id: "left-behind",
    threat: "Phone left behind",
    scenario:
      "Adversary leaves the device in an office to manufacture an alibi while operating elsewhere.",
    defenseTitle: "Continuous biometric binding",
    defense:
      "Each snapshot is bound to a recent biometric event: a Face ID unlock, an Apple Watch heart-rate reading, or a wrist-detection signal from WearOS. No biometric activity, no signature, no proof.",
  },
  {
    id: "sim-swap",
    threat: "SIM swap",
    scenario:
      "Hacker swaps your phone number, signs in via Keycloak with the OTP, tries to post forged snapshots under your identity.",
    defenseTitle: "Ed25519 signature from seed",
    defense:
      "Every payload is signed with an Ed25519 private key derived from your 12-word seed on Day 1. The attacker doesn't have the seed. The signature fails verification. The payload is rejected before it reaches the queue.",
  },
];

/* ────────────────────────────────────────────────────────────────────── */
/*  06 · Courtrooms / Compliance                                          */
/* ────────────────────────────────────────────────────────────────────── */

export type Jurisdiction = {
  region: string;
  framework: string;
  /** One-line summary of the framework's requirement. */
  requires: string;
  /** What PRAMA does to satisfy it. */
  satisfies: string;
};

export const JURISDICTIONS: Jurisdiction[] = [
  {
    region: "United States",
    framework: "Daubert Standard",
    requires:
      "Scientific evidence must be testable, peer-reviewed, with a known error rate, and accepted by its scientific community.",
    satisfies:
      "PRAMA relies entirely on open-source primitives: SHA-256, Merkle trees, Curve25519. Decades of peer review, error rate effectively zero. No black-box detection AI to defend.",
  },
  {
    region: "India",
    framework: "Bharatiya Sakshya Adhiniyam (BSA), 2023 · §63",
    requires:
      "Electronic records need a certificate stating the device identifier, hashing algorithm, and verification path before they're admissible.",
    satisfies:
      "`prama-legal-export` auto-generates the §63 schedule: device IMEI, SHA-256 spec, the full verification trail. The schedule is appended to every exported PDF.",
  },
  {
    region: "EU / India",
    framework: "GDPR · DPDP Act",
    requires:
      "Absolute data minimization. No central honeypot of personally identifiable information.",
    satisfies:
      "The central ledger stores only encrypted blobs + Superhashes. The identity service is physically isolated from the ledger. A full breach yields no PII, no plaintext, no map from hash to person.",
  },
  {
    region: "Global media",
    framework: "C2PA · Content Provenance",
    requires:
      "Cryptographically-signed manifests embedded in media files, recognizable by C2PA-aware tools.",
    satisfies:
      "Exported PDFs carry C2PA metadata injected at the Rust core. Browsers, newsroom CMSs, and social platforms with C2PA support flag the file as hardware-verified provenance.",
  },
];

/* ────────────────────────────────────────────────────────────────────── */
/*  07 · Resilience Q&A                                                   */
/* ────────────────────────────────────────────────────────────────────── */

export type ResilienceQA = {
  /** Short, conversational scenario header. */
  scenario: string;
  /** The honest answer, including the tradeoff when there is one. */
  answer: string;
  /** Mono detail strip under the answer, the actual mechanism. */
  mechanism: string;
};

export const RESILIENCE: ResilienceQA[] = [
  {
    scenario: "Your phone runs out of battery.",
    answer:
      "Background snapshots are designed to be invisible. The Rust core finishes each one in roughly three milliseconds and instantly puts the thread back to sleep, fast enough to slip under iOS and Android background limits.",
    mechanism: "KPI · < 2% battery drain per 24 hours",
  },
  {
    scenario: "You're in a basement with no signal.",
    answer:
      "Snapshots keep firing on the same five-minute cadence and queue inside the encrypted SQLite vault. The instant connectivity returns, the mobile app drains the backlog and syncs in bulk. No gap in the timeline.",
    mechanism: "SQLCipher vault doubles as offline sync queue",
  },
  {
    scenario: "You lose your phone.",
    answer:
      "Buy a new one, reinstall, type your 12 words. The AES blobs download from the server, decrypt on-device with the key your seed phrase derives, and your full encrypted history is back. The server never saw any of it in plaintext, and yet you got everything back.",
    mechanism: "12-word seed → AES key via HKDF · zero server-side decryption",
  },
  {
    scenario: "You lose your 12-word seed phrase.",
    answer:
      "Historical data is permanently unrecoverable by design. A 'forgot password' backdoor would mean the key is subject to court subpoena, defeating the whole zero-knowledge guarantee. A Hard Identity Reset re-keys you for the future without touching the past.",
    mechanism: "Onboarding forces you to type the phrase back, to prove you saved it",
  },
  {
    scenario: "A hacker SIM-swaps your number.",
    answer:
      "They might get past Keycloak with the SMS OTP, but every snapshot has to be signed by the Ed25519 private key your phone derived on Day 1. They don't have your seed phrase, so they don't have that key. Every forged payload fails signature verification at the gateway.",
    mechanism: "Anti-SIM-swap signature gate on the ingestion API",
  },
  {
    scenario: "Apple tries to throttle your background process.",
    answer:
      "PRAMA doesn't rely on `BGProcessingTask`; iOS will silently kill it the moment your battery dips. Instead the engine wakes on system-level events the OS cannot starve: significant location changes, device unlocks, and Apple Watch HealthKit observers.",
    mechanism: "Event-driven hybrid trigger · no blue tracking pill",
  },
];
