"use client";

import { motion } from "framer-motion";
import { Chip } from "@/components/ui/Chip";
import { NearbyNetworksPanel } from "./NearbyNetworksPanel";
import { TrustBar } from "./TrustBar";

export function Architecture() {
  return (
    <section id="architecture" className="relative py-32 md:py-44">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-20">
          {/* LEFT - headline + supporting copy */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-start gap-6"
          >
            <Chip>Architecture</Chip>
            <h2 className="display text-balance text-4xl md:text-6xl md:leading-[1.02]">
              Signals become context.
              <br />
              <em>Context becomes proof.</em>
            </h2>
            <p className="max-w-[520px] text-balance text-[15.5px] leading-[1.6] text-fg-muted">
              GPS lies. A single radio is forgeable. A ring of independent
              radios, glued together by a biometrically signed Merkle root, is
              physically expensive to fake, and trivially cheap to verify.
            </p>

            <ul className="mt-2 grid grid-cols-1 gap-3 text-[14px] sm:grid-cols-2">
              <Bullet>12 random Wi-Fi BSSIDs per snapshot</Bullet>
              <Bullet>4 Bluetooth proximity beacons</Bullet>
              <Bullet>ENF spectral hash from grid hum</Bullet>
              <Bullet>Roughtime-verified timestamp ±42 ms</Bullet>
            </ul>
          </motion.div>

          {/* RIGHT - Nearby Networks mock */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{
              duration: 0.7,
              ease: [0.22, 1, 0.36, 1],
              delay: 0.1,
            }}
            className="flex justify-center lg:justify-end"
          >
            <NearbyNetworksPanel />
          </motion.div>
        </div>

        {/* Trust bar - legal admissibility chips */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{
            duration: 0.7,
            ease: [0.22, 1, 0.36, 1],
            delay: 0.18,
          }}
          className="mt-20 md:mt-28"
        >
          <TrustBar />
        </motion.div>
      </div>
    </section>
  );
}

function Bullet({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-fg-muted">
      <span className="mt-2 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
      <span>{children}</span>
    </li>
  );
}
