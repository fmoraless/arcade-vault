-- Esquema inicial de Supabase para Arcade Vault
-- Tablas: profiles, games y scores (relacionadas por user_id / game_id)
-- Listo para usarse en specs futuros (auth real, puntuaciones en Supabase, real-time)
-- sin romper el flujo actual de localStorage.

create table profiles (
  id uuid references auth.users on delete cascade not null primary key,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  username text unique not null,
  avatar_url text
);

create table games (
  id text primary key,
  title text not null,
  short text not null,
  long text not null,
  cat text not null check (cat in ('ARCADE','PUZZLE','SHOOTER','VERSUS')),
  cover text not null,
  color text not null check (color in ('cyan','magenta','yellow','green')),
  best integer not null default 0,
  plays text not null default '0'
);

create table scores (
  id uuid default gen_random_uuid() primary key,
  game_id text not null references games(id) on delete cascade,
  score integer not null,
  name text not null,
  played_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create index scores_game_id_idx on scores (game_id);
create index scores_score_idx on scores (score desc);
create index scores_played_at_idx on scores (played_at desc);

-- Row Level Security (RLS)
alter table profiles enable row level security;
alter table games enable row level security;
alter table scores enable row level security;

-- Políticas públicas para lectura
drop policy if exists "Games son públicos para lectura" on games;
create policy "Games son públicos para lectura" on games
  for select using (true);

drop policy if exists "Scores son públicos para lectura" on scores;
create policy "Scores son públicos para lectura" on scores
  for select using (true);

-- Scores pueden insertarse (puntuaciones de invitados)
drop policy if exists "Scores pueden insertarse" on scores;
create policy "Scores pueden insertarse" on scores
  for insert with check (true);

-- Seed
insert into games (id, title, short, long, cat, cover, color, best, plays) values
('asteroids', 'ASTEROIDS', 'Pulveriza asteroides en gravedad cero.', 'Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir rocas en fragmentos cada vez más pequeños. Cuidado con los OVNIs en el horizonte.', 'SHOOTER', 'cover-rocas', 'yellow', 41200, '15.6K'),
('tetris', 'TETRIS', 'Encaja las piezas antes de que el techo te aplaste.', 'Piezas geométricas descienden desde la oscuridad. Rótalas, encástralas y limpia líneas para sobrevivir. La velocidad aumenta sin piedad cada 10 líneas.', 'PUZZLE', 'cover-tetro', 'magenta', 0, '0')
on conflict (id) do nothing;