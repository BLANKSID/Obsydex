"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/lib/cn";

const ROLES = [
  "Select your role",
  "Investigative journalist",
  "Attorney / counsel",
  "Public figure / executive",
  "Activist / dissident",
  "Security researcher",
  "Enterprise compliance",
  "Just curious",
];

const JURISDICTIONS = [
  "Select primary jurisdiction",
  "United States",
  "United Kingdom",
  "European Union",
  "Canada",
  "Australia",
  "Singapore",
  "Latin America",
  "Other / multiple",
];

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "success"; deduped?: boolean }
  | { kind: "error"; message: string };

export function EarlyAccess() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(ROLES[0]);
  const [jurisdiction, setJurisdiction] = useState(JURISDICTIONS[0]);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status.kind === "loading") return;

    setStatus({ kind: "loading" });

    try {
      const res = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          role: role === ROLES[0] ? "" : role,
          jurisdiction: jurisdiction === JURISDICTIONS[0] ? "" : jurisdiction,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; deduped?: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setStatus({ kind: "error", message: json.error ?? "Something went wrong." });
        return;
      }
      setStatus({ kind: "success", deduped: !!json.deduped });
    } catch {
      setStatus({ kind: "error", message: "Network error. Please try again." });
    }
  }

  return (
    <section id="early-access" className="relative py-32 md:py-44">
      <div className="mx-auto max-w-7xl px-6">
        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border border-border-strong",
            "bg-gradient-to-b from-surface to-bg-elev p-8 md:p-14",
          )}
        >
          {/* Decorative grid + glow */}
          <div className="grid-overlay pointer-events-none absolute inset-0" />
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_300px_at_50%_0%,rgba(212,184,138,0.10),transparent_70%)]" />

          <div className="relative grid grid-cols-1 gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            {/* Pitch column */}
            <div className="flex flex-col items-start gap-6">
              <Chip tone="gold" dot>
                Closed alpha · Q3 2026
              </Chip>
              <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
                You are here.
                <br />
                <em>Provably.</em>
              </h2>
              <p className="max-w-[520px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
                The first wave is invite-only and capped at 500 devices.
                Tell us who you are and where you operate. We route invites
                jurisdictionally based on legal-admissibility maturity.
              </p>

              <ButtonLink href="/blueprint" variant="secondary" size="md" className="mt-2">
                Read the blueprint
              </ButtonLink>
            </div>

            {/* Form column */}
            <motion.form
              onSubmit={onSubmit}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-4"
            >
              <Field label="Email">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className={inputClasses}
                  autoComplete="email"
                />
              </Field>

              <Field label="Role">
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={inputClasses}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r} disabled={r === ROLES[0]}>
                      {r}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label="Primary jurisdiction">
                <select
                  value={jurisdiction}
                  onChange={(e) => setJurisdiction(e.target.value)}
                  className={inputClasses}
                >
                  {JURISDICTIONS.map((j) => (
                    <option key={j} value={j} disabled={j === JURISDICTIONS[0]}>
                      {j}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="mono text-[10.5px] uppercase tracking-[0.18em] text-fg-dim">
                  Zero-knowledge by default · we store only your email
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={status.kind === "loading"}
                  icon={status.kind === "loading" ? <Spinner /> : <ArrowRight />}
                >
                  {status.kind === "loading" ? "Submitting" : "Request access"}
                </Button>
              </div>

              {/* Status messages */}
              {status.kind === "success" && (
                <p className="mt-2 text-[13px] text-signal">
                  {status.deduped
                    ? "You're already on the list. We'll be in touch."
                    : "Received. Your invite will arrive when your jurisdiction opens."}
                </p>
              )}
              {status.kind === "error" && (
                <p className="mt-2 text-[13px] text-warn">{status.message}</p>
              )}
            </motion.form>
          </div>
        </div>
      </div>
    </section>
  );
}

const inputClasses =
  "w-full rounded-xl border border-border bg-bg/70 px-4 py-3.5 text-[14px] text-fg " +
  "placeholder:text-fg-dim outline-none transition-colors " +
  "focus:border-accent/50 focus:bg-bg appearance-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
        {label}
      </span>
      {children}
    </label>
  );
}

function ArrowRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M3 7H11M11 7L7.5 3.5M11 7L7.5 10.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Spinner() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden
      className="animate-spin"
    >
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path
        d="M12 7C12 4.23858 9.76142 2 7 2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
