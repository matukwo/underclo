"use client";
import { useState, useEffect, useRef } from "react";

// ─── Radar Chart Component ───────────────────────────────────────────────────
function RadarChart({ data, size = 220 }) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.38;
  const levels = 5;
  const axes = data.map((d, i) => {
    const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
    return { ...d, angle };
  });

  const getCoords = (angle, r) => ({
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  });

  const gridPolygons = Array.from({ length: levels }, (_, lvl) => {
    const r = (radius / levels) * (lvl + 1);
    return axes.map((a) => getCoords(a.angle, r)).map(p => `${p.x},${p.y}`).join(" ");
  });

  const dataPolygon = axes.map((a) => {
    const r = (a.value / 10) * radius;
    const p = getCoords(a.angle, r);
    return `${p.x},${p.y}`;
  }).join(" ");

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a1a1a" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#1a1a1a" stopOpacity="0.15" />
        </radialGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {gridPolygons.map((pts, i) => (
        <polygon key={i} points={pts}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      ))}

      {axes.map((a, i) => {
        const end = getCoords(a.angle, radius);
        return <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y}
          stroke="rgba(255,255,255,0.1)" strokeWidth="1" />;
      })}

      <polygon points={dataPolygon}
        fill="url(#radarFill)" stroke="rgba(255,255,255,0.7)"
        strokeWidth="1.5" filter="url(#glow)" />

      {axes.map((a, i) => {
        const r = (a.value / 10) * radius;
        const p = getCoords(a.angle, r);
        return <circle key={i} cx={p.x} cy={p.y} r="3"
          fill="white" filter="url(#glow)" />;
      })}

      {axes.map((a, i) => {
        const labelR = radius + 22;
        const p = getCoords(a.angle, labelR);
        return (
          <text key={i} x={p.x} y={p.y}
            textAnchor="middle" dominantBaseline="middle"
            fontSize="9" fill="rgba(255,255,255,0.55)"
            fontFamily="'DM Sans', sans-serif" letterSpacing="0.08em"
            style={{ textTransform: "uppercase" }}>
            {a.label}
          </text>
        );
      })}
    </svg>
  );
}

// ─── Star Rating ─────────────────────────────────────────────────────────────
function Stars({ rating }) {
  return (
    <div style={{ display: "flex", gap: "3px" }}>
      {[1, 2, 3, 4, 5].map((s) => (
        <svg key={s} width="13" height="13" viewBox="0 0 24 24">
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
            fill={s <= Math.round(rating) ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.15)"}
            stroke="none" />
        </svg>
      ))}
    </div>
  );
}

