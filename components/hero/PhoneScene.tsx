"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import { useRef, Suspense } from "react";
import * as THREE from "three";
import type { MotionValue } from "framer-motion";
import { PhoneModel } from "./PhoneModel";

type PhoneSceneProps = {
  /**
   * Already remapped into "story space" by Hero.tsx - i.e. it's [0..1] over
   * the storyboard portion of the runway and saturates at 1 for the
   * post-hero cross-fade freeze. That lets us keep the storyboard windows
   * below in plain 0→1 terms.
   */
  progress: MotionValue<number>;
  /**
   * 0 at the start of the freeze / cross-fade window, 1 at the end. Used
   * inside PhoneModel to stagger the on-screen UI fade ahead of the
   * outer (canvas-level) fade-out.
   */
  exitProgress: MotionValue<number>;
};

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Storyboard (storyP 0 → 1).
 *
 * The phone holds at "fill the viewport" scale through phases A, B, and C -
 * there is no growth animation. The transition from "text on warm bg" to
 * "the inside of a phone screen" is handled inside PhoneModel by fading the
 * body + screen-base material opacities. As a result the user perceives the
 * world fading to black, never a phone growing.
 *
 *   0.00 → 0.05  : Text only. Phone is at fill scale but every material
 *                  is opacity 0, so the canvas is effectively transparent.
 *   0.05 → 0.20  : Headline fades + blurs out while PhoneModel fades the
 *                  body + screen-base material in. World "fades to black".
 *   0.20 → 0.45  : Pure black phone screen. Glass shine sweeps across,
 *                  finishing exactly at 0.45 (no dead air).
 *   0.45 → 0.62  : Phone scales down 4.2 → 0.66 and dollies back, with
 *                  easeOutCubic so the reveal starts immediately at the
 *                  moment the shine ends - no holding scroll between them.
 *   0.62 → 0.85  : Settled hero pose. PhoneModel fades the snapshot UI in.
 *   0.85 → 1.00  : Settled - final read-pose held identically; the parent
 *                  cross-fades the canvas opacity in this window.
 *
 * (The old "exit drift" pose was removed - the phone now stays frozen at
 * its settled pose so the next section can fade in over it without the
 * scene visibly moving.)
 */
function SceneContents({
  progress,
  exitProgress,
}: {
  progress: MotionValue<number>;
  exitProgress: MotionValue<number>;
}) {
  const phoneRef = useRef<THREE.Group>(null);
  const { camera } = useThree();

  useFrame(() => {
    // `progress` here is already story-space (saturated at 1 during the
    // freeze tail) - see Hero.tsx.
    const p = progress.get();
    if (!phoneRef.current) return;

    let scale: number;
    let z: number;
    let posY: number;
    let rotX: number;
    let rotY: number;

    if (p < 0.45) {
      // Phases A, B, C - phone is locked at "fill the viewport" scale.
      // No transform animation; the visual journey is driven entirely by
      // material opacities inside PhoneModel.
      scale = 4.2;
      z = 2.2;
      posY = 0;
      rotX = 0;
      rotY = 0;
    } else if (p < 0.62) {
      // Phase D - pull back to reveal the phone shape. easeOutCubic so
      // the zoom-out hits hard the instant the shine ends, then settles.
      const k = easeOutCubic((p - 0.45) / 0.17);
      scale = lerp(4.2, 0.66, k);
      z = lerp(2.2, 0.0, k);
      posY = lerp(0, -0.08, k);
      rotX = lerp(0, -0.04, k);
      rotY = lerp(0, -0.06, k);
    } else {
      // Phase E + freeze - settled hero pose. PhoneModel finishes fading
      // in the snapshot UI by storyP=0.85, then everything is held still.
      // The opacity cross-fade with the next section happens in the
      // parent layer once `progress` exceeds `freezeStart` (i.e. once
      // `p` here has already saturated at 1).
      const k = clamp01((p - 0.62) / 0.23);
      scale = lerp(0.66, 0.68, k);
      z = lerp(0.0, -0.2, k);
      posY = lerp(-0.08, -0.07, k);
      rotX = lerp(-0.04, -0.02, k);
      rotY = lerp(-0.06, 0.04, k);
    }

    phoneRef.current.position.set(0, posY, z);
    phoneRef.current.rotation.set(rotX, rotY, 0);
    phoneRef.current.scale.setScalar(scale);

    // Camera - mostly still; tiny vertical drift as the phone settles,
    // then frozen.
    const camY = lerp(0, -0.08, easeInOutCubic(clamp01((p - 0.45) / 0.35)));
    camera.position.y = lerp(camera.position.y, camY, 0.12);
    camera.lookAt(0, posY * 0.4, 0);
  });

  return (
    <>
      {/* Soft cinematic lighting */}
      <ambientLight intensity={0.18} />
      <directionalLight
        position={[5, 4, 6]}
        intensity={1.4}
        color="#ffe6c2"
      />
      <directionalLight
        position={[-6, 2, -4]}
        intensity={0.55}
        color="#86c08a"
      />
      <pointLight position={[0, -2, 4]} intensity={0.4} color="#d4b88a" />

      {/* HDR env for realistic phone-body reflections */}
      <Environment preset="studio" background={false} environmentIntensity={0.55} />

      <group ref={phoneRef}>
        <PhoneModel progress={progress} exitProgress={exitProgress} />
      </group>

      <ContactShadows
        position={[0, -1.85, 0]}
        opacity={0.45}
        scale={6}
        blur={2.8}
        far={3}
        color="#000000"
      />
    </>
  );
}

export function PhoneScene({ progress, exitProgress }: PhoneSceneProps) {
  return (
    <div className="absolute inset-0">
      <Canvas
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5.4], fov: 32, near: 0.1, far: 60 }}
        style={{ background: "transparent" }}
      >
        <Suspense fallback={null}>
          <SceneContents progress={progress} exitProgress={exitProgress} />
        </Suspense>
      </Canvas>
    </div>
  );
}
