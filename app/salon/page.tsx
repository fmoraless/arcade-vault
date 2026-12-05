import { Suspense } from "react";
import { GamesRow } from "@/lib/supabase/types";
import SalonClient from "./components/SalonClient";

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

export default async function SalonPage() {
  return (
    <Suspense fallback={<div>Cargando salón...</div>}>
      <SalonContent />
    </Suspense>
  );
}

async function SalonContent() {
  const games = await getGames();
  return <SalonClient games={games} />;
}