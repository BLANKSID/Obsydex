"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ISLAND_CSS_HEIGHT,
  ISLAND_CSS_TOP,
  ISLAND_CSS_WIDTH,
} from "./PhoneModel";

/**
 * Live, interactive recreation of the PRAMA "Snapshot" screen. This renders
 * as actual HTML inside the phone (via drei's <Html transform>), so:
 *
 *   - Text stays crisp at every zoom level
 *   - The clock ticks in real time
 *   - The bottom nav is genuinely clickable (with hover + active states)
 *   - Cards have hover lift
 *
 * pointer-events is auto so events register, but we never preventDefault on
 * wheel, so Lenis still smooth-scrolls the page when the user scrolls while
 * hovered over the phone.
 */

const palette = {
  bg: "#0a0907",
  surface: "#15120d",
  surface2: "#1c1813",
  border: "#26221c",
  borderStrong: "#332e26",
  text: "#f1ece2",
  textMuted: "#8c857b",
  textDim: "#5a5650",
  accent: "#d4b88a",
  accentDim: "#8a7857",
  signal: "#86c08a",
};

type Tab = "home" | "timeline" | "prove" | "settings";

const TABS: Tab[] = ["home", "timeline", "prove", "settings"];

export function SnapshotUI() {
  const [active, setActive] = useState<Tab>("timeline");
  const [clock, setClock] = useState<string>("21:32:28");
  const mountedAt = useRef<number>(Date.now());
  const [agoLabel, setAgoLabel] = useState<string>("1 min ago");

  useEffect(() => {
    const tickClock = () => {
      const d = new Date();
      const hh = String(d.getHours()).padStart(2, "0");
      const mm = String(d.getMinutes()).padStart(2, "0");
      const ss = String(d.getSeconds()).padStart(2, "0");
      setClock(`${hh}:${mm}:${ss}`);
    };
    const tickAgo = () => {
      const secs = Math.floor((Date.now() - mountedAt.current) / 1000) + 60;
      if (secs < 60) setAgoLabel(`${secs} sec ago`);
      else {
        const mins = Math.floor(secs / 60);
        setAgoLabel(mins === 1 ? "1 min ago" : `${mins} min ago`);
      }
    };
    tickClock();
    tickAgo();
    const id1 = setInterval(tickClock, 1000);
    const id2 = setInterval(tickAgo, 5000);
    return () => {
      clearInterval(id1);
      clearInterval(id2);
    };
  }, []);

  return (
    <div
      style={{
        width: 390,
        height: 825,
        background: palette.bg,
        color: palette.text,
        fontFamily:
          "var(--font-inter), Inter, system-ui, -apple-system, sans-serif",
        // Border radius is applied by the outer drei <Html> wrapper (tuned
        // to match the phone body curve). Keep this rect square so any
        // mismatch can't double-clip and leave wedges at the corners.
        borderRadius: 0,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        userSelect: "none",
        // Very faint inner vignette - heavy darkening here used to swallow
        // the bottom-nav labels and corner icons.
        boxShadow: "inset 0 0 28px rgba(0,0,0,0.35)",
      }}
    >
      {/* Dynamic Island - dimensions/position come from PhoneModel so the
          HTML notch lines up exactly with the 3D notch underneath. */}
      <div
        style={{
          position: "absolute",
          top: ISLAND_CSS_TOP,
          left: "50%",
          transform: "translateX(-50%)",
          width: ISLAND_CSS_WIDTH,
          height: ISLAND_CSS_HEIGHT,
          background: "#000",
          borderRadius: 999,
          zIndex: 20,
        }}
      />

      {/* Header - extra horizontal padding so the back/more icons clear the
          rounded screen corners (≈38 CSS px curve). */}
      <header
        style={{
          padding: "62px 26px 8px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexShrink: 0,
        }}
      >
        <IconButton label="Back">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              d="M11.5 4 L6 9 L11.5 14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </IconButton>
        <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: -0.1 }}>
          Snapshot
        </div>
        <IconButton label="More">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="3.5" cy="9" r="1.4" fill="currentColor" />
            <circle cx="9" cy="9" r="1.4" fill="currentColor" />
            <circle cx="14.5" cy="9" r="1.4" fill="currentColor" />
          </svg>
        </IconButton>
      </header>

      {/* Main content */}
      <div
        style={{
          padding: "0 22px 14px",
          overflow: "hidden",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 10,
        }}
      >
        {/* Date + clock + chips */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 12,
            alignItems: "end",
          }}
        >
          <div>
            <div
              style={{
                fontFamily:
                  "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                fontSize: 10,
                letterSpacing: "0.18em",
                color: palette.textDim,
                textTransform: "uppercase",
              }}
            >
              April 23, 2026
            </div>
            <div
              style={{
                fontFamily:
                  "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                fontSize: 38,
                fontWeight: 500,
                letterSpacing: "0.02em",
                lineHeight: 1.05,
                marginTop: 6,
                // Tabular figures so the clock doesn't shimmy as digits change
                fontVariantNumeric: "tabular-nums",
              }}
            >
              {clock}
            </div>
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              paddingBottom: 4,
            }}
          >
            <Chip color={palette.signal} pulse>
              ANCHORED
            </Chip>
            <Chip color={palette.accent} check>
              ROUGHTIME
            </Chip>
          </div>
        </div>

        {/* WHEN card */}
        <InteractiveCard>
          <Label>WHEN</Label>
          <div
            style={{
              marginTop: 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 500 }}>{agoLabel}</div>
            <Chevron />
          </div>
          <SubText style={{ marginTop: 3 }}>
            Roughtime verified · ±42 ms
          </SubText>
        </InteractiveCard>

        {/* Map + coords card */}
        <InteractiveCard padding={0}>
          <MapView />
          <div style={{ padding: 14 }}>
            <div style={{ fontSize: 18, fontWeight: 500, letterSpacing: -0.1 }}>
              38.9954°N -76.9327°E
            </div>
            <div
              style={{
                fontFamily:
                  "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
                fontSize: 11,
                color: palette.textMuted,
                marginTop: 4,
                letterSpacing: "0.02em",
              }}
            >
              38.9954°N · -76.9327°E
            </div>
            <SubText style={{ marginTop: 6 }}>Accuracy ±0.4 m</SubText>
          </div>
        </InteractiveCard>

        {/* Stats grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 8,
          }}
        >
          <StatCard
            label="SPATIAL"
            value="91"
            valueSuffix="networks"
            sub="32 BLE nearby"
          />
          <StatCard label="TELECOM" value="5G_NR" sub="-120 dBm" />
          <StatCard
            label="MOTION"
            value="Stationary"
            sub="43611 steps · 0° hdg"
          />
          <StatCard label="INTEGRITY" value="Anchored" sub="01:32 UTC" />
        </div>
      </div>

      {/* Bottom nav - generous horizontal padding so HOME/SETTINGS labels
          sit safely inside the rounded bottom corners, and extra bottom
          padding so the labels don't crowd the corner curve. */}
      <nav
        style={{
          display: "flex",
          justifyContent: "space-around",
          alignItems: "center",
          padding: "10px 22px 28px",
          borderTop: `1px solid ${palette.border}`,
          background: palette.bg,
          flexShrink: 0,
        }}
      >
        {TABS.map((id) => (
          <NavButton
            key={id}
            id={id}
            active={active === id}
            // Only the Timeline tab is a real page in this teaser - the
            // others are present for visual completeness but inert.
            disabled={id !== "timeline"}
            onSelect={() => setActive(id)}
          />
        ))}
      </nav>

      {/* Subtle inner glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "radial-gradient(120% 60% at 50% -20%, rgba(212,184,138,0.06), transparent 60%)",
        }}
      />
    </div>
  );
}

/* ----------------------- helper sub-components ----------------------- */

function Label({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontFamily:
          "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
        fontSize: 9,
        letterSpacing: "0.2em",
        textTransform: "uppercase",
        color: palette.textMuted,
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  );
}

function SubText({
  children,
  style,
}: {
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <div
      style={{
        fontSize: 11.5,
        color: palette.textMuted,
        lineHeight: 1.4,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function Chip({
  color,
  pulse = false,
  check = false,
  children,
}: {
  color: string;
  pulse?: boolean;
  check?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: "4px 10px",
        background: "rgba(255,255,255,0.04)",
        border: `1px solid ${palette.border}`,
        borderRadius: 999,
        fontFamily:
          "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
        fontSize: 9.5,
        letterSpacing: "0.16em",
        color,
        fontWeight: 500,
      }}
    >
      <span
        style={{
          position: "relative",
          display: "inline-block",
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 8px ${color}66`,
        }}
      >
        {pulse && (
          <span
            style={{
              position: "absolute",
              inset: -3,
              borderRadius: "50%",
              background: color,
              opacity: 0.3,
              animation: "prama-dot-pulse 2.2s ease-in-out infinite",
            }}
          />
        )}
      </span>
      {children}
      {check && (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path
            d="M2 5 L4 7 L8 3"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
      <style>{`@keyframes prama-dot-pulse { 0%,100% { transform: scale(1); opacity: 0.3; } 50% { transform: scale(1.7); opacity: 0; } }`}</style>
    </div>
  );
}

function InteractiveCard({
  children,
  padding = 14,
}: {
  children: ReactNode;
  padding?: number;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: palette.surface,
        border: `1px solid ${hovered ? palette.borderStrong : palette.border}`,
        borderRadius: 14,
        padding,
        transition:
          "border-color 200ms ease, transform 200ms ease, box-shadow 200ms ease",
        transform: hovered ? "translateY(-1px)" : "translateY(0)",
        boxShadow: hovered
          ? "0 6px 20px rgba(0,0,0,0.35)"
          : "0 0 0 rgba(0,0,0,0)",
        cursor: "default",
      }}
    >
      {children}
    </div>
  );
}

function StatCard({
  label,
  value,
  valueSuffix,
  sub,
}: {
  label: string;
  value: string;
  valueSuffix?: string;
  sub: string;
}) {
  return (
    <InteractiveCard padding={12}>
      <Label>{label}</Label>
      <div
        style={{
          marginTop: 6,
          fontSize: 18,
          fontWeight: 500,
          letterSpacing: -0.1,
          display: "flex",
          alignItems: "baseline",
          gap: 4,
          lineHeight: 1.1,
        }}
      >
        {value}
        {valueSuffix && (
          <span style={{ fontSize: 11.5, color: palette.textMuted, fontWeight: 400 }}>
            {valueSuffix}
          </span>
        )}
      </div>
      <SubText style={{ marginTop: 3 }}>{sub}</SubText>
    </InteractiveCard>
  );
}

function Chevron() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M6 4 L10 8 L6 12"
        stroke={palette.textDim}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconButton({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        all: "unset",
        width: 32,
        height: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        color: hovered ? palette.text : palette.textMuted,
        transition: "color 160ms ease, background 160ms ease",
        background: hovered ? "rgba(255,255,255,0.05)" : "transparent",
        borderRadius: 999,
      }}
    >
      {children}
    </button>
  );
}

function NavButton({
  id,
  active,
  disabled,
  onSelect,
}: {
  id: Tab;
  active: boolean;
  disabled?: boolean;
  onSelect: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  // Disabled tabs never light up, never hover-lift, and don't fire the
  // click handler. The cursor stays default to signal "not actionable".
  const color = active
    ? palette.accent
    : disabled
      ? palette.textDim
      : hovered
        ? palette.text
        : palette.textDim;
  return (
    <button
      type="button"
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onSelect}
      onMouseEnter={disabled ? undefined : () => setHovered(true)}
      onMouseLeave={disabled ? undefined : () => setHovered(false)}
      style={{
        all: "unset",
        cursor: disabled ? "default" : "pointer",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 5,
        padding: "4px 8px",
        color,
        opacity: disabled ? 0.55 : 1,
        transition: "color 180ms ease, opacity 180ms ease",
      }}
    >
      <NavIcon id={id} color={color} />
      <span
        style={{
          fontFamily:
            "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
          fontSize: 9,
          letterSpacing: "0.2em",
          fontWeight: 500,
        }}
      >
        {id.toUpperCase()}
      </span>
    </button>
  );
}

function NavIcon({ id, color }: { id: Tab; color: string }) {
  const stroke = 1.5;
  const size = 20;
  switch (id) {
    case "home":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <path
            d="M3 9 L10 3 L17 9 V17 H3 Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
        </svg>
      );
    case "timeline":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="7" stroke={color} strokeWidth={stroke} />
          <path
            d="M10 5.5 V10 L13 12.5"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </svg>
      );
    case "prove":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <path
            d="M10 2.5 L16.5 5 V11 C16.5 14.5 13 17 10 17.8 C7 17 3.5 14.5 3.5 11 V5 Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          <path
            d="M7.5 10 L9.5 12 L13 8"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "settings":
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="2.5" stroke={color} strokeWidth={stroke} />
          <path
            d="M10 2.5 V4.5 M10 15.5 V17.5 M2.5 10 H4.5 M15.5 10 H17.5 M4.7 4.7 L6.1 6.1 M13.9 13.9 L15.3 15.3 M4.7 15.3 L6.1 13.9 M13.9 6.1 L15.3 4.7"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

function MapView() {
  return (
    <div
      style={{
        position: "relative",
        height: 140,
        background: "#15140f",
        overflow: "hidden",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 354 140"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        style={{ display: "block" }}
      >
        <defs>
          <pattern
            id="prama-grid"
            width="20"
            height="20"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 20 0 L 0 0 0 20"
              fill="none"
              stroke="rgba(241,236,226,0.03)"
              strokeWidth="0.5"
            />
          </pattern>
        </defs>
        <rect width="354" height="140" fill="url(#prama-grid)" />
        {/* Roads */}
        <rect x="0" y="58" width="354" height="16" fill="rgba(241,236,226,0.06)" />
        <rect x="180" y="0" width="12" height="140" fill="rgba(241,236,226,0.06)" />
        <rect x="0" y="104" width="354" height="6" fill="rgba(241,236,226,0.035)" />
        <rect x="58" y="0" width="6" height="140" fill="rgba(241,236,226,0.035)" />
        <rect x="296" y="0" width="5" height="140" fill="rgba(241,236,226,0.035)" />
        {/* Dashed minor street */}
        <line
          x1="0"
          y1="28"
          x2="354"
          y2="28"
          stroke="rgba(241,236,226,0.04)"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />
        {/* Building blocks */}
        <rect x="18" y="12" width="32" height="38" fill="rgba(241,236,226,0.03)" />
        <rect x="74" y="12" width="92" height="38" fill="rgba(241,236,226,0.03)" />
        <rect x="200" y="12" width="80" height="38" fill="rgba(241,236,226,0.03)" />
        <rect x="200" y="82" width="80" height="22" fill="rgba(241,236,226,0.03)" />
        <rect x="18" y="82" width="32" height="22" fill="rgba(241,236,226,0.03)" />
        <rect x="74" y="82" width="92" height="22" fill="rgba(241,236,226,0.03)" />
        <rect x="310" y="82" width="34" height="50" fill="rgba(241,236,226,0.03)" />
      </svg>
      {/* Map pin */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -100%)",
          filter: "drop-shadow(0 3px 5px rgba(0,0,0,0.55))",
        }}
      >
        <svg width="22" height="28" viewBox="0 0 22 28" fill="none">
          <path
            d="M11 0C5 0 0 4.5 0 10c0 7.5 11 18 11 18s11-10.5 11-18C22 4.5 17 0 11 0z"
            fill="white"
          />
          <circle cx="11" cy="10" r="3.5" fill="#15140f" />
        </svg>
      </div>
      {/* Coords overlay */}
      <div
        style={{
          position: "absolute",
          bottom: 8,
          left: 8,
          fontFamily:
            "var(--font-jetbrains-mono), 'JetBrains Mono', monospace",
          fontSize: 9,
          background: "rgba(0,0,0,0.55)",
          padding: "3px 7px",
          borderRadius: 4,
          color: "white",
          letterSpacing: "0.04em",
        }}
      >
        38.9954°N -76.9327°E
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 4,
          right: 8,
          fontSize: 8,
          color: "rgba(255,255,255,0.45)",
        }}
      >
        © OpenStreetMap · CARTO
      </div>
    </div>
  );
}
