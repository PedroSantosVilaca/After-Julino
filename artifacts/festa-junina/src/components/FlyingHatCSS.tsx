/**
 * Flying CSS 3D hat that sweeps across the screen as the user scrolls.
 * Pure CSS perspective + transforms — no WebGL.
 */
import { useEffect, useRef, useState } from "react";

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

export default function FlyingHat() {
  const hatRef   = useRef<HTMLDivElement>(null);
  const rawP     = useRef(0);
  const smoothP  = useRef(-0.1);

  useEffect(() => {
    const onScroll = () => {
      const heroH = window.innerHeight;
      rawP.current = clamp((window.scrollY - heroH * 0.06) / (heroH * 0.84), 0, 1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId: number;
    const tick = () => {
      smoothP.current = lerp(smoothP.current, rawP.current, 0.06);
      const p = smoothP.current;
      const hat = hatRef.current;
      if (hat) {
        if (p <= 0.01 || p >= 0.99) {
          hat.style.opacity = "0";
          hat.style.pointerEvents = "none";
        } else {
          // path: enters left, arcs upward in the middle, exits right
          const tx  = (-55 + p * 110).toFixed(2);              // vw
          const arc = (Math.sin(p * Math.PI) * 22).toFixed(2); // vh upward
          const ry  = (p * 1440).toFixed(1);                   // spin around Y
          const rz  = (Math.sin(p * Math.PI * 2.5) * 18).toFixed(1); // wobble
          const rx  = (Math.sin(p * Math.PI * 3) * 12).toFixed(1);   // tilt
          const sc  = (Math.sin(p * Math.PI) * 1.3).toFixed(3);
          hat.style.opacity   = `${Math.min(p * 8, 1) * Math.min((1-p)*8, 1)}`;
          hat.style.transform = `
            translateX(${tx}vw)
            translateY(calc(50vh - ${arc}vh))
            perspective(600px)
            rotateY(${ry}deg)
            rotateZ(${rz}deg)
            rotateX(${rx}deg)
            scale(${sc})
          `;
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <style>{`
        @keyframes hatGlow {
          from { filter: drop-shadow(0 4px 18px rgba(212,168,42,.5)) drop-shadow(0 0 8px rgba(245,197,24,.3)); }
          to   { filter: drop-shadow(0 6px 28px rgba(212,168,42,.8)) drop-shadow(0 0 18px rgba(245,197,24,.6)); }
        }
      `}</style>

      {/* Fixed overlay — pointer-events: none so it doesn't block interaction */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          zIndex: 999,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        {/* The hat itself */}
        <div
          ref={hatRef}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            opacity: 0,
            transformOrigin: "center center",
            animation: "hatGlow 1.8s ease-in-out infinite alternate",
            willChange: "transform, opacity",
          }}
        >
          {/* SVG hat — caipira style */}
          <svg
            width="160"
            height="160"
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Brim shadow */}
            <ellipse cx="80" cy="105" rx="72" ry="12" fill="rgba(0,0,0,.3)" />
            {/* Brim */}
            <ellipse cx="80" cy="98" rx="70" ry="14" fill="#B8941C" />
            <ellipse cx="80" cy="95" rx="68" ry="12" fill="#D4A82A" />
            <ellipse cx="80" cy="93" rx="66" ry="10" fill="#C8A030" />
            {/* Body */}
            <path d="M38 92 L48 20 L112 20 L122 92 Z" fill="#D4A82A" />
            <path d="M40 92 L50 22 L110 22 L120 92 Z" fill="#C8A030" />
            {/* Shading stripes on body */}
            {[30,42,54,66,78].map((y, i) => (
              <line key={i} x1={42+i*2} y1={y} x2={118-i*2} y2={y} stroke="#B8941C" strokeWidth="1.2" opacity="0.6"/>
            ))}
            {/* Top flat cap */}
            <ellipse cx="80" cy="22" rx="32" ry="8" fill="#C0A020" />
            <ellipse cx="80" cy="20" rx="30" ry="6" fill="#D4A82A" />
            {/* Red band */}
            <path d="M42 75 L44 62 L116 62 L118 75 Z" fill="#C0392B" />
            <path d="M42 75 L44 62 L116 62 L118 75 Z" fill="none" stroke="#E05030" strokeWidth="0.5"/>
            {/* Gold dots on band */}
            {Array.from({ length: 10 }).map((_, i) => (
              <circle key={i} cx={50 + i * 7} cy={68} r="3" fill="#F5C518" opacity="0.9" />
            ))}
            {/* Checkered pattern on band */}
            {Array.from({ length: 5 }).map((_, i) => (
              <rect key={i} x={47 + i * 14} y="62" width="7" height="13" fill="rgba(255,255,255,.15)" />
            ))}
            {/* Highlight on brim */}
            <ellipse cx="60" cy="88" rx="20" ry="4" fill="rgba(255,255,255,.18)" />
            {/* Light reflection on body */}
            <path d="M55 30 Q60 25 65 30 L65 70 Q60 68 55 70 Z" fill="rgba(255,255,255,.12)" />
          </svg>
        </div>
      </div>
    </>
  );
}
