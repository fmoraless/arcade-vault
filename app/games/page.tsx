import { GamesRow } from "@/lib/supabase/types";
import GamesClient from "./components/GamesClient";

export default async function GamesPage() {
  const supabase = await (async () => {
    const { createClient } = await import("@/lib/supabase-client");
    return createClient();
  })();

  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .order("title", { ascending: true });

  if (error) console.error("Error fetching games:", error);

  return <GamesClient initialGames={(games as GamesRow[]) ?? []} />;
}