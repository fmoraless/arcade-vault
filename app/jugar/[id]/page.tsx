import { Suspense } from "react";
import { GamesRow, ScoreRow } from "@/lib/supabase/types";
import { notFound } from "next/navigation";
import GameDetailClient from "./components/GameDetailClient";

async function getGameData(id: string) {
  const supabase = await (async () => {
    const { createClient } = await import("@/lib/supabase-client");
    return createClient();
  })();

  const { data: game, error: gameError } = await supabase
    .from("games")
    .select("*")
    .eq("id", id)
    .single();

  if (gameError || !game) {
    notFound();
  }

  const { data: scores, error: scoresError } = await supabase
    .from("scores")
    .select("*")
    .eq("game_id", id)
    .order("score", { ascending: false })
    .limit(10);

  if (scoresError) console.error("Error fetching scores:", scoresError);

  return { game: game as GamesRow, scores: (scores as ScoreRow[]) ?? [] };
}

export default function GameDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="av-main fade-in" />}>
      <GameDetailInner params={params} />
    </Suspense>
  );
}

async function GameDetailInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { game, scores } = await getGameData(id);

  const best = scores.length > 0 ? scores[0].score : game.best;
  const playUrl =
    id === "asteroids" ? "/asteroids" : id === "tetris" ? "/tetris" : `/jugar/${id}/player`;

  return (
    <GameDetailClient
      game={game}
      scores={scores}
      best={best}
      playUrl={playUrl}
    />
  );
}