// ─── Brand Card ──────────────────────────────────────────────────────────────
function BrandCard({ brand, onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => onClick(brand)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: hovered ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)",
        border: `1px solid ${hovered ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.09)"}`,
        borderRadius: "2px",
        padding: "0",
        cursor: "pointer",
        transition: "all 0.35s cubic-bezier(0.23, 1, 0.32, 1)",
        transform: hovered ? "translateY(-4px)" : "translateY(0)",
        backdropFilter: "blur(12px)",
        overflow: "hidden",
      }}
    >
      <div style={{
        height: "180px",
        background: brand.gradient,
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", inset: 0,
          background: "linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.5) 100%)"
        }} />
        <div style={{
          position: "absolute", top: "12px", left: "12px",
          background: "rgba(0,0,0,0.45)", backdropFilter: "blur(8px)",
          padding: "3px 8px", borderRadius: "1px",
          fontSize: "9px", letterSpacing: "0.15em", color: "rgba(255,255,255,0.7)",
          fontFamily: "'DM Sans', sans-serif", textTransform: "uppercase"
        }}>
          {brand.origin}
        </div>
        <div style={{
          position: "absolute", bottom: "14px", left: "14px",
          fontSize: "18px", fontFamily: "'Cormorant Garamond', serif",
          fontWeight: "600", color: "white", letterSpacing: "0.05em"
        }}>
          {brand.name}
        </div>
      </div>

      <div style={{ padding: "14px 16px 16px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
          <Stars rating={brand.rating} />
          <span style={{ fontSize: "10px", color: "rgba(255,255,255,0.35)",
            fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.08em" }}>
            {brand.reviews} reseñas
          </span>
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {brand.tags.map(t => (
            <span key={t} style={{
              fontSize: "8px", letterSpacing: "0.12em", textTransform: "uppercase",
              color: "rgba(255,255,255,0.45)", background: "rgba(255,255,255,0.06)",
              padding: "3px 7px", borderRadius: "1px",
              fontFamily: "'DM Sans', sans-serif"
            }}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Brand Detail Modal ───────────────────────────────────────────────────────
function BrandModal({ brand, onClose }) {
  useEffect(() => {
    const handler = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  if (!brand) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 100,
        background: "rgba(0,0,0,0.75)", backdropFilter: "blur(16px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "20px",
        animation: "fadeIn 0.25s ease",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "rgba(14,14,14,0.96)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: "3px",
          maxWidth: "780px", width: "100%",
          maxHeight: "90vh", overflowY: "auto",
          animation: "slideUp 0.3s cubic-bezier(0.23, 1, 0.32, 1)",
        }}
      >
        <div style={{
          height: "220px", background: brand.gradient, position: "relative"
        }}>
          <div style={{
            position: "absolute", inset: 0,
            background: "linear-gradient(to bottom, transparent 30%, rgba(14,14,14,0.95) 100%)"
          }} />
          <button onClick={onClose} style={{
            position: "absolute", top: "16px", right: "16px",
            background: "rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.15)",
            borderRadius: "1px", color: "rgba(255,255,255,0.7)",
            width: "32px", height: "32px", cursor: "pointer", fontSize: "16px",
            display: "flex", alignItems: "center", justifyContent: "center",
            backdropFilter: "blur(8px)"
          }}>×</button>
          <div style={{ position: "absolute", bottom: "20px", left: "28px" }}>
            <div style={{
              fontSize: "9px", letterSpacing: "0.18em", color: "rgba(255,255,255,0.5)",
              textTransform: "uppercase", fontFamily: "'DM Sans', sans-serif",
              marginBottom: "6px"
            }}>{brand.origin} · Est. {brand.year}</div>
            <div style={{
              fontSize: "32px", fontFamily: "'Cormorant Garamond', serif",
              fontWeight: "700", color: "white", letterSpacing: "0.04em"
            }}>{brand.name}</div>
          </div>
        </div>

        <div style={{ padding: "28px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "32px" }}>
          <div>
            <div style={{ marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "6px" }}>
                <Stars rating={brand.rating} />
                <span style={{
                  fontSize: "22px", fontFamily: "'Cormorant Garamond', serif",
                  fontWeight: "600", color: "white"
                }}>{brand.rating}</span>
              </div>
              <div style={{ fontSize: "11px", color: "rgba(255,255,255,0.35)",
                fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.06em" }}>
                Basado en {brand.reviews} reseñas de la comunidad
              </div>
            </div>

            <p style={{
              fontSize: "13px", lineHeight: "1.75", color: "rgba(255,255,255,0.6)",
              fontFamily: "'DM Sans', sans-serif", marginBottom: "20px"
            }}>{brand.description}</p>

            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {brand.tags.map(t => (
                <span key={t} style={{
                  fontSize: "9px", letterSpacing: "0.12em", textTransform: "uppercase",
                  color: "rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.07)",
                  padding: "4px 9px", borderRadius: "1px",
                  fontFamily: "'DM Sans', sans-serif",
                  border: "1px solid rgba(255,255,255,0.08)"
                }}>{t}</span>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{
              fontSize: "9px", letterSpacing: "0.18em", textTransform: "uppercase",
              color: "rgba(255,255,255,0.35)", fontFamily: "'DM Sans', sans-serif",
              marginBottom: "8px"
            }}>Veredicto de la Comunidad</div>
            <RadarChart data={brand.radar} size={200} />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Animated Silk Background ─────────────────────────────────────────────────
function SilkBackground() {
  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 0, overflow: "hidden",
      background: "#080808",
    }}>
      {[
        { size: 900, x: "10%", y: "5%", color: "rgba(200,195,190,0.06)", dur: "18s", delay: "0s" },
        { size: 700, x: "65%", y: "15%", color: "rgba(180,175,170,0.05)", dur: "22s", delay: "-6s" },
        { size: 800, x: "40%", y: "55%", color: "rgba(210,205,200,0.055)", dur: "26s", delay: "-12s" },
        { size: 600, x: "80%", y: "70%", color: "rgba(190,188,185,0.04)", dur: "20s", delay: "-3s" },
        { size: 500, x: "5%", y: "75%", color: "rgba(220,215,210,0.045)", dur: "24s", delay: "-9s" },
      ].map((b, i) => (
        <div key={i} style={{
          position: "absolute",
          width: `${b.size}px`, height: `${b.size}px`,
          left: b.x, top: b.y,
          borderRadius: "50%",
          background: `radial-gradient(circle at center, ${b.color}, transparent 70%)`,
          filter: "blur(80px)",
          animation: `silkFloat ${b.dur} ease-in-out infinite`,
          animationDelay: b.delay,
          transform: "translate(-50%, -50%)",
        }} />
      ))}

      <div style={{
        position: "absolute", inset: 0,
        backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E\")",
        backgroundRepeat: "repeat",
        backgroundSize: "256px 256px",
        opacity: 0.6,
      }} />

      <style>{`
        @keyframes silkFloat {
          0%, 100% { transform: translate(-50%, -50%) scale(1) rotate(0deg); }
          33%  { transform: translate(-48%, -53%) scale(1.07) rotate(3deg); }
          66%  { transform: translate(-52%, -47%) scale(0.95) rotate(-2deg); }
        }
      `}</style>
    </div>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────
const BRANDS = [
  {
    id: 1, name: "ARCHIVE DIVISION", origin: "Tokyo, JP", year: "2018",
    rating: 4.6, reviews: 312,
    tags: ["archive", "avant-garde", "deconstructed"],
    gradient: "linear-gradient(135deg, #1a1a1a 0%, #2d2420 50%, #1a1a1a 100%)",
    description: "Colectivo de diseño de Tokyo que reinterpreta el vestuario de archivo a través de técnicas de deconstrucción textil. Piezas de edición limitada con distressing artesanal y acabados irregulares intencionados.",
    radar: [
      { label: "Precio", value: 3.5 },
      { label: "Calidad", value: 9.0 },
      { label: "Durabilidad", value: 8.0 },
      { label: "Ajuste", value: 7.5 },
      { label: "Diseño", value: 9.5 },
    ],
  },
  {
    id: 2, name: "COLDFORM", origin: "Berlin, DE", year: "2020",
    rating: 4.2, reviews: 187,
    tags: ["techwear", "functional", "modular"],
    gradient: "linear-gradient(135deg, #111318 0%, #1a1f2a 50%, #0d1015 100%)",
    description: "Marca berlinesa especializada en prendas técnicas con enfoque modular. Sus jackets de nylon ripstop han ganado culto entre entusiastas del techwear por su funcionalidad sin sacrificar la estética.",
    radar: [
      { label: "Precio", value: 4.0 },
      { label: "Calidad", value: 8.5 },
      { label: "Durabilidad", value: 9.5 },
      { label: "Ajuste", value: 8.0 },
      { label: "Diseño", value: 8.0 },
    ],
  },
  {
    id: 3, name: "GORPHAUS", origin: "Portland, US", year: "2019",
    rating: 4.4, reviews: 253,
    tags: ["gorpcore", "outdoor", "utilitarian"],
    gradient: "linear-gradient(135deg, #141a10 0%, #1f2a18 50%, #111510 100%)",
    description: "La referencia americana del gorpcore. Fleece de peso 400g en colorways tierra, pantalones cargo con tejido ripstop Cordura y una filosofía de diseño que prioriza el uso real sobre la estética.",
    radar: [
      { label: "Precio", value: 6.5 },
      { label: "Calidad", value: 8.0 },
      { label: "Durabilidad", value: 9.0 },
      { label: "Ajuste", value: 7.0 },
      { label: "Diseño", value: 7.5 },
    ],
  },
  {
    id: 4, name: "MURKWEAR", origin: "London, UK", year: "2021",
    rating: 4.8, reviews: 98,
    tags: ["streetwear", "UK underground", "graphic"],
    gradient: "linear-gradient(135deg, #1a1015 0%, #25152a 50%, #150d18 100%)",
    description: "Una de las marcas más excitantes del underground londinense. Gráficos densos con referencias a la cultura rave de los 90, hoodies oversized de 500gsm y drops semanales que se agotan en minutos.",
    radar: [
      { label: "Precio", value: 7.0 },
      { label: "Calidad", value: 9.5 },
      { label: "Durabilidad", value: 8.5 },
      { label: "Ajuste", value: 9.0 },
      { label: "Diseño", value: 9.5 },
    ],
  },
  {
    id: 5, name: "VESTRY", origin: "Seoul, KR", year: "2017",
    rating: 4.3, reviews: 441,
    tags: ["workwear", "tailoring", "korean"],
    gradient: "linear-gradient(135deg, #181510 0%, #251e14 50%, #141210 100%)",
    description: "Fusion coreana de workwear americano y sastrería italiana. Sus pantalones carpenter en drill de algodón pesado y sus blazers deconstruidos han definido una estética propia reconocible al instante.",
    radar: [
      { label: "Precio", value: 5.5 },
      { label: "Calidad", value: 8.5 },
      { label: "Durabilidad", value: 8.0 },
      { label: "Ajuste", value: 9.0 },
      { label: "Diseño", value: 8.5 },
    ],
  },
  {
    id: 6, name: "NULL OBJECTS", origin: "Paris, FR", year: "2022",
    rating: 4.0, reviews: 64,
    tags: ["conceptual", "wearable art", "limited"],
    gradient: "linear-gradient(135deg, #121212 0%, #1a1a1a 50%, #0e0e0e 100%)",
    description: "Proyecto parisino en la intersección entre arte conceptual y moda. Cada colección explora un único concepto filosófico traducido a prendas. Producciones de menos de 50 unidades por pieza.",
    radar: [
      { label: "Precio", value: 2.0 },
      { label: "Calidad", value: 9.0 },
      { label: "Durabilidad", value: 6.5 },
      { label: "Ajuste", value: 7.0 },
      { label: "Diseño", value: 10.0 },
    ],
  },
];

const SUGGESTIONS = ["gorpcore", "archive fashion", "techwear", "workwear", "streetwear underground", "deconstructed", "japanese denim", "functional wear"];
const FILTERS = ["Todo", "Archive", "Techwear", "Gorpcore", "Streetwear", "Conceptual"];

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function Underclo() {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("Todo");
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [suggIdx, setSuggIdx] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const iv = setInterval(() => setSuggIdx(i => (i + 1) % SUGGESTIONS.length), 2800);
    return () => clearInterval(iv);
  }, []);

  const filtered = BRANDS.filter(b => {
    const matchQuery = query === "" || b.name.toLowerCase().includes(query.toLowerCase()) ||
      b.tags.some(t => t.toLowerCase().includes(query.toLowerCase()));
    const matchFilter = activeFilter === "Todo" || b.tags.some(t =>
      t.toLowerCase().includes(activeFilter.toLowerCase()));
    return matchQuery && matchFilter;
  });

  return (
    <div style={{ minHeight: "100vh", position: "relative", fontFamily: "'DM Sans', sans-serif" }}>
      <SilkBackground />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 2px; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .brand-grid { 
          display: grid; 
          grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
          gap: 16px;
        }
      `}</style>

      <div style={{ position: "relative", zIndex: 1 }}>

        <nav style={{
          position: "sticky", top: 0, zIndex: 50,
          backdropFilter: "blur(20px)", WebkitBackdropFilter: "blur(20px)",
          background: "rgba(8,8,8,0.7)",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "0 32px", height: "56px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{
            fontSize: "17px", letterSpacing: "0.28em", fontWeight: "600",
            color: "rgba(255,255,255,0.9)", textTransform: "uppercase",
            fontFamily: "'Cormorant Garamond', serif",
          }}>UNDERCLO</div>
          <div style={{ display: "flex", gap: "20px", alignItems: "center" }}>
            {["Directorio", "Drops", "Comunidad"].map(item => (
              <span key={item} style={{
                fontSize: "10px", letterSpacing: "0.14em", color: "rgba(255,255,255,0.4)",
                cursor: "pointer", textTransform: "uppercase",
              }}>{item}</span>
            ))}
            <div style={{
              width: "30px", height: "30px",
              border: "1px solid rgba(255,255,255,0.12)", borderRadius: "1px",
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1.5">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
            </div>
          </div>
        </nav>

        <div style={{
          textAlign: "center", padding: "80px 32px 60px",
          animation: mounted ? "fadeUp 1s ease both" : "none",
        }}>
          <div style={{ marginBottom: "28px", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <div style={{
              width: "56px", height: "1px",
              background: "linear-gradient(to right, transparent, rgba(255,255,255,0.25), transparent)",
            }} />
            <div style={{
              padding: "0 20px",
              fontSize: "9px", letterSpacing: "0.35em", textTransform: "uppercase",
              color: "rgba(255,255,255,0.25)", fontFamily: "'DM Sans', sans-serif"
            }}>Underground Clothing Directory</div>
            <div style={{
              width: "56px", height: "1px",
              background: "linear-gradient(to right, transparent, rgba(255,255,255,0.25), transparent)",
            }} />
          </div>

          <h1 style={{
            fontSize: "clamp(42px, 8vw, 88px)",
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: "700", letterSpacing: "0.06em",
            color: "white", lineHeight: "1",
            marginBottom: "12px",
            textShadow: "0 0 80px rgba(255,255,255,0.05)",
          }}>
            UNDERCLO
          </h1>
          <p style={{
            fontSize: "13px", color: "rgba(255,255,255,0.3)", letterSpacing: "0.08em",
            maxWidth: "380px", margin: "0 auto 44px", lineHeight: "1.7",
          }}>
            Marcas independientes que los algoritmos no te mostrarán.
            Curadas por la comunidad.
          </p>

          <div style={{ maxWidth: "560px", margin: "0 auto", position: "relative" }}>
            <div style={{
              position: "relative",
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: "2px",
              display: "flex", alignItems: "center",
              backdropFilter: "blur(12px)",
            }}>
              <svg style={{ marginLeft: "18px", flexShrink: 0 }} width="15" height="15" viewBox="0 0 24 24"
                fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder={`Buscar "${SUGGESTIONS[suggIdx]}"...`}
                style={{
                  flex: 1, background: "transparent", border: "none", outline: "none",
                  padding: "16px 18px", fontSize: "13px", color: "rgba(255,255,255,0.8)",
                  fontFamily: "'DM Sans', sans-serif", letterSpacing: "0.03em",
                }}
              />
              {query && (
                <button onClick={() => setQuery("")} style={{
                  background: "none", border: "none", cursor: "pointer",
                  color: "rgba(255,255,255,0.3)", marginRight: "16px", fontSize: "18px"
                }}>×</button>
              )}
            </div>
          </div>
        </div>

        <div style={{
          display: "flex", gap: "8px", padding: "0 32px 32px",
          justifyContent: "center", flexWrap: "wrap",
          animation: mounted ? "fadeUp 1s ease 0.2s both" : "none",
        }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setActiveFilter(f)} style={{
              background: activeFilter === f ? "rgba(255,255,255,0.1)" : "transparent",
              border: `1px solid ${activeFilter === f ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)"}`,
              color: activeFilter === f ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.35)",
              padding: "7px 16px", borderRadius: "1px", cursor: "pointer",
              fontSize: "9px", letterSpacing: "0.14em", textTransform: "uppercase",
              fontFamily: "'DM Sans', sans-serif",
              transition: "all 0.2s",
            }}>{f}</button>
          ))}
        </div>

        <div style={{ padding: "0 32px 80px", maxWidth: "1200px", margin: "0 auto" }}>
          <div style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            marginBottom: "20px"
          }}>
            <span style={{
              fontSize: "10px", letterSpacing: "0.14em", color: "rgba(255,255,255,0.25)",
              textTransform: "uppercase"
            }}>
              {filtered.length} marcas encontradas
            </span>
            <span style={{
              fontSize: "10px", letterSpacing: "0.14em", color: "rgba(255,255,255,0.25)",
              textTransform: "uppercase"
            }}>Ordenar: Mejor valoradas ↓</span>
          </div>

          <div className="brand-grid">
            {filtered.map((brand, i) => (
              <div key={brand.id} style={{
                animation: mounted ? `fadeUp 0.6s ease ${i * 0.07}s both` : "none"
              }}>
                <BrandCard brand={brand} onClick={setSelectedBrand} />
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "rgba(255,255,255,0.2)",
              fontFamily: "'Cormorant Garamond', serif", fontSize: "22px", fontStyle: "italic" }}>
              No hay marcas que coincidan con tu búsqueda
            </div>
          )}
        </div>

        <div style={{
          borderTop: "1px solid rgba(255,255,255,0.05)",
          padding: "28px 32px",
          display: "flex", justifyContent: "space-between", alignItems: "center",
          color: "rgba(255,255,255,0.2)", fontSize: "9px",
          letterSpacing: "0.14em", textTransform: "uppercase",
          fontFamily: "'DM Sans', sans-serif"
        }}>
          <span>© 2025 Underclo · Underground Clothing Directory</span>
          <span>MVP v0.1</span>
        </div>
      </div>

      {selectedBrand && (
        <BrandModal brand={selectedBrand} onClose={() => setSelectedBrand(null)} />
      )}
    </div>
  );
}