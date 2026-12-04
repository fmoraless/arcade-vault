"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import GameCard from "@/components/game-card";
import { GamesRow } from "@/lib/supabase/types";

export default function GamesClient({ initialGames }: { initialGames: GamesRow[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("TODOS");
  const games = initialGames;

  const filtered = useMemo(() => {
    if (!games || games.length === 0) return [];
    return games.filter((g) => {
      if (cat !== "TODOS" && g.cat !== cat) return false;
      if (query && !g.title.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [games, cat, query]);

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
            {["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"].map((c) => (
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

        {initialGames.length === 0 ? (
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
              CARGANDO JUEGOS
            </div>
            <div>Espere un momento mientras se cargan los juegos.</div>
          </div>
        ) : (
          <div className="av-grid">
            {filtered.map((g) => (
              <GameCard key={g.id} game={g} />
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