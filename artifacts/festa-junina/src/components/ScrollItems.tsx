/**
 * Items section — CSS 3D cards that reveal on scroll.
 * No WebGL — all effects via CSS perspective + transforms.
 * The World3D canvas renders floating 3D objects in the background.
 */
import { useRef, useEffect, useState } from "react";

const items = [
  {
    title: "Milho Caramelizado",
    description:
      "Quentinho e dourado, o milho é o símbolo da colheita e da fartura da festa junina.",
    icon: (
      <svg viewBox="0 0 80 120" width="80" height="120" fill="none">
        <rect x="28" y="10" width="24" height="80" rx="12" fill="#F5C518"/>
        {[...Array(6)].map((_, row) =>
          [...Array(4)].map((_, col) => (
            <circle
              key={`${row}-${col}`}
              cx={32 + col * 6}
              cy={22 + row * 12}
              r="3.5"
              fill="#D4A010"
            />
          ))
        )}
        <path d="M28 90 Q20 100 18 112" stroke="#2E8B3A" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <path d="M52 90 Q60 100 62 112" stroke="#2E8B3A" strokeWidth="3" strokeLinecap="round" fill="none"/>
        <ellipse cx="40" cy="10" rx="12" ry="6" fill="#F0B800"/>
      </svg>
    ),
    color: "#F5C518",
    bg: "linear-gradient(135deg, #1A1000 0%, #2D1F00 100%)",
  },
  {
    title: "Sanfona",
    description:
      "O coração musical do forró. Nenhuma festa junina existe sem o som da sanfona animando a galera.",
    icon: (
      <svg viewBox="0 0 100 80" width="100" height="80" fill="none">
        <rect x="4" y="10" width="22" height="60" rx="4" fill="#1A2E6F"/>
        <rect x="74" y="10" width="22" height="60" rx="4" fill="#1A2E6F"/>
        {["#C0392B","#F5C518","#C0392B","#F5C518","#C0392B"].map((c, i) => (
          <rect key={i} x={28+i*9} y="12" width="7" height="56" rx="2" fill={c}/>
        ))}
        {[[8,22],[8,36],[8,50],[14,29],[14,43],[82,26],[82,40],[82,54]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="4" fill="#fff" opacity="0.85"/>
        ))}
      </svg>
    ),
    color: "#C0392B",
    bg: "linear-gradient(135deg, #1A0008 0%, #2D0010 100%)",
  },
  {
    title: "Balão de Festa",
    description:
      "Colorido e mágico, o balão junino sobe aos céus levando os nossos sonhos e alegrias.",
    icon: (
      <svg viewBox="0 0 80 120" width="80" height="120" fill="none">
        {["#C0392B","#F5C518","#2E8B3A","#E91E8C","#1A2E6F","#E8650A","#9B59B6","#16A085"].map((c,i)=>(
          <path key={i} d={`M40 55 L${40+32*Math.cos((i/8)*Math.PI*2-Math.PI/2)} ${55+38*Math.sin((i/8)*Math.PI*2-Math.PI/2)}`} stroke={c} strokeWidth="18" strokeOpacity="0.7"/>
        ))}
        <ellipse cx="40" cy="55" rx="38" ry="45" fill="#F5C518" opacity="0.15"/>
        <rect x="28" y="96" width="24" height="16" rx="4" fill="#8B5E3C"/>
        <line x1="32" y1="96" x2="25" y2="100" stroke="#5A3A1A" strokeWidth="1.5"/>
        <line x1="48" y1="96" x2="55" y2="100" stroke="#5A3A1A" strokeWidth="1.5"/>
        <ellipse cx="28" cy="38" rx="10" ry="12" fill="white" opacity="0.2"/>
      </svg>
    ),
    color: "#E91E8C",
    bg: "linear-gradient(135deg, #1A000D 0%, #2D0020 100%)",
  },
  {
    title: "Fogueira de São João",
    description:
      "Símbolo de São João, a fogueira aquece corpos e almas, reunindo as pessoas em torno da chama.",
    icon: (
      <svg viewBox="0 0 80 100" width="80" height="100" fill="none">
        <line x1="40" y1="30" x2="15" y2="75" stroke="#5A2A10" strokeWidth="8" strokeLinecap="round"/>
        <line x1="40" y1="30" x2="65" y2="75" stroke="#5A2A10" strokeWidth="8" strokeLinecap="round"/>
        <line x1="12" y1="70" x2="68" y2="70" stroke="#3D1A08" strokeWidth="7" strokeLinecap="round"/>
        <ellipse cx="40" cy="75" rx="22" ry="5" fill="#1A0900" opacity="0.6"/>
        {/* flames */}
        <path d="M40 65 Q32 48 38 30 Q34 42 30 38 Q28 50 35 55 Q30 45 32 35 Q24 50 26 62 Q22 54 24 44 Q16 55 20 68 Q20 60 28 56 Q28 68 40 72 Q52 68 52 56 Q60 60 60 68 Q64 55 56 44 Q58 54 56 62 Q58 50 50 35 Q52 45 47 55 Q54 50 50 38 Q46 42 42 30 Q48 48 40 65Z" fill="#F5C518" opacity="0.9"/>
        <path d="M40 62 Q34 50 37 38 Q36 46 32 44 Q31 53 37 58 Q32 50 33 42 Q28 53 30 62 Q28 56 31 48 Q26 55 28 64 Q34 62 40 68 Q46 62 52 64 Q54 55 49 48 Q52 56 50 62 Q52 53 47 42 Q48 50 43 58 Q49 53 46 44 Q43 46 43 38 Q46 50 40 62Z" fill="#E8650A" opacity="0.9"/>
        {/* embers */}
        {[[28,68],[40,66],[52,68],[35,64],[45,64]].map(([x,y],i)=>(
          <circle key={i} cx={x} cy={y} r="2.5" fill="#F5C518" opacity="0.8"/>
        ))}
      </svg>
    ),
    color: "#E8650A",
    bg: "linear-gradient(135deg, #1A0800 0%, #2D1200 100%)",
  },
];

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const obs = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [ref]);
  return visible;
}

