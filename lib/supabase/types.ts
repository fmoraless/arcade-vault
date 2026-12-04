/**
 * Tipos TypeScript para las filas de las tablas de Supabase.
 */

export type GamesRow = {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
  cover: string;
  color: "cyan" | "magenta" | "yellow" | "green";
  best: number;
  plays: string;
};

export type ScoreRow = {
  id: string;
  created_at: string;
  game_id: string;
  score: number;
  name: string;
  played_at: string;
};