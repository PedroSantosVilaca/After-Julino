import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabase";

type Guest = { id: string; nome: string; item: string; cor: string };

const CORES = [
  "#E91E8C",
  "#C0392B",
  "#2E8B3A",
  "#E8650A",
  "#0D1B4B",
  "#9B59B6",
  "#16A085",
  "#D4AC0D",
];

function getColor(idx: number) {
  return CORES[idx % CORES.length];
}

function initials(nome: string) {
  return (
    nome
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0] || "")
      .join("")
      .toUpperCase() || "?"
  );
}

const FOOD_GROUPS = [
  {
    label: "🌽 Milho e derivados",
    options: [
      "Milho cozido",
      "Curau",
      "Pamonha",
      "Suco de milho",
      "Bolo de milho",
      "Cuscuz",
      "Creme de milho",
      "Pipoca",
    ],
  },
  {
    label: "🍬 Doces tradicionais",
    options: [
      "Paçoca",
      "Pé de moleque",
      "Cocada",
      "Maçã do amor",
      "Arroz doce",
      "Canjica",
      "Doce de abóbora",
      "Doce de batata-doce",
      "Maria-mole",
      "Queijadinha",
      "Suspiro",
      "Brigadeiro",
      "Beijinho",
    ],
  },
  {
    label: "🎂 Bolos",
    options: [
      "Bolo de fubá",
      "Bolo de cenoura",
      "Bolo de aipim/macaxeira",
      "Bolo de coco",
      "Bolo de chocolate",
      "Bolo de amendoim",
      "Bolo simples caseiro",
    ],
  },
  {
    label: "🍢 Salgados e pratos quentes",
    options: [
      "Cachorro-quente",
      "Cuscuz paulista",
      "Pastel",
      "Espetinhos",
      "Mini sanduíches",
      "Pão com pernil",
      "Torta salgada",
      "Escondidinho",
      "Vaca atolada",
    ],
  },
  {
    label: "🌡️ Caldos",
    options: [
      "Caldo verde",
      "Caldo de mandioca",
      "Caldo de feijão",
      "Caldo de kenga",
      "Caldo de carne seca",
    ],
  },
  {
    label: "🥜 Petiscos",
    options: [
      "Amendoim temperado",
      "Torrone",
      "Batata chips",
      "Torresmo",
      "Queijo coalho",
      "Salaminho",
      "Mini salgados",
    ],
  },
  {
    label: "🥤 Bebidas",
    options: [
      "Quentão",
      "Vinho quente",
      "Chá",
      "Chocolate quente",
      "Refrigerante",
      "Água",
      "Sucos variados",
    ],
  },
];

function ConfettiPiece({ x, color }: { x: number; color: string }) {
  return (
    <div
      style={{
        position: "fixed",
        top: "50%",
        left: x + "%",
        width: 8,
        height: 8,
        background: color,
        borderRadius: 2,
        pointerEvents: "none",
        zIndex: 9999,
        animation: "confettiFall 1.2s ease-out forwards",
      }}
    />
  );
}

