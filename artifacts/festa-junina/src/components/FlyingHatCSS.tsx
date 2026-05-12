/**
 * Flying 3D hat — built with CSS transform-style:preserve-3d.
 * Real geometry: 12-panel cylinder body + flat top disc + brim disc + red band.
 * Flies across the viewport on scroll with full 3D spin.
 */
import { useEffect, useRef } from "react";

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }
function clamp(v: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, v)); }

const N   = 12;          // number of cylinder panels
const R   = 36;          // body cylinder radius (px)
const H   = 96;          // body cylinder height (px)
const BR  = 68;          // brim radius (px)
const BH  = 22;          // red band height (px)
const PW  = +(2 * R * Math.tan(Math.PI / N)).toFixed(2); // panel width

// Panel colours: simulate a light source from upper-left-front
function panelColor(i: number) {
  const angle = (i / N) * Math.PI * 2;   // panel facing angle
  const lit   = (Math.cos(angle) * 0.5 + 0.5);   // 0 = back, 1 = front
  const l     = Math.round(28 + lit * 32);         // lightness 28–60 %
  const s     = Math.round(62 + lit * 12);         // saturation 62–74 %
  return `hsl(43,${s}%,${l}%)`;
}

function Hat3D() {
  const panels  = Array.from({ length: N }, (_, i) => i);
  const bandPanels = Array.from({ length: N }, (_, i) => i);

  return (
    /* Hat group — centred on its own origin */
    <div style={{ position: "relative", width: 0, height: 0 }}>

      {/* ── Body cylinder panels ── */}
      {panels.map(i => {
        const deg = (i / N) * 360;
        const col = panelColor(i);
        return (
          <div key={`p${i}`} style={{
            position   : "absolute",
            width      : PW,
            height     : H,
            background : `linear-gradient(90deg, ${col}cc 0%, ${col} 50%, ${col}bb 100%)`,
            transform  : `rotateY(${deg}deg) translateZ(${R}px) translateX(-${PW / 2}px) translateY(-${H / 2}px)`,
            backfaceVisibility: "hidden",
          }}/>
        );
      })}

      {/* ── Top cap disc ── */}
      <div style={{
        position     : "absolute",
        width        : R * 2,
        height       : R * 2,
        borderRadius : "50%",
        background   : "radial-gradient(circle at 38% 38%, #F0CC50, #C8A020 70%, #A07818)",
        transform    : `translateY(-${H / 2}px) translateX(-${R}px) translateZ(0px) rotateX(90deg)`,
        boxShadow    : "inset 0 0 12px rgba(0,0,0,.3)",
      }}/>

      {/* ── Brim disc ── */}
      <div style={{
        position     : "absolute",
        width        : BR * 2,
        height       : BR * 2,
        borderRadius : "50%",
        background   : "radial-gradient(ellipse at 38% 35%, #E8C040 0%, #C8A020 55%, #A07818 100%)",
        transform    : `translateY(${H / 2}px) translateX(-${BR}px) translateZ(0px) rotateX(90deg)`,
        boxShadow    : "inset 0 -8px 18px rgba(0,0,0,.35), inset 0 4px 8px rgba(255,230,100,.25)",
      }}/>

      {/* ── Brim underside (darker) ── */}
      <div style={{
        position     : "absolute",
        width        : BR * 2,
        height       : BR * 2,
        borderRadius : "50%",
        background   : "radial-gradient(ellipse at 50% 50%, #9A7010, #70500A)",
        transform    : `translateY(${H / 2}px) translateX(-${BR}px) translateZ(-1px) rotateX(90deg)`,
      }}/>

      {/* ── Red band panels ── */}
      {bandPanels.map(i => {
        const deg    = (i / N) * 360;
        const litB   = (Math.cos((i / N) * Math.PI * 2) * 0.5 + 0.5);
        const lB     = Math.round(30 + litB * 20);
        return (
          <div key={`b${i}`} style={{
            position     : "absolute",
            width        : PW + 0.5,
            height       : BH,
            background   : `hsl(5,68%,${lB}%)`,
            transform    : `rotateY(${deg}deg) translateZ(${R + 0.5}px) translateX(-${PW / 2}px) translateY(-${H / 2 - (H - BH) / 2}px)`,
            backfaceVisibility: "hidden",
          }}/>
        );
      })}

      {/* ── Gold dots on band (flat SVG, z-layered on top of band) ── */}
      {Array.from({ length: N }).map((_, i) => {
        const deg = (i / N) * 360 + 360 / (N * 2);
        return (
          <div key={`dot${i}`} style={{
            position     : "absolute",
            width        : 7,
            height       : 7,
            borderRadius : "50%",
            background   : "#F5C518",
            boxShadow    : "0 0 4px rgba(245,197,24,.8)",
            transform    : `rotateY(${deg}deg) translateZ(${R + 1.5}px) translateX(-3.5px) translateY(-${H / 2 - (H - BH) / 2 - BH / 2 + 3}px)`,
          }}/>
        );
      })}

      {/* ── Straw texture lines on body (inner SVG, rendered as overlay) ── */}
      <div style={{
        position     : "absolute",
        width        : R * 2,
        height       : H,
        transform    : `translateX(-${R}px) translateY(-${H / 2}px) translateZ(${R + 0.1}px)`,
        background   : "repeating-linear-gradient(0deg, transparent 0px, transparent 10px, rgba(160,120,10,.18) 10px, rgba(160,120,10,.18) 11px)",
        pointerEvents: "none",
      }}/>
    </div>
  );
}

