import { Suspense } from "react";
import { GamesRow } from "@/lib/supabase/types";
import GamesClient from "./components/GamesClient";

async function getGames() {
  const supabase = await (async () => {
    const { createClient } = await import("@/lib/supabase-client");
    return createClient();
  })();
  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .order("title", { ascending: true });
  if (error) console.error("Error fetching games:", error);
  return (games as GamesRow[]) ?? [];
}

export default async function GamesPage() {
  return (
    <Suspense fallback={<div>Cargando juegos...</div>}>
      <GamesContent />
    </Suspense>
  );
}

async function GamesContent() {
  const games = await getGames();
  return <GamesClient initialGames={games} />;
}