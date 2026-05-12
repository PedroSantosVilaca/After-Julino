/**
 * Flying 3D caipira hat.
 *
 * Architecture:
 * - Two-sided CSS 3D object (front face + back face) using transform-style:preserve-3d
 *   and backface-visibility:hidden, so the hat shows the correct side when it spins.
 * - The hat SVGs are drawn in careful 3/4-perspective with gradients + straw texture
 *   so they look like a real caipira hat.
 * - Flying path: enters from left, arcs upward at centre, exits right.
 * - Spin: rotateY (frisbee-style) + rotateZ wobble, driven by scroll progress via RAF + lerp.
 */
import { useEffect, useRef } from "react";

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

/* ── Straw texture radial lines ── */
const STRAW_LINES = Array.from({ length: 24 }, (_, i) => {
  const rad = (i / 24) * Math.PI * 2;
  return { x: (130 + Math.cos(rad) * 116).toFixed(1), y: (116 + Math.sin(rad) * 25).toFixed(1) };
});

/* body straw texture y-levels */
const BODY_LINES = [50, 58, 66, 74, 82, 98, 106, 114];

/* band checker white patches */
const CHECKER_X = [84, 97, 110, 123, 136, 149, 162, 175];

/** Front-facing caipira hat — 3/4 perspective, light from top-left */
function HatFront() {
  return (
    <svg viewBox="0 0 260 200" width="220" height="170" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      <defs>
        {/* Body gradient: lit left → shadow right */}
        <linearGradient id="hbg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor="#F5CC48"/>
          <stop offset="28%"  stopColor="#E8BE38"/>
          <stop offset="62%"  stopColor="#C09818"/>
          <stop offset="100%" stopColor="#7A5808"/>
        </linearGradient>
        {/* Brim gradient */}
        <linearGradient id="brg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor="#E8C038"/>
          <stop offset="55%"  stopColor="#C8A020"/>
          <stop offset="100%" stopColor="#806010"/>
        </linearGradient>
        {/* Top cap */}
        <radialGradient id="topg" cx="38%" cy="38%">
          <stop offset="0%"   stopColor="#F5CC48"/>
          <stop offset="100%" stopColor="#B89010"/>
        </radialGradient>
      </defs>

      {/* ── Ground shadow ── */}
      <ellipse cx="130" cy="190" rx="106" ry="10" fill="rgba(0,0,0,.38)"/>

      {/* ── Brim underside near edge (strip visible below brim) ── */}
      <path d="M12,117 Q130,145 248,117 Q248,132 130,144 Q12,132 12,117Z" fill="#4A2E06"/>

      {/* ── Brim top surface ── */}
      <ellipse cx="130" cy="116" rx="118" ry="27" fill="url(#brg)"/>

      {/* ── Brim straw texture (radial lines from centre) ── */}
      {STRAW_LINES.map((l, i) => (
        <line key={i} x1="130" y1="116" x2={l.x} y2={l.y} stroke="rgba(110,70,0,.17)" strokeWidth="0.9"/>
      ))}

      {/* ── Brim concentric ring marks ── */}
      {[36, 60, 85, 108].map((rx, i) => (
        <ellipse key={i} cx="130" cy="116" rx={rx} ry={rx * 0.228} fill="none" stroke="rgba(110,70,0,.13)" strokeWidth="0.8"/>
      ))}

      {/* ── Brim specular highlight (upper-left) ── */}
      <ellipse cx="82" cy="104" rx="58" ry="10" fill="rgba(255,245,175,.3)"/>

      {/* ── Hat body front face (trapezoid) ── */}
      <path d="M72,116 L88,42 L172,42 L188,116 Z" fill="url(#hbg)"/>

      {/* ── Hat body right-side edge (adds 3-D depth) ── */}
      <path d="M188,116 L172,42 L182,37 L202,112 Z" fill="#5A3806"/>

      {/* ── Body straw texture lines ── */}
      {BODY_LINES.map(y => {
        const t  = (y - 116) / (42 - 116);
        const xl = (72  + (88  - 72)  * t).toFixed(1);
        const xr = (188 + (172 - 188) * t).toFixed(1);
        return <line key={y} x1={xl} y1={y} x2={xr} y2={y} stroke="rgba(155,95,0,.22)" strokeWidth="1.1"/>;
      })}

      {/* ── Red band (base) ── */}
      <path d="M75,97 L89,68 L171,68 L185,97 Z" fill="#C0392B"/>
      {/* ── Band right-side edge ── */}
      <path d="M185,97 L171,68 L181,64 L199,93 Z" fill="#8B1A12"/>
      {/* ── Band checker: white patches ── */}
      {CHECKER_X.filter((_, i) => i % 2 === 0).map(x => (
        <rect key={x} x={x} y="70" width="11" height="25" fill="rgba(255,255,255,.38)" rx="1"/>
      ))}
      {/* ── Band highlight (left-lit brightening) ── */}
      <path d="M75,97 L89,68 L104,68 L90,97 Z" fill="rgba(255,255,255,.18)"/>

      {/* ── Hat top cap ── */}
      <ellipse cx="130" cy="42" rx="42" ry="11" fill="url(#topg)"/>
      {/* ── Top cap left-side edge ── */}
      <path d="M88,42 L78,37 Q130,26 182,37 L172,42 Z" fill="#9A7210"/>
      {/* ── Top cap specular ── */}
      <ellipse cx="110" cy="34" rx="25" ry="5" fill="rgba(255,245,175,.62)"/>

      {/* ── Body specular highlight (vertical stripe, lit side) ── */}
      <path d="M93,50 L87,112 Q92,115 97,112 L103,50 Z" fill="rgba(255,245,200,.38)"/>
    </svg>
  );
}

