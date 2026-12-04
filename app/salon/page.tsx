import { GamesRow } from "@/lib/supabase/types";
import SalonClient from "./components/SalonClient";

export default async function SalonPage() {
  const supabase = await (async () => {
    const { createClient } = await import("@/lib/supabase-client");
    return createClient();
  })();

  const { data: games, error } = await supabase
    .from("games")
    .select("*")
    .order("title", { ascending: true });

  if (error) console.error("Error fetching games:", error);

  return <SalonClient games={(games as GamesRow[]) ?? []} />;
}