function ItemCard({ item, idx }: { item: typeof items[0]; idx: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref as React.RefObject<HTMLElement>);
  const delay = idx * 120;

  return (
    <div
      ref={ref}
      style={{
        perspective: "900px",
        transform: visible
          ? `translateY(0) rotateY(0deg)`
          : `translateY(60px) rotateY(${idx % 2 === 0 ? 25 : -25}deg)`,
        opacity: visible ? 1 : 0,
        transition: `transform 0.8s cubic-bezier(.175,.885,.32,1.275) ${delay}ms, opacity 0.6s ease ${delay}ms`,
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 20,
          overflow: "hidden",
          boxShadow: "0 12px 40px rgba(0,0,0,.14)",
          borderTop: `6px solid ${item.color}`,
          transformStyle: "preserve-3d",
          transition: "transform 0.4s ease, box-shadow 0.4s ease",
          cursor: "default",
        }}
        onMouseEnter={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "translateY(-8px) rotateX(4deg) scale(1.02)";
          (e.currentTarget as HTMLDivElement).style.boxShadow = `0 24px 60px rgba(0,0,0,.20), 0 0 0 2px ${item.color}44`;
        }}
        onMouseLeave={(e) => {
          (e.currentTarget as HTMLDivElement).style.transform = "none";
          (e.currentTarget as HTMLDivElement).style.boxShadow = "0 12px 40px rgba(0,0,0,.14)";
        }}
      >
        {/* 3D Icon display area */}
        <div
          style={{
            height: 180,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: item.bg,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Glow circle */}
          <div
            style={{
              position: "absolute",
              width: 200,
              height: 200,
              borderRadius: "50%",
              background: `radial-gradient(circle, ${item.color}30 0%, transparent 70%)`,
              animation: "glowPulse 2.5s ease-in-out infinite",
            }}
          />
          {/* Animated icon */}
          <div
            style={{
              animation: `itemFloat${idx % 2 === 0 ? "A" : "B"} 3s ease-in-out infinite`,
              filter: `drop-shadow(0 0 12px ${item.color}88)`,
              position: "relative",
              zIndex: 1,
            }}
          >
            {item.icon}
          </div>
        </div>

        {/* Text */}
        <div style={{ padding: "20px 24px 26px" }}>
          <h3
            style={{
              fontFamily: "'Boogaloo', cursive",
              fontSize: "1.55rem",
              color: "#6B3A1F",
              marginBottom: 7,
            }}
          >
            {item.title}
          </h3>
          <p style={{ color: "#666", fontSize: "0.93rem", lineHeight: 1.55 }}>
            {item.description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ScrollItems() {
  const headRef = useRef<HTMLDivElement>(null);
  const headVisible = useInView(headRef as React.RefObject<HTMLElement>);

  return (
    <section
      id="magia"
      style={{
        position: "relative",
        zIndex: 2,
        background: "rgba(253,244,227,0.94)",
        backdropFilter: "blur(2px)",
        padding: "90px 20px 110px",
        overflow: "hidden",
      }}
    >
      {/* Inline keyframes + responsive grid */}
      <style>{`
        .items-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 28px;
          max-width: 1100px;
          margin: 0 auto;
        }
        @media (max-width: 600px) {
          .items-grid { grid-template-columns: 1fr; }
        }
        @keyframes glowPulse {
          0%,100% { transform: scale(1); opacity: 0.6; }
          50%      { transform: scale(1.3); opacity: 1; }
        }
        @keyframes itemFloatA {
          0%,100% { transform: translateY(0) rotate(-3deg) scale(1); }
          50%      { transform: translateY(-12px) rotate(3deg) scale(1.05); }
        }
        @keyframes itemFloatB {
          0%,100% { transform: translateY(0) rotate(3deg) scale(1); }
          50%      { transform: translateY(-10px) rotate(-3deg) scale(1.04); }
        }
      `}</style>

      {/* Heading */}
      <div
        ref={headRef}
        style={{
          textAlign: "center",
          marginBottom: 60,
          transform: headVisible ? "translateY(0)" : "translateY(40px)",
          opacity: headVisible ? 1 : 0,
          transition: "transform 0.7s ease, opacity 0.6s ease",
        }}
      >
        <h2
          style={{
            fontFamily: "'Boogaloo', cursive",
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            color: "#6B3A1F",
            lineHeight: 1.2,
          }}
        >
          A Magia da Festa
          <span
            style={{
              display: "block",
              fontFamily: "'Nunito', sans-serif",
              fontWeight: 700,
              fontSize: "0.5em",
              color: "#999",
              marginTop: 6,
              textTransform: "none",
            }}
          >
            O espírito junino em 3D
          </span>
        </h2>
        <div
          style={{
            width: 80,
            height: 5,
            background: "#F5C518",
            borderRadius: 3,
            margin: "12px auto 0",
          }}
        />
      </div>

      {/* Grid — 2 columns on desktop, 1 on mobile (via .items-grid CSS class above) */}
      <div className="items-grid">
        {items.map((item, i) => (
          <ItemCard key={i} item={item} idx={i} />
        ))}
      </div>
    </section>
  );
}