/** Back face — what you see when the hat has spun 180° */
function HatBack() {
  return (
    <svg viewBox="0 0 260 200" width="220" height="170" xmlns="http://www.w3.org/2000/svg" overflow="visible">
      {/* Mirror of brim, darker (underside of brim) */}
      <ellipse cx="130" cy="116" rx="118" ry="27" fill="#7A5A10"/>
      {/* Concentric rings on brim underside */}
      {[36, 60, 85, 108].map((rx, i) => (
        <ellipse key={i} cx="130" cy="116" rx={rx} ry={rx * 0.228} fill="none" stroke="rgba(60,40,0,.2)" strokeWidth="0.8"/>
      ))}
      {/* Brim near edge from behind (now far edge) */}
      <path d="M12,117 Q130,95 248,117 Q248,104 130,95 Q12,104 12,117Z" fill="#5A3E08"/>
      {/* Body inside (very dark, we're looking up from inside) */}
      <path d="M72,116 L88,42 L172,42 L188,116 Z" fill="#2A1804"/>
      {/* Body left edge from behind */}
      <path d="M72,116 L88,42 L78,37 L58,112 Z" fill="#3A2408"/>
      {/* Top cap from behind — slightly lighter as some light enters */}
      <ellipse cx="130" cy="42" rx="42" ry="11" fill="#806010"/>
      {/* Hint of red band from behind */}
      <path d="M75,97 L89,68 L171,68 L185,97 Z" fill="#6B1E14" opacity="0.7"/>
    </svg>
  );
}

export default function FlyingHat() {
  const wrapRef = useRef<HTMLDivElement>(null);   // translate + scale
  const spinRef = useRef<HTMLDivElement>(null);   // rotateY + rotateZ (preserve-3d)
  const rawP    = useRef(0);
  const smoothP = useRef(-0.1);

  useEffect(() => {
    const onScroll = () => {
      const heroH = window.innerHeight;
      rawP.current = clamp((window.scrollY - heroH * 0.06) / (heroH * 0.84), 0, 1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId: number;
    const tick = () => {
      smoothP.current = lerp(smoothP.current, rawP.current, 0.055);
      const p  = smoothP.current;
      const wr = wrapRef.current;
      const sp = spinRef.current;
      if (!wr || !sp) { rafId = requestAnimationFrame(tick); return; }

      if (p <= 0.004 || p >= 0.996) {
        wr.style.opacity = "0";
        rafId = requestAnimationFrame(tick); return;
      }

      const arc = Math.sin(p * Math.PI);          // 0 → 1 → 0
      const tx  = -54 + p * 108;                  // –54 vw → +54 vw
      const ty  = -(arc * 30);                    // arc upward (vh)
      const ry  = p * 720;                        // two full Y-axis spins
      const rz  = Math.sin(p * Math.PI * 2.5) * 18; // gentle wobble
      const sc  = arc * 1.3;

      const fade = Math.min(p * 12, 1) * Math.min((1 - p) * 12, 1);

      wr.style.opacity   = `${fade}`;
      wr.style.transform = `translateX(${tx.toFixed(2)}vw) translateY(calc(46vh + ${ty.toFixed(2)}vh)) scale(${sc.toFixed(3)})`;
      sp.style.transform = `rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`;

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    /* Fixed fullscreen overlay — pointer-events:none so it never blocks clicks */
    <div style={{ position: "fixed", inset: 0, zIndex: 999, pointerEvents: "none", overflow: "hidden" }}>

      {/* Translate + scale wrapper */}
      <div
        ref={wrapRef}
        style={{
          position  : "absolute",
          top       : 0,
          left      : 0,
          opacity   : 0,
          willChange: "transform, opacity",
          /* Perspective for the children's 3-D rotation */
          perspective: "520px",
        }}
      >
        {/* Spin wrapper — preserve-3d so front/back faces work */}
        <div
          ref={spinRef}
          style={{
            transformStyle: "preserve-3d",
            willChange    : "transform",
            /* Shift origin to hat centre so it spins around its middle */
            transform     : "rotateY(0deg)",
          }}
        >
          {/* ── Front face ── */}
          <div style={{
            position           : "absolute",
            top                : "-85px",
            left               : "-110px",
            backfaceVisibility : "hidden",
            filter             : "drop-shadow(0 6px 22px rgba(200,160,0,.55))",
          }}>
            <HatFront />
          </div>

          {/* ── Back face (rotated 180° around Y, so it shows when hat has spun halfway) ── */}
          <div style={{
            position           : "absolute",
            top                : "-85px",
            left               : "-110px",
            backfaceVisibility : "hidden",
            transform          : "rotateY(180deg) scaleX(-1)",   /* scaleX(-1) mirrors it */
            filter             : "drop-shadow(0 6px 14px rgba(80,50,0,.45))",
          }}>
            <HatBack />
          </div>
        </div>
      </div>
    </div>
  );
}
