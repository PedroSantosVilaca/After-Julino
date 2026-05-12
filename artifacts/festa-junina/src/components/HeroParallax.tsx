/**
 * Hero section — CSS 3D parallax with multi-layer depth.
 * Uses JS scroll + RAF with lerp smoothing + CSS translateZ for real 3D depth.
 * No WebGL required.
 */
import { useEffect, useRef } from "react";

function lerp(a: number, b: number, t: number) { return a + (b - a) * t; }

/* ---- Stars ---- */
function generateStars(count: number) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    top: Math.random() * 88,
    left: Math.random() * 100,
    size: Math.random() * 2.5 + 0.5,
    dur: (Math.random() * 2.5 + 1).toFixed(1),
    delay: (Math.random() * 4).toFixed(1),
    hi: (0.4 + Math.random() * 0.6).toFixed(2),
    lo: (0.05 + Math.random() * 0.2).toFixed(2),
  }));
}
const STARS = generateStars(200);

const FLAG_COLORS = ["#C0392B","#F5C518","#2E8B3A","#E91E8C","#1A2E6F","#E8650A","#fff","#9B59B6"];
const BALLOON_COLORS = ["#E91E8C","#F5C518","#C0392B","#2E8B3A","#E8650A","#9B59B6","#fff"];

export default function HeroParallax() {
  const heroRef    = useRef<HTMLElement>(null);
  const layersRef  = useRef<HTMLDivElement[]>([]);
  const rawScrollY = useRef(0);
  const smoothY    = useRef(0);

  useEffect(() => {
    const onScroll = () => { rawScrollY.current = window.scrollY; };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId: number;
    const tick = () => {
      smoothY.current = lerp(smoothY.current, rawScrollY.current, 0.072);
      const heroH = heroRef.current?.offsetHeight ?? window.innerHeight;
      const raw   = Math.min(smoothY.current, heroH);

      layersRef.current.forEach(layer => {
        if (!layer) return;
        const speed  = parseFloat(layer.dataset.speed ?? "0");
        const offset = raw * speed;
        layer.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const addLayer = (el: HTMLDivElement | null, idx: number) => {
    if (el) layersRef.current[idx] = el;
  };

  /* flag curve helpers */
  const flagRow = (count: number, yFn: (i: number) => number) =>
    Array.from({ length: count }, (_, i) => {
      const t  = i / (count - 1);
      const x  = t * 1440;
      const y  = yFn(i);
      const c  = FLAG_COLORS[i % FLAG_COLORS.length];
      const sw = (1.8 + Math.random() * 1.2).toFixed(1);
      const sd = (Math.random() * 1.5).toFixed(1);
      return { x, y, c, sw, sd };
    });

  const flags1 = flagRow(24, i => 14 + 28 * Math.sin((i / 23) * Math.PI));
  const flags2 = flagRow(22, i => 16 + 26 * Math.sin((i / 21) * Math.PI));

  /* balloons */
  const balloons = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    left: 4 + Math.random() * 92,
    dur:  (10 + Math.random() * 12).toFixed(1),
    delay:(Math.random() * 10).toFixed(1),
    bx:   ((Math.random() > 0.5 ? 1 : -1) * (10 + Math.random() * 22)).toFixed(0),
    color: BALLOON_COLORS[i % BALLOON_COLORS.length],
  }));

  const baseLayer: React.CSSProperties = {
    position: "absolute",
    inset: "-15% 0",
    willChange: "transform",
    backfaceVisibility: "hidden",
  };

  return (
    <>
      <style>{`
        @keyframes twinkle {
          from { opacity: var(--lo, .15); transform: scale(.7); }
          to   { opacity: var(--hi, .9);  transform: scale(1.3); }
        }
        @keyframes flagSwing {
          from { transform: rotate(-4deg) skewX(-2deg); }
          to   { transform: rotate(4deg)  skewX(2deg); }
        }
        @keyframes flameA {
          0%   { transform: translateX(-50%) scaleX(1)   scaleY(1)    rotate(-4deg); }
          100% { transform: translateX(-50%) scaleX(.82) scaleY(1.18) rotate(4deg);  }
        }
        @keyframes flameB {
          0%   { transform: translateX(-50%) scaleX(1)   scaleY(1)    rotate(3deg);  }
          100% { transform: translateX(-50%) scaleX(.88) scaleY(1.14) rotate(-5deg); }
        }
        @keyframes flameC {
          0%   { transform: translateX(-50%) scaleX(1)   scaleY(1)    rotate(-6deg); }
          100% { transform: translateX(-50%) scaleX(.78) scaleY(1.22) rotate(3deg);  }
        }
        @keyframes flameD {
          0%   { transform: translateX(-50%) scaleX(1)   scaleY(.95)  rotate(2deg);  }
          100% { transform: translateX(-50%) scaleX(.9)  scaleY(1.1)  rotate(-3deg); }
        }
        @keyframes moonPulse {
          from { box-shadow: inset -8px -8px 20px rgba(0,0,0,.25),0 0 0 2px rgba(245,197,24,.2),0 0 50px 15px rgba(245,197,24,.18),0 0 100px 30px rgba(245,197,24,.08); }
          to   { box-shadow: inset -8px -8px 20px rgba(0,0,0,.25),0 0 0 2px rgba(245,197,24,.35),0 0 80px 30px rgba(245,197,24,.28),0 0 150px 60px rgba(245,197,24,.14); }
        }
        @keyframes smokeDrift {
          0%   { transform:translateY(0) translateX(0) scale(.6);opacity:.4; }
          100% { transform:translateY(-90px) translateX(var(--sx,20px)) scale(2.2);opacity:0; }
        }
        @keyframes emberPulse {
          from { opacity:.5;transform:scale(.8); }
          to   { opacity:1;transform:scale(1.3); }
        }
        @keyframes floatBalloon {
          0%   { transform:translateY(65vh) translateX(0) rotate(0deg);opacity:0; }
          8%   { opacity:.9; }
          50%  { transform:translateY(10vh) translateX(var(--bx,15px)) rotate(6deg); }
          92%  { opacity:.7; }
          100% { transform:translateY(-22vh) translateX(0) rotate(-8deg);opacity:0; }
        }
        .flag-tri {
          transform-origin: top center;
          animation: flagSwing var(--sw,2.4s) ease-in-out infinite alternate;
          animation-delay: var(--sd,0s);
        }
        .star-dot {
          position:absolute;border-radius:50%;background:#fff;
          animation:twinkle var(--dur,2s) ease-in-out infinite alternate;
          animation-delay:var(--delay,0s);
        }
      `}</style>

      <section
        ref={heroRef}
        style={{
          position: "relative",
          height: "100vh",
          minHeight: 620,
          overflow: "hidden",
          perspective: "1200px",
          perspectiveOrigin: "50% 50%",
        }}
      >
        {/* ---- Layer 0: Sky ---- */}
        <div
          ref={el => addLayer(el, 0)}
          data-speed="0.05"
          style={{ ...baseLayer, zIndex: 0, background: "linear-gradient(180deg,#060E2B 0%,#0D1B4B 45%,#1F0D3A 100%)" }}
        />

        {/* ---- Layer 1: Stars ---- */}
        <div ref={el => addLayer(el, 1)} data-speed="0.12" style={{ ...baseLayer, zIndex: 1 }}>
          {STARS.map(s => (
            <div
              key={s.id}
              className="star-dot"
              style={{
                width: s.size, height: s.size,
                top: `${s.top}%`, left: `${s.left}%`,
                "--dur": `${s.dur}s`, "--delay": `${s.delay}s`,
                "--hi": s.hi, "--lo": s.lo,
              } as React.CSSProperties}
            />
          ))}
        </div>

        {/* ---- Layer 2: Moon ---- */}
        <div ref={el => addLayer(el, 2)} data-speed="0.22" style={{ ...baseLayer, zIndex: 2 }}>
          <div style={{
            position: "absolute", top: "9%", right: "11%",
            width: 90, height: 90, borderRadius: "50%",
            background: "radial-gradient(circle at 38% 38%,#FFF4B0,#F5C518 60%,#D4980A)",
            boxShadow: "inset -8px -8px 20px rgba(0,0,0,.25),0 0 0 2px rgba(245,197,24,.25),0 0 60px 20px rgba(245,197,24,.22),0 0 120px 40px rgba(245,197,24,.10)",
            animation: "moonPulse 4s ease-in-out infinite alternate",
          }}>
            {[{w:14,h:14,t:"22%",l:"55%"},{w:9,h:9,t:"48%",l:"35%"},{w:6,h:6,t:"65%",l:"62%"}].map((c,i)=>(
              <div key={i} style={{ position:"absolute",borderRadius:"50%",background:"rgba(0,0,0,.08)", width:c.w,height:c.h,top:c.t,left:c.l }} />
            ))}
          </div>
        </div>

        {/* ---- Layer 3: Distant hills ---- */}
        <div ref={el => addLayer(el, 3)} data-speed="0.30" style={{ ...baseLayer, zIndex: 3 }}>
          <svg viewBox="0 0 1440 500" preserveAspectRatio="none"
            style={{ position:"absolute",bottom:0,width:"100%",height:380 }}>
            <path d="M0,400 Q180,260 360,320 Q520,370 720,290 Q900,200 1080,270 Q1260,340 1440,280 L1440,500 L0,500Z" fill="#080F2A"/>
          </svg>
        </div>

        {/* ---- Layer 4: Buildings ---- */}
        <div ref={el => addLayer(el, 4)} data-speed="0.42" style={{ ...baseLayer, zIndex: 4 }}>
          <svg viewBox="0 0 1440 420" preserveAspectRatio="none"
            style={{ position:"absolute",bottom:0,width:"100%",height:320 }}>
            <path d="M0,380 Q80,330 160,360 L180,300 L200,320 L250,275 L270,300 L315,300 L315,360 Q380,340 450,365 L465,310 L480,330 L525,285 L545,310 L595,310 L595,365 Q660,348 730,365 L750,312 L768,330 L812,288 L830,312 L878,312 L878,365 Q950,350 1020,365 L1038,315 L1055,332 L1100,290 L1120,315 L1165,315 L1165,365 Q1260,348 1340,360 L1440,355 L1440,420 L0,420Z" fill="#131E45"/>
            {[[188,308],[256,283],[474,318],[530,293],[757,320],[818,296],[1044,323],[1106,298]].map(([x,y],i)=>(
              <rect key={i} x={x} y={y} width="9" height="9" rx="1" fill="#F5C518" opacity="0.8"/>
            ))}
            <rect x="0" y="400" width="1440" height="20" fill="#0D1840"/>
          </svg>
        </div>

        {/* ---- Layer 5: Bandeirinhas ---- */}
        <div ref={el => addLayer(el, 5)} data-speed="0.58" style={{ ...baseLayer, zIndex: 5 }}>
          {[
            { id: "flags1", top: "2%", flags: flags1, path: "M-20,18 Q360,56 720,22 Q1080,56 1460,18" },
            { id: "flags2", top: "11%", flags: flags2, path: "M-20,18 Q360,60 720,20 Q1080,60 1460,18" },
          ].map(row => (
            <div key={row.id} style={{ position:"absolute",width:"110%",left:"-5%",top:row.top }}>
              <svg viewBox="0 0 1440 90" preserveAspectRatio="none" style={{ height:90 }}>
                <path d={row.path} stroke="#5A2E10" strokeWidth="2.5" fill="none"/>
                {row.flags.map((f, i) => (
                  <polygon
                    key={i}
                    className="flag-tri"
                    points={`${f.x-13},${f.y-2} ${f.x+13},${f.y-2} ${f.x},${f.y+22}`}
                    fill={f.c}
                    opacity=".92"
                    style={{ "--sw": `${f.sw}s`, "--sd": `${f.sd}s` } as React.CSSProperties}
                  />
                ))}
              </svg>
            </div>
          ))}
        </div>

        {/* ---- Layer 6: Campfire ---- */}
        <div ref={el => addLayer(el, 6)} data-speed="0.65" style={{ ...baseLayer, zIndex: 6 }}>
          <div style={{
            position:"absolute", bottom:"14%", left:"50%", transform:"translateX(-50%)",
            filter:"drop-shadow(0 0 24px rgba(232,101,10,.7))",
          }}>
            {/* troncos */}
            <svg width="130" height="65" viewBox="0 0 130 65" style={{display:"block",margin:"0 auto"}}>
              <line x1="65" y1="8" x2="12" y2="60" stroke="#5A2A10" strokeWidth="9" strokeLinecap="round"/>
              <line x1="65" y1="8" x2="118" y2="60" stroke="#5A2A10" strokeWidth="9" strokeLinecap="round"/>
              <line x1="18" y1="55" x2="112" y2="55" stroke="#3D1A08" strokeWidth="7" strokeLinecap="round"/>
              <ellipse cx="65" cy="58" rx="44" ry="6" fill="#1A0900" opacity=".55"/>
              {[[40,52,"#E8650A","0.7s"],[65,50,"#F5C518","1.1s"],[90,53,"#E8650A","0.5s"],[55,54,"#F5C518","0.9s"],[78,51,"#E8650A","0.65s"]].map(([cx,cy,fill,ep],i)=>(
                <circle key={i} cx={cx as number} cy={cy as number} r={i===1?4:i===4?2.5:3} fill={fill as string}
                  style={{animation:`emberPulse ${ep} ease-in-out infinite alternate`}} />
              ))}
            </svg>
            {/* chamas */}
            <div style={{position:"relative",height:110,width:130,marginTop:-22}}>
              {[
                {cls:"flameA",w:58,h:95,bg:"linear-gradient(to top,#B84000 0%,#E8650A 40%,#F5C518 75%,rgba(255,255,200,0) 100%)",ml:-29,bot:8,op:.92},
                {cls:"flameB",w:40,h:70,bg:"linear-gradient(to top,#8B1A12 0%,#C0392B 45%,#E8650A 80%,rgba(255,180,0,0) 100%)",ml:-20,bot:8,op:.85,l:"28%"},
                {cls:"flameC",w:38,h:68,bg:"linear-gradient(to top,#8B1A12 0%,#C0392B 45%,#F5C518 80%,rgba(255,255,200,0) 100%)",ml:-19,bot:8,op:.85,l:"72%"},
                {cls:"flameD",w:24,h:50,bg:"linear-gradient(to top,#F5C518 0%,#FFFACD 55%,rgba(255,255,255,0) 100%)",ml:-12,bot:14,op:.95},
              ].map((f, i) => (
                <div key={i} style={{
                  position:"absolute",
                  width:f.w,height:f.h,
                  background:f.bg,
                  left:f.l ?? "50%",
                  marginLeft:f.ml,
                  bottom:f.bot,
                  opacity:f.op,
                  borderRadius:"50% 50% 28% 28%",
                  transformOrigin:"bottom center",
                  animation:`${f.cls} ${[".55s",".7s",".45s",".38s"][i]} ease-in-out infinite alternate`,
                }}/>
              ))}
              {/* smoke */}
              {[{w:28,sd:"2.8s",sdd:"0s",sx:"-18px",l:"42%",b:95},{w:22,sd:"3.4s",sdd:".7s",sx:"22px",l:"55%",b:92},{w:18,sd:"2.2s",sdd:"1.3s",sx:"8px",l:"48%",b:98}].map((s,i)=>(
                <div key={i} style={{
                  position:"absolute",width:s.w,height:s.w,left:s.l,bottom:s.b,
                  borderRadius:"50%",background:"rgba(200,200,220,.12)",
                  animation:`smokeDrift ${s.sd} ease-out infinite`,
                  animationDelay:s.sdd,
                  "--sx":s.sx,
                } as React.CSSProperties}/>
              ))}
            </div>
          </div>
        </div>

        {/* ---- Layer 7: Balloons ---- */}
        <div ref={el => addLayer(el, 7)} data-speed="0.75" style={{ ...baseLayer, zIndex: 7, pointerEvents:"none" }}>
          {balloons.map(b => (
            <div key={b.id} style={{
              position:"absolute",
              left:`${b.left}%`,
              opacity:0,
              animation:`floatBalloon ${b.dur}s ease-in-out infinite`,
              animationDelay:`${b.delay}s`,
              "--bx":`${b.bx}px`,
            } as React.CSSProperties}>
              <svg width="38" height="54" viewBox="0 0 38 54">
                <ellipse cx="19" cy="19" rx="16" ry="19" fill={b.color}/>
                <ellipse cx="13" cy="12" rx="6" ry="7" fill="rgba(255,255,255,.28)"/>
                <path d="M19,38 Q23,44 19,54" stroke="rgba(0,0,0,.3)" strokeWidth="1.6" fill="none"/>
                <polygon points="16,37 22,37 19,42" fill="rgba(0,0,0,.2)"/>
              </svg>
            </div>
          ))}
        </div>

        {/* ---- Hero text content ---- */}
        <div style={{
          position:"absolute",zIndex:10,width:"100%",
          textAlign:"center",padding:"0 20px",
          top:"50%",transform:"translateY(-50%)",
          pointerEvents:"none",
        }}>
          <div style={{
            display:"inline-block",background:"#C0392B",color:"#fff",
            fontFamily:"'Boogaloo',cursive",fontSize:"1rem",letterSpacing:"4px",
            textTransform:"uppercase",padding:"5px 22px",borderRadius:"30px",
            border:"2px dashed rgba(255,255,255,.45)",marginBottom:18,
            animation:"popIn .6s cubic-bezier(.175,.885,.32,1.275) both",
          }}>
            Você está convidado
          </div>
          <h1 style={{
            fontFamily:"'Boogaloo',cursive",
            fontSize:"clamp(3.5rem,10vw,8rem)",
            color:"#F5C518",lineHeight:1,
            textShadow:"3px 3px 0 #6B3A1F,6px 6px 0 rgba(0,0,0,.35),0 0 80px rgba(245,197,24,.25)",
            animation:"slideDown .8s cubic-bezier(.175,.885,.32,1.275) .2s both",
          }}>
            Festa Junina!
          </h1>
          <p style={{
            fontSize:"clamp(1.1rem,2.8vw,1.65rem)",color:"#FDF4E3",fontWeight:700,marginTop:14,
            textShadow:"2px 2px 8px rgba(0,0,0,.8)",
            animation:"slideDown .8s cubic-bezier(.175,.885,.32,1.275) .4s both",
          }}>
            Forró, comidas típicas e muita alegria
          </p>
          <div style={{
            marginTop:22,display:"flex",alignItems:"center",justifyContent:"center",
            gap:12,flexWrap:"wrap",animation:"fadeIn 1s ease .7s both",
          }}>
            {["Junho 2025","Arraiá da Turma","18h até a madrugada"].map(t=>(
              <span key={t} style={{
                fontFamily:"'Boogaloo',cursive",fontSize:"1.2rem",color:"#F5C518",
                background:"rgba(0,0,0,.42)",padding:"5px 16px",borderRadius:8,
                border:"1px dashed #F5C518",letterSpacing:".5px",
              }}>{t}</span>
            ))}
          </div>
          <a href="#inscricao" style={{
            pointerEvents:"auto",marginTop:38,display:"inline-block",background:"#C0392B",
            color:"#fff",fontFamily:"'Boogaloo',cursive",fontSize:"1.55rem",
            padding:"14px 44px",borderRadius:"50px",border:"none",cursor:"pointer",
            textDecoration:"none",
            boxShadow:"0 6px 0 #7B1F1A,0 12px 30px rgba(0,0,0,.4)",
            animation:"popIn .7s cubic-bezier(.175,.885,.32,1.275) 1.1s both",
          }}>
            Confirmar Presença!
          </a>
        </div>

        {/* ---- Scroll indicator ---- */}
        <div style={{
          position:"absolute",bottom:32,left:"50%",transform:"translateX(-50%)",
          zIndex:15,display:"flex",flexDirection:"column",alignItems:"center",
          gap:6,color:"rgba(255,255,255,.5)",fontSize:".75rem",
          letterSpacing:"2.5px",textTransform:"uppercase",
          animation:"bounce 2.2s ease-in-out infinite",
        }}>
          <div style={{width:18,height:10,borderRight:"2px solid #F5C518",borderBottom:"2px solid #F5C518",transform:"rotate(45deg)",marginTop:4}}/>
          <span>rolar</span>
        </div>
      </section>
    </>
  );
}
