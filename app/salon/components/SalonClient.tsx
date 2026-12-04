"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase-client";
import { GamesRow, ScoreRow } from "@/lib/supabase/types";
import type { User } from "@supabase/supabase-js";

interface SalonClientProps {
  games: GamesRow[];
}

export default function SalonClient({ games }: SalonClientProps) {
  const [tab, setTab] = useState(games[0]?.id ?? "asteroids");
  const [scores, setScores] = useState<ScoreRow[]>([]);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Inicializar: fetch scores del juego activo al montar y al cambiar de tab
    const loadScores = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("scores")
        .select("*")
        .eq("game_id", tab)
        .order("score", { ascending: false })
        .limit(12);

      if (!error && data) {
        setScores(
          data
            .map((s) => ({
              id: s.id,
              created_at: s.created_at,
              user_id: s.user_id,
              game_id: s.game_id,
              score: s.score,
              name: s.name,
              played_at: s.played_at,
            })) ?? []
        );
      }
    };

    loadScores();

    // Suscribirse a cambios del tab para recargar scores
    const handleTabChange = () => {
      loadScores();
    };

    // Revalidar cada vez que cambia el tab
    // Nota: en un setup real usaríamos un state manager o context,
    // pero aquí reactivamos al cambiar manualmente
    window.addEventListener("storage", handleTabChange);

    return () => {
      window.removeEventListener("storage", handleTabChange);
    };
  }, [tab, games]);

  // Manejar login/usuario simple
  const supabase = createClient();
  useEffect(() => {
    const getUser = async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data.user ?? null);
    };
    getUser();
  }, [supabase]);

  // Calcular top 3
  const top3 = scores.slice(0, 3);

  // Encontrar juego activo
  const game = games.find((g) => g.id === tab);

  const slotClass = (i: number) => {
    if (i === 0) return "podium-slot gold";
    if (i === 1) return "podium-slot silver";
    if (i === 2) return "podium-slot bronze";
    return "podium-slot";
  };

  return (
    <main className="av-main fade-in">
      <div className="av-hall">
        <div className="hall-head">
          <h1>SALÓN DE LA FAMA</h1>
          <p className="pixel">LOS NOMBRES QUE NUNCA SE BORRAN DE LA PANTALLA</p>
        </div>

        <div className="hall-tabs">
          {games.map((g) => (
            <button
              key={g.id}
              className={"chip" + (tab === g.id ? " active" : "")}
              onClick={() => setTab(g.id)}
            >
              {g.title}
            </button>
          ))}
        </div>

        {/* Podio top 3 */}
        {top3.length > 0 && (
          <div className="podium">
            {top3.length > 1 && (
              <div className={slotClass(1)}>
                <div className="rank-num">02</div>
                <div className="name">{top3[1].name}</div>
                <div className="score">{top3[1].score.toLocaleString("es-ES")}</div>
                <div className="date">{new Date(top3[1].played_at).toLocaleDateString("es-ES")}</div>
              </div>
            )}
            {top3.length > 0 && (
              <div className={slotClass(0)}>
                <div className="pixel" style={{ fontSize: 9, color: "var(--gold)", letterSpacing: "0.18em" }}>
                  CAMPEÓN
                </div>
                <div className="rank-num" style={{ fontSize: 36, marginTop: 4 }}>
                  01
                </div>
                <div className="name">{top3[0].name}</div>
                <div className="score" style={{ fontSize: 20 }}>
                  {top3[0].score.toLocaleString("es-ES")}
                </div>
                <div className="date">{new Date(top3[0].played_at).toLocaleDateString("es-ES")}</div>
              </div>
            )}
            {top3.length > 2 && (
              <div className={slotClass(2)}>
                <div className="rank-num">03</div>
                <div className="name">{top3[2].name}</div>
                <div className="score">{top3[2].score.toLocaleString("es-ES")}</div>
                <div className="date">{new Date(top3[2].played_at).toLocaleDateString("es-ES")}</div>
              </div>
            )}
          </div>
        )}

        {/* Tabla top 10 del juego activo */}
        {scores.length > 0 && (
          <div className="hall-table">
            <div className="th">
              <div>RANGO</div>
              <div>JUGADOR</div>
              <div>PUNTUACIÓN</div>
              <div>FECHA</div>
            </div>
            {scores.map((s, i) => (
              <div
                key={s.id}
                className="tr"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="rk">#{String(i + 1).padStart(2, "0")}</div>
                <div className="pl">{s.name}</div>
                <div className="sc">{s.score.toLocaleString("es-ES")}</div>
                <div className="dt">{new Date(s.played_at).toLocaleDateString("es-ES")}</div>
              </div>
            ))}
          </div>
        )}

        {/* Sin datos */}
        {scores.length === 0 && !game && (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: "var(--ink-faint)",
              fontFamily: "var(--mono)",
              fontSize: 14,
            }}
          >
            <div className="pixel" style={{ fontSize: 12, color: "var(--magenta)", marginBottom: 8 }}>
              SIN PUNTUACIONES
            </div>
            <div>Juega una partida para aparecer aquí.</div>
          </div>
        )}

        {/* Footer actions */}
        <div style={{ textAlign: "center", marginTop: 32 }}>
          <button className="btn lg" onClick={() => window.location.href = "/"}>
            VOLVER A LA BIBLIOTECA
          </button>
        </div>
      </div>
    </main>
  );
}