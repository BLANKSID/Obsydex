"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/cn";

const WIFI = [
  { ssid: "xfinitywifi", bssid: "94:b3:4f:51:11:61", rssi: -52 },
  { ssid: "ATT-WiFi-9F2C", bssid: "3c:37:86:2a:b1:04", rssi: -58 },
  { ssid: "NETGEAR47-5G", bssid: "a0:40:a0:1d:7e:22", rssi: -64 },
  { ssid: "Spectrum_Mobile_4423", bssid: "94:b3:4f:50:f7:90", rssi: -71 },
  { ssid: "TP-LINK_E2C4", bssid: "94:b3:4f:50:da:82", rssi: -78 },
];

const BT = [
  { name: "AirPods Pro · Marcus", mac: "84:5c:93:1f:0c:11", rssi: -41 },
  { name: "Galaxy Buds3 Pro", mac: "9c:b6:d0:88:21:0a", rssi: -49 },
  { name: "Apple Watch Series 10", mac: "ac:de:48:00:11:22", rssi: -55 },
  { name: "Tesla Model Y", mac: "ec:9f:0d:42:11:a3", rssi: -67 },
  { name: "Bose QC Ultra", mac: "44:5e:cd:0e:7c:b2", rssi: -73 },
];

type Tab = "wifi" | "bluetooth";

export function NearbyNetworksPanel() {
  const [tab, setTab] = useState<Tab>("wifi");
  const items = tab === "wifi" ? WIFI : BT;

  return (
    <div
      className={cn(
        "relative w-full max-w-[420px] overflow-hidden rounded-3xl",
        "border border-border-strong bg-bg-elev/85 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)] backdrop-blur-md",
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-6 pt-6">
        <h3 className="display text-[22px]">Nearby Networks</h3>
        <span className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
          Live
        </span>
      </div>

      {/* Tabs */}
      <div className="mx-6 mt-5 flex rounded-full border border-border bg-bg p-1">
        <TabBtn active={tab === "wifi"} onClick={() => setTab("wifi")} count={91}>
          <IconWifi /> Wi-Fi
        </TabBtn>
        <TabBtn
          active={tab === "bluetooth"}
          onClick={() => setTab("bluetooth")}
          count={32}
        >
          <IconBluetooth /> Bluetooth
        </TabBtn>
      </div>

      {/* List */}
      <AnimatePresence mode="wait">
        <motion.ul
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22 }}
          className="mt-4 divide-y divide-border px-6"
        >
          {items.map((it) => {
            const id = "bssid" in it ? it.bssid : it.mac;
            const label = "ssid" in it ? it.ssid : it.name;
            return (
              <li key={id} className="flex items-center gap-4 py-4">
                <div className="text-signal opacity-90">
                  {tab === "wifi" ? (
                    <BarsForRssi rssi={it.rssi} />
                  ) : (
                    <DotForRssi rssi={it.rssi} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] text-fg">{label}</p>
                  <p className="mono mt-1 text-[11px] tracking-[0.04em] text-fg-dim">
                    {id} · {it.rssi} dBm
                  </p>
                </div>
              </li>
            );
          })}
        </motion.ul>
      </AnimatePresence>

      {/* Footer signal */}
      <div className="border-t border-border bg-surface/60 px-6 py-3">
        <p className="mono text-[10px] uppercase tracking-[0.22em] text-fg-dim">
          Hashed locally · never transmitted
        </p>
      </div>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  count,
  children,
}: {
  active: boolean;
  onClick: () => void;
  count: number;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-1 items-center justify-center gap-2 rounded-full px-3 py-2 text-[12px]",
        "transition-colors duration-200",
        active ? "bg-surface-2 text-fg" : "text-fg-muted hover:text-fg",
      )}
    >
      {children}
      <span
        className={cn(
          "mono ml-1 rounded-full px-1.5 py-0.5 text-[9.5px]",
          active ? "bg-bg text-fg-muted" : "text-fg-dim",
        )}
      >
        {count}
      </span>
    </button>
  );
}

/* ----- Tiny icons + signal indicators ----- */

function IconWifi() {
  return (
    <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
      <path
        d="M2 5C4.5 2.5 9.5 2.5 12 5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M4 7.5C5.5 6 8.5 6 10 7.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="7" cy="10.5" r="1" fill="currentColor" />
    </svg>
  );
}

function IconBluetooth() {
  return (
    <svg width="11" height="13" viewBox="0 0 12 14" fill="none">
      <path
        d="M3 3.5L9 10.5L6 13V1L9 3.5L3 10.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BarsForRssi({ rssi }: { rssi: number }) {
  // -50: 4 bars, -65: 3, -75: 2, lower: 1
  const bars = rssi > -60 ? 4 : rssi > -70 ? 3 : rssi > -80 ? 2 : 1;
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      {[1, 2, 3, 4].map((b) => (
        <rect
          key={b}
          x={1 + (b - 1) * 3.2}
          y={12 - b * 2.5}
          width="2"
          height={b * 2.5}
          rx="0.5"
          fill="currentColor"
          opacity={b <= bars ? 1 : 0.18}
        />
      ))}
    </svg>
  );
}

function DotForRssi({ rssi }: { rssi: number }) {
  const opacity = rssi > -50 ? 1 : rssi > -70 ? 0.7 : 0.4;
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <circle cx="7" cy="7" r="2" fill="currentColor" opacity={opacity} />
      <circle cx="7" cy="7" r="4.5" stroke="currentColor" opacity={opacity * 0.5} />
    </svg>
  );
}
