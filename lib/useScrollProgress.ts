"use client";

import { useEffect, useState, type RefObject } from "react";
import { useMotionValue, type MotionValue } from "framer-motion";

/**
 * Returns a MotionValue<number> tracking the progress (0 → 1) of the user
 * scrolling through the target element. 0 = element's top hits viewport top,
 * 1 = element's bottom has scrolled past viewport top by one viewport height.
 *
 * Use a MotionValue so consumers (including R3F's useFrame) can read it
 * without re-rendering the React tree.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>): MotionValue<number> {
  const progress = useMotionValue(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    setReady(true);
  }, [ref]);

  useEffect(() => {
    if (!ready) return;
    const el = ref.current;
    if (!el) return;

    let rafId = 0;

    const compute = () => {
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      if (total <= 0) {
        progress.set(0);
        return;
      }
      // -rect.top = how far we've scrolled past the element's top
      const scrolled = -rect.top;
      const p = Math.min(1, Math.max(0, scrolled / total));
      progress.set(p);
    };

    const onScrollOrResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(compute);
    };

    compute();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [ready, ref, progress]);

  return progress;
}
