import { Suspense } from "react";
import { notFound } from "next/navigation";
import GamePlayerClient from "./GamePlayerClient";
import { GamesRow } from "@/lib/supabase/types";

export default function GamePlayerPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<div className="av-main fade-in" />}>
      <GamePlayerPageInner params={params} />
    </Suspense>
  );
}

async function GamePlayerPageInner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const supabase = await (async () => {
    const { createClient } = await import("@/lib/supabase-client");
    return createClient();
  })();

  const { data: game, error } = await supabase
    .from("games")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !game) {
    notFound();
  }

  return <GamePlayerClient game={game as GamesRow} />;
}