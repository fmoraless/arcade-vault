import { GamesRow, ScoreRow } from "@/lib/supabase/types";
import { notFound } from "next/navigation";
import GameDetailClient from "./components/GameDetailClient";

export default async function GameDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const supabase = await (async () => {
    const { createClient } = await import("@/lib/supabase-client");
    return createClient();
  })();

  // Fetch game
  const { data: game, error: gameError } = await supabase
    .from("games")
    .select("*")
    .eq("id", id)
    .single();

  if (gameError || !game) {
    notFound();
  }

  // Fetch top 10 scores for this game
  const { data: scores, error: scoresError } = await supabase
    .from("scores")
    .select("*")
    .eq("game_id", id)
    .order("score", { ascending: false })
    .limit(10);

  if (scoresError) console.error("Error fetching scores:", scoresError);

  // Calculate best score from top scores
  const best = scores && scores.length > 0 ? scores[0].score : (game as GamesRow).best;

  // Determine play URL: Asteroids has its own page /asteroids
  const playUrl = id === "asteroids" ? "/asteroids" : `/jugar/${id}/player`;

  return (
    <GameDetailClient
      game={game as GamesRow}
      scores={(scores as ScoreRow[]) ?? []}
      best={best}
      playUrl={playUrl}
    />
  );
}