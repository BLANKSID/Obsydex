# PRAMA — Landing

Marketing site for **PRAMA**, the cryptographic alibi protocol. Dark editorial theme, scroll-driven 3D phone hero (React Three Fiber + procedural phone + HDR-IBL lighting), Cleo-inspired pacing.

## Stack

- Next.js 15 (App Router) + React 18.2 + TypeScript
- Tailwind CSS v4 (alpha)
- React Three Fiber + drei + three (procedural phone model)
- Framer Motion (scroll-driven transforms, reveal animations)
- Lenis (smooth scroll, disabled on touch + reduce-motion)
- `next/font` for **Instrument Serif** (display italics) + **JetBrains Mono** + **Geist** (body)

## Run

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Project layout

```
app/                  Routes, layout, global CSS, /api/early-access route
  api/early-access/   POST endpoint that appends to data/early-access.json
components/
  Nav.tsx             Floating glass-blur pill nav (scroll-aware)
  Footer.tsx          Outro headline + footer nav + base bar
  SmoothScroll.tsx    Lenis hook (no-op on touch / reduced-motion)
  hero/
    Hero.tsx          Sticky 3D scene wrapper + scroll runway
    PhoneScene.tsx    R3F Canvas, lighting, scroll-driven camera + phone
    PhoneModel.tsx    Procedural phone (rounded box body, glass screen)
    HeroOverlay.tsx   Headline, CTAs, stats, scroll hint
  sections/
    Problem.tsx              C2PA / GPS spoof / deepfake arms race
    HowItWorks.tsx           Capture > Bind > Hash > Anchor
    Architecture.tsx         "Signals become context"
    NearbyNetworksPanel.tsx  Wi-Fi/Bluetooth tabbed list
    TrustBar.tsx             Daubert / FRE chips with tooltips
    EarlyAccess.tsx          Email + role + jurisdiction form
  ui/
    Button.tsx        Pill button (primary / secondary / ghost)
    Chip.tsx          Mono eyebrow chip
    Stat.tsx          Display-number + mono-label
lib/
  cn.ts                 Class-name joiner
  useScrollProgress.ts  MotionValue<number> tracking a target element's
                        scroll progress (used by Hero + R3F useFrame)
public/
  screens/snapshot.png  PRAMA Snapshot UI used as phone screen texture
  screens/timeline.png  My Timeline screen (available)
  screens/networks.png  Nearby Networks sheet (available)
data/                   (gitignored) JSON sink for early-access submissions
```

## Notes

### The hero animation

The hero section is `240vh` (mobile) / `320vh` (desktop). Inside it lives a
sticky full-viewport wrapper containing a Three.js canvas. As the user scrolls
through the parent, `useScrollProgress` emits a 0 → 1 progress value (as a
`MotionValue` so updates bypass React re-renders). `PhoneScene`'s `useFrame`
reads that value every tick and animates camera Z, camera Y, phone rotation,
phone scale, and phone Y position through four storyboard phases (see
`PhoneScene.tsx` for the breakdown).

The phone is **procedural** — no `.glb` asset dependency. The screen is a
plane with the PRAMA Snapshot screenshot applied as a `THREE.Texture`. The
glass overlay uses `MeshPhysicalMaterial` with clearcoat for a believable
reflection under the studio HDR environment.

### Theme

All colors live as CSS variables in `app/globals.css` under the Tailwind v4
`@theme` block, mapping `--color-bg`, `--color-accent`, `--color-signal`, etc.
to Tailwind utility classes like `bg-bg`, `text-accent`, `text-signal`.

### Early-access submissions

POST `/api/early-access` accepts `{ email, role, jurisdiction }` and writes to
`data/early-access.json` (gitignored). Wire to a real provider (Resend, Loops,
Convertkit, etc.) before launch.
