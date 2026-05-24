"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Mounts a Lenis instance that hooks into rAF for buttery scroll across the page.
 * Disables itself on touch devices (where native scroll is preferred) and respects
 * `prefers-reduced-motion`.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = matchMedia("(pointer: coarse)").matches;
    if (reduceMotion || isTouch) return;

    const lenis = new Lenis({
      duration: 1.05,
      // eased decay - feels close to Cleo's pacing
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1.0,
      touchMultiplier: 1.2,
      smoothWheel: true,
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}
