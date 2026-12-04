/**
 * Tipos de base de datos de Supabase para Arcade Vault.
 *
 * Define el esquema de las tablas `profiles`, `games` y `scores` que se
 * usarán en specs futuros (auth real, puntuaciones en Supabase, real-time, etc.).
 *
 * Este archivo se actualiza manualmente junto al schema en `supabase/schema.sql`
 * hasta que se añada generación automática con `supabase gen types`.
 */

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          updated_at: string;
          username: string;
          avatar_url: string | null;
        };
        Insert: { id: string; username: string; avatar_url?: string | null };
        Update: { id?: string; username?: string; avatar_url?: string | null };
      };
      games: {
        Row: {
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
        Insert: {
          id: string;
          title: string;
          short: string;
          long: string;
          cat: "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
          cover: string;
          color: "cyan" | "magenta" | "yellow" | "green";
          best?: number;
          plays?: string;
        };
        Update: {
          id?: string;
          title?: string;
          short?: string;
          long?: string;
          cat?: "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
          cover?: string;
          color?: "cyan" | "magenta" | "yellow" | "green";
          best?: number;
          plays?: string;
        };
      };
      scores: {
        Row: {
          id: string;
          created_at: string;
          user_id: string | null;
          game_id: string;
          score: number;
          name: string;
          played_at: string;
        };
        Insert: {
          user_id?: string | null;
          game_id: string;
          score: number;
          name: string;
          played_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          game_id?: string;
          score?: number;
          name?: string;
          played_at?: string;
        };
      };
    };
    Views: { [_ in never]: never };
    Functions: { [_ in never]: never };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};