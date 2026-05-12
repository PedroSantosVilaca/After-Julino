import HeroParallax from "@/components/HeroParallax";
import FlyingHat from "@/components/FlyingHatCSS";
import ScrollItems from "@/components/ScrollItems";
import GuestForm from "@/components/GuestForm";

export default function Home() {
  return (
    <div style={{ background: "#FDF4E3", overflowX: "hidden" }}>
      <FlyingHat />
      <HeroParallax />
      <ScrollItems />
      <GuestForm />
      <footer
        style={{
          position: "relative",
          zIndex: 2,
          background: "#6B3A1F",
          padding: "34px 20px",
          textAlign: "center",
          fontFamily: "'Boogaloo', cursive",
          fontSize: "1.2rem",
          color: "#F5C518",
          letterSpacing: "2px",
        }}
      >
        Festa Junina 2025 — Vem dançar forró!
      </footer>
    </div>
  );
}
