"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { GAMES, CATS } from "@/lib/data";

export default function GamesPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("TODOS");

  const filtered = useMemo(() => {
    return GAMES.filter((g) => {
      if (cat !== "TODOS" && g.cat !== cat) return false;
      if (query && !g.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [cat, query]);

  return (
    <main className="av-main fade-in">
      <div className="av-hall">
        <div className="hall-head">
          <h1>BIBLIOTECA</h1>
          <p className="pixel">TODOS LOS JUEGOS DISPONIBLES</p>
        </div>

        <div style={{ display: "flex", gap: 12, marginBottom: 32, flexWrap: "wrap" }}>
          <div className="av-search" style={{ flex: 1, minWidth: 220, height: 48, marginBottom: 0 }}>
            <span className="ico">⌕</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar un juego por nombre…"
            />
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {CATS.map((c) => (
              <button
                key={c}
                className={"chip" + (cat === c ? " active" : "")}
                onClick={() => setCat(c)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 80,
              color: "var(--ink-faint)",
            }}
          >
            <div
              className="pixel"
              style={{ fontSize: 14, color: "var(--magenta)", marginBottom: 12 }}
            >
              NO HAY RESULTADOS
            </div>
            <div>Intenta otra búsqueda o categoría.</div>
          </div>
        ) : (
          <div className="hall-table" style={{ marginBottom: 32 }}>
            <div className="th" style={{ gridTemplateColumns: "1fr 100px 120px 100px 120px" }}>
              <div>JUEGO</div>
              <div>CATEGORÍA</div>
              <div>MEJOR PUNTUACIÓN</div>
              <div>PARTIDAS</div>
              <div>ACCIÓN</div>
            </div>
            {filtered.map((g, i) => (
              <div
                key={g.id}
                className="tr"
                style={{
                  gridTemplateColumns: "1fr 100px 120px 100px 120px",
                  animationDelay: `${i * 50}ms`,
                  cursor: "pointer",
                }}
                onClick={() => router.push(`/jugar/${g.id}`)}
              >
                <div className="pl" style={{ fontWeight: 700, color: "var(--ink)" }}>
                  {g.title}
                </div>
                <div style={{ color: "var(--ink-dim)", fontSize: 12 }}>
                  {g.cat}
                </div>
                <div className="sc" style={{ textAlign: "left" }}>
                  {g.best.toLocaleString("es-ES")}
                </div>
                <div style={{ color: "var(--ink-faint)", fontSize: 12 }}>
                  {g.plays}
                </div>
                <div>
                  <button
                    className="btn"
                    style={{ padding: "8px 12px", fontSize: 9 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/jugar/${g.id}`);
                    }}
                  >
                    VER
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{ textAlign: "center", marginTop: 32 }}>
          <button className="btn lg" onClick={() => router.push("/")}>
            VOLVER AL INICIO
          </button>
        </div>
      </div>
    </main>
  );
}