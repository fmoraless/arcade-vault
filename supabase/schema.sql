-- Esquema inicial de Supabase para Arcade Vault
-- Tablas: profiles y scores (relacionadas por user_id)
-- Listo para usarse en specs futuros (auth real, puntuaciones en Supabase, real-time)
-- sin romper el flujo actual de localStorage.

create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  username text unique not null,
  avatar_url text
);

create table scores (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users on delete cascade not null,
  game_id text not null,
  score integer not null,
  played_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index scores_user_id_idx on scores (user_id);
create index scores_game_id_idx on scores (game_id);
create index scores_score_idx on scores (score desc);