export default function GuestForm() {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [nome, setNome] = useState("");
  const [item, setItem] = useState("");
  const [nomeError, setNomeError] = useState(false);
  const [itemError, setItemError] = useState(false);
  const [toast, setToast] = useState("");
  const [confetti, setConfetti] = useState<{ x: number; color: string }[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --- Buscar convidados do Supabase ---
  useEffect(() => {
    fetchGuests();

    // Atualização em tempo real: qualquer mudança na tabela atualiza a lista
    const channel = supabase
      .channel("guests-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "guests" },
        () => fetchGuests(),
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchGuests() {
    const { data, error } = await supabase
      .from("guests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Erro ao buscar convidados:", error.message);
    } else {
      // Garante que cada convidado tem uma cor (compatibilidade com registros antigos)
      const withColors = (data ?? []).map((g, i) => ({
        ...g,
        cor: g.cor ?? getColor(i),
      }));
      setGuests(withColors);
    }
    setLoading(false);
  }

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 3200);
  }

  function fireConfetti() {
    const pieces = Array.from({ length: 18 }).map((_, i) => ({
      x: 8 + Math.random() * 84,
      color: CORES[i % CORES.length],
    }));
    setConfetti(pieces);
    setTimeout(() => setConfetti([]), 1500);
  }

  // --- Salvar novo convidado no Supabase ---
  async function confirm() {
    let valid = true;
    if (!nome.trim()) {
      setNomeError(true);
      valid = false;
    } else setNomeError(false);
    if (!item) {
      setItemError(true);
      valid = false;
    } else setItemError(false);
    if (!valid) return;

    setSaving(true);

    const novaCor = getColor(guests.length);
    const { error } = await supabase
      .from("guests")
      .insert([{ nome: nome.trim(), item, cor: novaCor }]);

    setSaving(false);

    if (error) {
      showToast("Erro ao salvar. Tente novamente! 😢");
      console.error("Erro ao inserir convidado:", error.message);
      return;
    }

    setNome("");
    setItem("");
    fireConfetti();
    showToast(`${nome.trim()} confirmado(a)! Vai ser incrível! 🎉`);
    await fetchGuests();
    // fetchGuests() é chamado automaticamente pelo canal realtime
  }

  // --- Remover convidado do Supabase ---
  async function remove(id: string) {
    const { error } = await supabase.from("guests").delete().eq("id", id);

    if (error) {
      console.error("Erro ao remover convidado:", error.message);
    }
    // fetchGuests() é chamado automaticamente pelo canal realtime
  }

  const inputStyle = (err: boolean): React.CSSProperties => ({
    width: "100%",
    padding: "14px 18px",
    border: `2px solid ${err ? "#C0392B" : "#e0d5c8"}`,
    borderRadius: 12,
    fontSize: "1.05rem",
    fontFamily: "'Nunito', sans-serif",
    color: "#333",
    background: "#FEFCF9",
    outline: "none",
    boxSizing: "border-box",
    boxShadow: err ? "0 0 0 4px rgba(192,57,43,.15)" : "none",
    transition: "border-color .2s, box-shadow .2s",
  });

  const labelStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontWeight: 800,
    fontSize: ".88rem",
    color: "#6B3A1F",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  };

  return (
    <section
      id="inscricao"
      style={{
        background: "#FDF4E3",
        padding: "90px 20px 110px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {confetti.map((c, i) => (
        <ConfettiPiece key={i} x={c.x} color={c.color} />
      ))}

      {/* Heading */}
      <div style={{ textAlign: "center", marginBottom: 50 }}>
        <h2
          style={{
            fontFamily: "'Boogaloo',cursive",
            fontSize: "clamp(2rem,5vw,3.5rem)",
            color: "#6B3A1F",
            lineHeight: 1.2,
            display: "inline-block",
          }}
        >
          Vou Aparecer!
          <div
            style={{
              display: "block",
              fontFamily: "'Nunito',sans-serif",
              fontWeight: 700,
              fontSize: "0.55em",
              color: "#999",
              marginTop: 6,
            }}
          >
            O que você vai trazer pra festa?
          </div>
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

      {/* Form card */}
      <div style={{ maxWidth: 600, margin: "0 auto" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: 20,
            padding: "44px",
            boxShadow:
              "0 10px 40px rgba(0,0,0,.10), 0 0 0 4px #F5C518, 0 0 0 8px #C0392B",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* top stripe */}
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 6,
              background:
                "repeating-linear-gradient(90deg,#C0392B 0 40px,#F5C518 40px 80px,#2E8B3A 80px 120px,#0D1B4B 120px 160px)",
            }}
          />

          {/* Name */}
          <div style={{ marginBottom: 24 }}>
            <label style={labelStyle}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.58-7 8-7s8 3 8 7" />
              </svg>
              Seu nome
            </label>
            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && confirm()}
              placeholder="Ex: Lucas Silva"
              maxLength={50}
              style={inputStyle(nomeError)}
            />
          </div>

          {/* Food picker */}
          <div style={{ marginBottom: 28 }}>
            <label style={labelStyle}>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              >
                <path d="M6 2l1.5 5h9L18 2" />
                <rect x="3" y="7" width="18" height="13" rx="2" />
                <path d="M12 11v5M9 13h6" />
              </svg>
              O que você vai trazer?
            </label>

            <div style={{ position: "relative" }}>
              <select
                value={item}
                onChange={(e) => setItem(e.target.value)}
                style={{
                  ...inputStyle(itemError),
                  appearance: "none",
                  WebkitAppearance: "none",
                  cursor: "pointer",
                  paddingRight: 44,
                  color: item ? "#333" : "#aaa",
                }}
              >
                <option value="" disabled>
                  Escolha um item…
                </option>
                {FOOD_GROUPS.map((g) => (
                  <optgroup key={g.label} label={g.label}>
                    {g.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              {/* Custom chevron */}
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#6B3A1F"
                strokeWidth="2.5"
                strokeLinecap="round"
                style={{
                  position: "absolute",
                  right: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  pointerEvents: "none",
                }}
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </div>

            {itemError && (
              <p
                style={{
                  color: "#C0392B",
                  fontSize: ".82rem",
                  marginTop: 6,
                  fontWeight: 700,
                }}
              >
                Escolha o que você vai trazer!
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            onClick={confirm}
            disabled={saving}
            style={{
              width: "100%",
              padding: 16,
              background: saving ? "#aaa" : "#C0392B",
              color: "#fff",
              fontFamily: "'Boogaloo',cursive",
              fontSize: "1.5rem",
              letterSpacing: 1,
              border: "none",
              borderRadius: 12,
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: saving ? "0 5px 0 #888" : "0 5px 0 #8B1A12",
              transition: "transform .15s, box-shadow .15s",
            }}
            onMouseEnter={(e) => {
              if (saving) return;
              (e.currentTarget as HTMLButtonElement).style.transform =
                "translateY(-2px)";
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                "0 7px 0 #8B1A12";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.transform = "none";
              (e.currentTarget as HTMLButtonElement).style.boxShadow =
                "0 5px 0 #8B1A12";
            }}
          >
            {saving ? "Salvando..." : "Confirmar Presença!"}
          </button>
        </div>
      </div>

      {/* Guest list */}
      <div style={{ maxWidth: 720, margin: "60px auto 0" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 24,
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <h3
            style={{
              fontFamily: "'Boogaloo',cursive",
              fontSize: "2rem",
              color: "#6B3A1F",
            }}
          >
            Quem já confirmou
          </h3>
          <span
            style={{
              background: "#2E8B3A",
              color: "#fff",
              fontFamily: "'Boogaloo',cursive",
              fontSize: "1.1rem",
              padding: "4px 18px",
              borderRadius: 20,
            }}
          >
            {guests.length} confirmado{guests.length !== 1 ? "s" : ""}
          </span>
        </div>

        {loading ? (
          <div
            style={{
              textAlign: "center",
              padding: "50px 20px",
              color: "#aaa",
              fontFamily: "'Nunito',sans-serif",
            }}
          >
            Carregando convidados...
          </div>
        ) : guests.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "50px 20px",
              background: "#fff",
              borderRadius: 16,
              border: "2px dashed #ddd",
              color: "#aaa",
            }}
          >
            <svg
              width="52"
              height="52"
              viewBox="0 0 52 52"
              fill="none"
              style={{ display: "block", margin: "0 auto 12px", opacity: 0.4 }}
            >
              <circle cx="26" cy="26" r="24" stroke="#ccc" strokeWidth="3" />
              <path
                d="M16 26h20M26 16v20"
                stroke="#ccc"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <p>Seja o primeiro a confirmar presença!</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {guests.map((g) => (
              <div
                key={g.id}
                style={{
                  background: "#fff",
                  borderRadius: 14,
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  boxShadow: "0 3px 12px rgba(0,0,0,.07)",
                  borderLeft: `5px solid ${g.cor}`,
                  animation:
                    "slideIn .4s cubic-bezier(.175,.885,.32,1.275) both",
                  transition: "transform .2s, box-shadow .2s",
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: "50%",
                    background: g.cor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Boogaloo',cursive",
                    fontSize: "1.3rem",
                    color: "#fff",
                    flexShrink: 0,
                    textShadow: "1px 1px 2px rgba(0,0,0,.3)",
                  }}
                >
                  {initials(g.nome)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontWeight: 800,
                      fontSize: "1.05rem",
                      color: "#333",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {g.nome}
                  </div>
                  <div
                    style={{
                      fontSize: ".9rem",
                      color: "#777",
                      marginTop: 2,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Vai trazer:{" "}
                    <strong style={{ color: g.cor }}>{g.item}</strong>
                  </div>
                </div>
                <button
                  onClick={() => remove(g.id)}
                  style={{
                    background: "none",
                    border: "2px solid #e0d5c8",
                    color: "#bbb",
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    cursor: "pointer",
                    fontSize: "1.1rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition:
                      "background .2s, border-color .2s, color .2s, transform .2s",
                  }}
                  onMouseEnter={(e) => {
                    const b = e.currentTarget;
                    b.style.background = "#C0392B";
                    b.style.borderColor = "#C0392B";
                    b.style.color = "#fff";
                    b.style.transform = "scale(1.15) rotate(10deg)";
                  }}
                  onMouseLeave={(e) => {
                    const b = e.currentTarget;
                    b.style.background = "none";
                    b.style.borderColor = "#e0d5c8";
                    b.style.color = "#bbb";
                    b.style.transform = "none";
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 30,
            left: "50%",
            transform: "translateX(-50%)",
            background: "#2E8B3A",
            color: "#fff",
            fontFamily: "'Boogaloo',cursive",
            fontSize: "1.2rem",
            padding: "14px 30px",
            borderRadius: 50,
            boxShadow: "0 8px 30px rgba(0,0,0,.25)",
            zIndex: 9999,
            whiteSpace: "nowrap",
            animation: "popIn .4s cubic-bezier(.175,.885,.32,1.275) both",
          }}
        >
          {toast}
        </div>
      )}
    </section>
  );
}
