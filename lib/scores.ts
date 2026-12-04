/**
 * Utilidades para leer y escribir puntuaciones en localStorage.
 * Clave: av_scores
 *
 * Formato: ScoreEntry[] (definido en lib/data.ts)
 */

import type { ScoreEntry } from "@/lib/data";

const STORAGE_KEY = "av_scores";

export function readScores(): ScoreEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ScoreEntry[]) : [];
  } catch {
    return [];
  }
}

export function writeScores(scores: ScoreEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // Ignorar errores de escritura
  }
}