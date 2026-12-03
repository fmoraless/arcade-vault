/**
 * Tipos de base de datos de Supabase para Arcade Vault.
 *
 * Define el esquema de las tablas `profiles` y `scores` que se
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
      scores: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          game_id: string;
          score: number;
          played_at: string;
        };
        Insert: {
          user_id: string;
          game_id: string;
          score: number;
          played_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          game_id?: string;
          score?: number;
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