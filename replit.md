# Festa Junina 3D

An animated Festa Junina (Brazilian June Festival) invitation page with parallax 3D effects, a flying hat, animated items section, and a guest confirmation form.

## Run & Operate

- `pnpm --filter @workspace/festa-junina run dev` — run the Vite dev server
- `pnpm --filter @workspace/festa-junina run typecheck` — type-check the frontend

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React 19 + Vite 7
- Animation: CSS 3D transforms, `perspective`, `translateZ`, RAF + lerp scroll smoothing
- Fonts: Boogaloo (display), Nunito (body) via Google Fonts

## Where things live

- `artifacts/festa-junina/src/pages/Home.tsx` — root page, assembles all sections
- `artifacts/festa-junina/src/components/HeroParallax.tsx` — 7-layer CSS 3D parallax hero (stars, moon, hills, buildings, flags, campfire, balloons)
- `artifacts/festa-junina/src/components/FlyingHatCSS.tsx` — CSS/SVG hat that flies across on scroll (fixed position, RAF + lerp)
- `artifacts/festa-junina/src/components/ScrollItems.tsx` — CSS 3D cards (corn, accordion, balloon, campfire) with IntersectionObserver entrance
- `artifacts/festa-junina/src/components/GuestForm.tsx` — form + guest list (localStorage-backed)
- `artifacts/festa-junina/src/index.css` — global keyframes and font imports

## Architecture decisions

- Pure CSS 3D (no WebGL/Three.js) — Replit's sandbox doesn't support WebGL contexts reliably. CSS `perspective` + `translateZ` + JS scroll with `lerp` produces equivalent visual quality and works everywhere.
- Single RAF loop per component with lerp smoothing (factor ~0.07) gives buttery scroll feel.
- `IntersectionObserver` triggers CSS 3D entrance animations on scroll items — no scroll listener overhead.
- `position: fixed` on the flying hat with `pointer-events: none` so it never blocks user interaction.

## Product

- Full-screen animated hero with 7 parallax depth layers (dark night sky → campfire glow)
- Glowing moon, 200+ twinkling stars, double row of swinging bandeirinhas
- Campfire with multi-layer CSS flame animations and smoke
- Floating balloons that drift upward over time
- Caipira hat (SVG) that flies and spins across the viewport as you scroll
- Items section: 4 CSS 3D cards (milho, sanfona, balão, fogueira) that rotate in on scroll
- Guest confirmation form with confetti and toast notification

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- WebGL is unavailable in the Replit preview sandbox — use CSS 3D transforms instead of Three.js.
- Each parallax layer needs `will-change: transform` and `backfaceVisibility: hidden` for GPU compositing.
- The `@` alias resolves to `artifacts/festa-junina/src/` — configured in `vite.config.ts`.
