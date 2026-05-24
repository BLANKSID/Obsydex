"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Html, RoundedBox } from "@react-three/drei";
import type { MotionValue } from "framer-motion";
import { SnapshotUI } from "./SnapshotUI";

/**
 * Procedural smartphone built from primitives. Front face is layered:
 *   1. Body face (behind the screen plane) - opacity faded in during phase B
 *      so the world appears to fade to black rather than "a phone growing".
 *   2. Solid black "off" screen plane - opacity faded in lock-step with body.
 *   3. Interactive HTML snapshot UI (drei <Html transform>) - embedded as
 *      real DOM so it tilts/scales with the phone yet stays crisp and
 *      interactive (clock ticks, bottom nav clickable, cards hover).
 *   4. Subtle glass reflection.
 *   5. A diagonal shine streak that sweeps across during the "we're inside
 *      the phone" phase.
 *   6. Dynamic Island sits on top of the HTML, like a real iPhone bezel.
 */

const PHONE_W = 2.0;
const PHONE_H = 4.1;
const PHONE_D = 0.24;
const PHONE_RADIUS = 0.18;
const BEZEL = 0.06;
const SCREEN_W = PHONE_W - BEZEL * 2;
const SCREEN_H = PHONE_H - BEZEL * 2;
// Effective corner radius of the screen as seen through the phone body's
// front face. The body has a corner radius of PHONE_RADIUS; subtract the
// bezel and you get the radius of the curve where the body meets the
// screen. The screen plane geometry below uses this so its corners trace
// the same arc as the body - no more rectangular black plane sticking out
// past the rounded body corners during the dark / shine phases.
const SCREEN_RADIUS = PHONE_RADIUS - BEZEL;

// SnapshotUI is authored at 390 × 825 CSS px. We render it inside a CSS
// `zoom: 2` wrapper, so the actual layout becomes 780 × 1650 CSS px and the
// browser rasterizes every text node at 2× its declared font size - that's
// what gives us truly crisp text inside the CSS3D layer at any zoom.
//
// Crucially we use `zoom` (which changes layout) rather than
// `transform: scale(2)` (which only scales the painted layer). A scaled
// layer creates its own compositing context that escapes the parent's
// `overflow: hidden` during 3D rotations - the symptom is the snapshot UI
// "bleeding" outside the phone bounds as the hero exits.
const UI_NATIVE_W = 390;
const UI_NATIVE_H = 825;
const SUPERSAMPLE = 2;
const UI_CSS_W = UI_NATIVE_W * SUPERSAMPLE;
const UI_CSS_H = UI_NATIVE_H * SUPERSAMPLE;
// drei's <Html transform> applies `1 / ((distanceFactor || 10) / 400)` to
// the inner CSS matrix (see drei source). Default distanceFactor=10 yields a
// hidden 1/40× shrink. Passing distanceFactor=400 cancels this, so our
// `scale` prop maps CSS pixels to world units 1:1 - i.e. scale * css_px =
// world units.
const UI_DISTANCE_FACTOR = 400;
const UI_SCALE = SCREEN_W / UI_CSS_W;
// Border radius (CSS px) of the HTML wrapper, derived from SCREEN_RADIUS
// so the HTML's rounded corners trace exactly the same arc as the screen
// plane geometry and the phone body's flat-front edge.
const UI_BORDER_RADIUS = (SCREEN_RADIUS / SCREEN_W) * UI_CSS_W; // ≈ 49.8

// ---- Dynamic Island spec ----
// The notch is rendered TWICE: once in 3D (this file, visible during the
// phone reveal before the UI loads) and once in HTML (inside SnapshotUI,
// visible once the app UI fades in). Both *must* land in exactly the same
// position and have the same shape, or the user sees the notch "shift"
// when the UI loads. To guarantee parity we keep a single source of truth
// here, expressed in SnapshotUI's native (390-base) CSS pixels, and
// convert to world units for the 3D mesh.
const CSS_TO_WORLD = SCREEN_W / UI_NATIVE_W; // 1.88 / 390 ≈ 0.00482
export const ISLAND_CSS_WIDTH = 118; // 390-base CSS px
export const ISLAND_CSS_HEIGHT = 32; // 390-base CSS px
export const ISLAND_CSS_TOP = 12; // distance from wrapper top
const ISLAND_WORLD_W = ISLAND_CSS_WIDTH * CSS_TO_WORLD;
const ISLAND_WORLD_H = ISLAND_CSS_HEIGHT * CSS_TO_WORLD;
const ISLAND_WORLD_Y =
  SCREEN_H / 2 - (ISLAND_CSS_TOP + ISLAND_CSS_HEIGHT / 2) * CSS_TO_WORLD;