export default function FlyingHat() {
  const wrapRef  = useRef<HTMLDivElement>(null);  // handles translate + scale
  const hatRef   = useRef<HTMLDivElement>(null);  // handles rotateY + rotateZ
  const rawP     = useRef(0);
  const smoothP  = useRef(-0.12);

  useEffect(() => {
    const onScroll = () => {
      const heroH = window.innerHeight;
      rawP.current = clamp((window.scrollY - heroH * 0.06) / (heroH * 0.84), 0, 1);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId: number;
    const tick = () => {
      smoothP.current = lerp(smoothP.current, rawP.current, 0.055);
      const p = smoothP.current;
      const wrap = wrapRef.current;
      const hat  = hatRef.current;
      if (!wrap || !hat) { rafId = requestAnimationFrame(tick); return; }

      if (p <= 0.005 || p >= 0.995) {
        wrap.style.opacity = "0";
        rafId = requestAnimationFrame(tick); return;
      }

      const arc   = Math.sin(p * Math.PI);
      const tx    = -52 + p * 104;                 // -52vw → +52vw
      const ty    = -(arc * 28);                   // arc upward
      const ry    = p * 1440;                      // full spin around Y
      const rz    = Math.sin(p * Math.PI * 2.5) * 14;
      const rx    = Math.sin(p * Math.PI * 3) * 8;
      const sc    = arc * 1.35;

      wrap.style.opacity   = `${Math.min(p * 10, 1) * Math.min((1 - p) * 10, 1)}`;
      wrap.style.transform = `translateX(${tx}vw) translateY(calc(48vh + ${ty}vh)) scale(${sc.toFixed(3)})`;
      hat.style.transform  = `rotateY(${ry.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg) rotateX(${rx.toFixed(1)}deg)`;

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    /* Fixed fullscreen overlay — pointer-events:none */
    <div style={{ position: "fixed", inset: 0, zIndex: 999, pointerEvents: "none", overflow: "hidden" }}>
      {/* translate + scale wrapper */}
      <div
        ref={wrapRef}
        style={{
          position      : "absolute",
          top           : 0,
          left          : 0,
          opacity       : 0,
          willChange    : "transform, opacity",
        }}
      >
        {/* rotation wrapper — preserve-3d, with perspective on it so children get depth */}
        <div
          ref={hatRef}
          style={{
            perspective     : "520px",
            perspectiveOrigin: "50% 50%",
            transformStyle  : "preserve-3d",
            willChange      : "transform",
          }}
        >
          <Hat3D />
        </div>
      </div>
    </div>
  );
}