const SHINE_W = SCREEN_W * 0.42;
const SHINE_TRAVEL = SCREEN_W * 1.4;

type PhoneModelProps = {
  progress: MotionValue<number>;
  /**
   * 0 at the start of the hero's freeze window, 1 at the end. We use this
   * to fade the on-screen UI ahead of the canvas-level fade so the screen
   * "powers down" first and the phone body dissolves behind it.
   */
  exitProgress: MotionValue<number>;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

export function PhoneModel({ progress, exitProgress }: PhoneModelProps) {
  // Rounded-rectangle screen geometry. Used by both the black "off" screen
  // base AND the glass reflection plane so neither one's sharp rectangular
  // edges are visible past the phone body's rounded corners during the
  // fade-to-black / shine phases (before the HTML UI fades in to cover the
  // screen). Built from a THREE.Shape with quadratic-curve corners so the
  // arc matches the SCREEN_RADIUS exactly.
  const screenGeometry = useMemo(() => {
    const w = SCREEN_W;
    const h = SCREEN_H;
    const r = SCREEN_RADIUS;
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;

    shape.moveTo(x, y + r);
    shape.lineTo(x, y + h - r);
    shape.quadraticCurveTo(x, y + h, x + r, y + h);
    shape.lineTo(x + w - r, y + h);
    shape.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
    shape.lineTo(x + w, y + r);
    shape.quadraticCurveTo(x + w, y, x + w - r, y);
    shape.lineTo(x + r, y);
    shape.quadraticCurveTo(x, y, x, y + r);

    return new THREE.ShapeGeometry(shape, 24);
  }, []);

  // Pill-shaped Dynamic Island geometry - rounded rectangle with the corner
  // radius equal to half the height (so the short ends are full
  // semicircles). Matches the HTML island's `borderRadius: 999` exactly.
  const islandGeometry = useMemo(() => {
    const w = ISLAND_WORLD_W;
    const h = ISLAND_WORLD_H;
    const r = h / 2;
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;

    shape.moveTo(x, y + r);
    shape.lineTo(x, y + h - r);
    shape.quadraticCurveTo(x, y + h, x + r, y + h);
    shape.lineTo(x + w - r, y + h);
    shape.quadraticCurveTo(x + w, y + h, x + w, y + h - r);
    shape.lineTo(x + w, y + r);
    shape.quadraticCurveTo(x + w, y, x + w - r, y);
    shape.lineTo(x + r, y);
    shape.quadraticCurveTo(x, y, x, y + r);

    return new THREE.ShapeGeometry(shape, 16);
  }, []);

  const shineTex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 64;
    const ctx = c.getContext("2d");
    if (!ctx) return null;
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0.0, "rgba(255,255,255,0)");
    g.addColorStop(0.35, "rgba(255,236,196,0)");
    g.addColorStop(0.48, "rgba(255,242,210,0.55)");
    g.addColorStop(0.5, "rgba(255,255,255,1)");
    g.addColorStop(0.52, "rgba(255,242,210,0.55)");
    g.addColorStop(0.65, "rgba(255,236,196,0)");
    g.addColorStop(1.0, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 64);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, []);

  const bodyMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const blackMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const glassMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const shineMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const shineMeshRef = useRef<THREE.Mesh>(null);
  const islandMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const uiWrapperRef = useRef<HTMLDivElement>(null);

  useFrame(() => {
    const p = progress.get();
    // exitProgress is 0 throughout the storyboard and ramps 0 → 1 over
    // the freeze / cross-fade window. We only use it to drop pointer
    // events on the snapshot UI the instant the hero starts fading out
    // - the actual visual fade is handled uniformly by the hero
    // wrapper opacity (see Hero.tsx), so the body + screen go together.
    const exitP = exitProgress.get();

    // ---- Fade-to-black: body + screen base + subtle glass cross-fade from
    //      transparent to opaque during phase B (0.05 → 0.20). Since the
    //      phone is at fill scale the whole time, the user perceives this
    //      as the world fading to black, not as a phone appearing.
    const fadeIn = smooth(clamp01((p - 0.05) / 0.15));
    if (bodyMatRef.current) bodyMatRef.current.opacity = fadeIn;
    if (blackMatRef.current) blackMatRef.current.opacity = fadeIn;
    if (glassMatRef.current) glassMatRef.current.opacity = fadeIn * 0.045;

    // ---- Glass shine sweep. Window: 0.22 → 0.45 - ends exactly when the
    //      zoom-out begins so there is no dead air between them.
    if (shineMeshRef.current && shineMatRef.current) {
      const window = clamp01((p - 0.22) / 0.23);
      const x = -SHINE_TRAVEL / 2 + SHINE_TRAVEL * smooth(window);
      shineMeshRef.current.position.x = x;
      const env = Math.sin(window * Math.PI);
      shineMatRef.current.opacity = env * 0.95;
    }

    // ---- Dynamic Island: appears as the phone reveals itself, during the
    //      latter half of phase D (0.52 → 0.62).
    if (islandMatRef.current) {
      const t = clamp01((p - 0.52) / 0.10);
      islandMatRef.current.opacity = smooth(t);
    }

    // ---- Interactive HTML UI: fades IN once the phone has fully settled
    //      (window 0.66 → 0.78). The fade-OUT is handled entirely by the
    //      hero wrapper opacity in Hero.tsx - the wrapper sits *above*
    //      the Canvas, so the WebGL phone body and the CSS3D snapshot UI
    //      fade together as a single layer. We deliberately do NOT add
    //      an extra UI-only fade-out here: an earlier version did, and
    //      it made the screen go blank a beat before the phone body
    //      disappeared, leaving an "empty black phone" lingering on
    //      screen that the user read as odd. With the wrapper-only fade
    //      both elements vanish in lockstep, which reads as the phone
    //      dissolving as one object.
    if (uiWrapperRef.current) {
      const inT = clamp01((p - 0.66) / 0.12);
      uiWrapperRef.current.style.opacity = String(smooth(inT));
      uiWrapperRef.current.style.pointerEvents =
        inT > 0.9 && exitP < 0.05 ? "auto" : "none";
    }
  });

  return (
    <group>
      {/* ----- Body (opacity faded in during phase B) ----- */}
      <RoundedBox
        args={[PHONE_W, PHONE_H, PHONE_D]}
        radius={0.18}
        smoothness={6}
        bevelSegments={6}
        creaseAngle={0.4}
      >
        <meshPhysicalMaterial
          ref={bodyMatRef}
          color="#1c1a16"
          metalness={0.92}
          roughness={0.32}
          clearcoat={0.4}
          clearcoatRoughness={0.4}
          envMapIntensity={0.7}
          transparent
          opacity={0}
        />
      </RoundedBox>

      {/* ----- Screen "off" base (opacity faded in during phase B) -----
          Uses the rounded screen geometry so the black plane's edge follows
          the same curve as the body's flat-front corner radius. */}
      <mesh
        position={[0, 0, PHONE_D / 2 + 0.001]}
        geometry={screenGeometry}
      >
        <meshBasicMaterial
          ref={blackMatRef}
          color="#020202"
          toneMapped={false}
          transparent
          opacity={0}
        />
      </mesh>

      {/* ----- Interactive HTML snapshot UI -----
          Rendered as actual DOM via drei <Html transform>. It tilts/scales
          with the phone group, stays crisp, and supports hover + clicks.
          We render it large (390 × 825 CSS px) then map down to the screen
          area, so the user sees a downscaled, crisp version. */}
      <Html
        transform
        position={[0, 0, PHONE_D / 2 + 0.0025]}
        scale={UI_SCALE}
        distanceFactor={UI_DISTANCE_FACTOR}
        rotation={[0, 0, 0]}
        zIndexRange={[10, 0]}
        // Receive pointer events at the drei wrapper level; the inner div
        // toggles its own pointer-events via the useFrame loop above so
        // clicks only register when the phone is fully settled.
        pointerEvents="auto"
        // Don't occlude based on other meshes - we always want the UI in
        // front of the screen base plane.
        occlude={false}
      >
        <div
          ref={uiWrapperRef}
          style={{
            width: UI_CSS_W,
            height: UI_CSS_H,
            opacity: 0,
            pointerEvents: "none",
            transformOrigin: "center center",
            borderRadius: UI_BORDER_RADIUS,
            // Belt-and-suspenders clipping. `overflow: hidden` alone is
            // unreliable when a 3D-transformed ancestor wraps a child with
            // its own compositing layer - Chrome's CSS3D pipeline can paint
            // outside the rounded-rect mask during rapid rotation. The
            // explicit `clipPath: inset(... round ...)` is honoured by the
            // compositor as a hard mask, and `contain: paint` promises the
            // browser nothing escapes this box at all.
            overflow: "hidden",
            clipPath: `inset(0 round ${UI_BORDER_RADIUS}px)`,
            contain: "paint",
            isolation: "isolate",
            // Promote to its own GPU layer for crisp compositing.
            transform: "translateZ(0)",
            backfaceVisibility: "hidden",
            WebkitFontSmoothing: "antialiased",
            MozOsxFontSmoothing: "grayscale",
            textRendering: "geometricPrecision",
            // Glass-edge integration with the phone bezel: a hairline inner
            // highlight (like a polished glass rim) plus a soft inset
            // shadow at the very edge. Subtle enough to not interfere with
            // legibility, strong enough to break the "flat sticker" feel.
            boxShadow:
              "inset 0 0 0 1px rgba(255,255,255,0.05), inset 0 0 24px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.04)",
          }}
        >
          {/* `zoom: 2` re-flows SnapshotUI's 390×825 layout into a real
              780×1650 box, so every font-size is rasterized at 2× and the
              content is bound by `overflow: hidden` like normal flow
              children - no transform-layer bleed during 3D rotation. */}
          <div style={{ zoom: 2 }}>
            <SnapshotUI />
          </div>
        </div>
      </Html>

      {/* ----- Glass reflection (faded in with the body) -----
          Same rounded geometry as the screen base - keeps the specular
          highlight contained inside the screen area instead of bleeding
          onto the bezel curve at the corners. */}
      <mesh
        position={[0, 0, PHONE_D / 2 + 0.003]}
        geometry={screenGeometry}
      >
        <meshPhysicalMaterial
          ref={glassMatRef}
          color="#ffffff"
          transparent
          opacity={0}
          roughness={0.05}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.4}
        />
      </mesh>

      {/* ----- Shine streak (scroll-driven sweep) ----- */}
      {shineTex && (
        <mesh
          ref={shineMeshRef}
          position={[-SHINE_TRAVEL / 2, 0, PHONE_D / 2 + 0.0055]}
          rotation={[0, 0, 0.28]}
        >
          <planeGeometry args={[SHINE_W, SCREEN_H * 1.25]} />
          <meshBasicMaterial
            ref={shineMatRef}
            map={shineTex}
            transparent
            opacity={0}
            toneMapped={false}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* ----- Dynamic Island -----
          Pill-shaped, positioned & sized from the same ISLAND_CSS_* constants
          that SnapshotUI uses for its HTML notch. The two notches now line
          up to the pixel, so the user sees a single continuous notch across
          the "phone reveal → UI fade-in" transition instead of one shape
          morphing into another. */}
      <mesh
        position={[0, ISLAND_WORLD_Y, PHONE_D / 2 + 0.005]}
        geometry={islandGeometry}
      >
        <meshBasicMaterial
          ref={islandMatRef}
          color="#000000"
          toneMapped={false}
          transparent
          opacity={0}
        />
      </mesh>

      {/* ----- Side buttons ----- */}
      <mesh position={[PHONE_W / 2 + 0.005, 0.7, 0]}>
        <boxGeometry args={[0.02, 0.46, 0.08]} />
        <meshStandardMaterial color="#2a2620" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[-PHONE_W / 2 - 0.005, 0.9, 0]}>
        <boxGeometry args={[0.02, 0.36, 0.08]} />
        <meshStandardMaterial color="#2a2620" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[-PHONE_W / 2 - 0.005, 0.4, 0]}>
        <boxGeometry args={[0.02, 0.36, 0.08]} />
        <meshStandardMaterial color="#2a2620" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[-PHONE_W / 2 - 0.005, 1.35, 0]}>
        <boxGeometry args={[0.02, 0.18, 0.08]} />
        <meshStandardMaterial color="#2a2620" metalness={1} roughness={0.25} />
      </mesh>
    </group>
  );
}
