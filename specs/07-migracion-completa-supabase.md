# SPEC 07 — Migración completa a Supabase (Games, Scores, Leaderboard)

> **Status:** Aprobado
> **Depends on:** SPEC 04 (04-integracion-supabase.md) — implementada
> **Date:** 2026-12-04
> **Objective:** Migrar todos los datos de localStorage a Supabase: tabla games, tabla scores, tipos TypeScript, y convertir páginas a server/client components que consumen Supabase.

## Scope

**In:**

- SQL migration: crear tabla `games` (id, title, short, long, cat, cover, color, best, plays) y tabla `scores` (id, game_id, score, name, played_at), seed de 'asteroids' en games.
- Crear `lib/supabase/types.ts` con `GamesRow` y `ScoreRow` tipados.
- Eliminar `lib/data.ts` (borrar `GAMES`, `Game`, `seededScores`, `ScoreEntry`, `CATS`, `PLAYERS`) y actualizar `lib/data/index.ts` (no re-exportar símbolos eliminados).
- Migrar `app/games/page.tsx` a Server Component: fetch de todos los juegos desde Supabase, pasar array como prop a Client Component para filtros.
- Migrar `app/jugar/[id]/page.tsx` a Server Component: fetch juego por id + top 10 scores (orden score DESC), calcular `best` como primer resultado. `notFound()` si no existe.
- Migrar `app/salon/page.tsx`: fetch juegos para tabs (Server Component), fetch 12 scores del juego activo al cambiar tab (Client Component con `createClient` browser).

**Out of scope:**

- Autenticación real (Supabase Auth).
- Real-time.
- Juegos jugables (canvas, input).
- Tests automatizados.

## Data model

```sql
-- Tabla games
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

-- Tabla scores (puntuaciones de invitados, sin user_id por ahora)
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

-- Seed
insert into games (id, title, short, long, cat, cover, color, best, plays) values
('asteroids', 'ASTEROIDS', 'Pulveriza asteroides en gravedad cero.', 'Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir rocas en fragmentos cada vez más pequeños. Cuidado con los OVNIs en el horizonte.', 'SHOOTER', 'cover-rocas', 'yellow', 41200, '15.6K');
```

TypeScript types (`lib/supabase/types.ts`):
```ts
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
  game_id: string;
  score: number;
  name: string;
  played_at: string;
};
```

## Implementation plan

1. Actualizar `supabase/schema.sql` con tablas `games` y `scores` + seed asteroids. Verificación: SQL válido.
2. Crear `lib/supabase/types.ts` con `GamesRow` y `ScoreRow`. Verificación: `npx tsc --noEmit` sin errores.
3. Eliminar `lib/data.ts` y crear `lib/data/index.ts` vacío (o solo exports vacíos). Verificación: no hay imports rotos.
4. Migrar `app/games/page.tsx` a Server Component + Client Component para filtros. Verificación: `/games` carga datos de Supabase.
5. Migrar `app/jugar/[id]/page.tsx` a Server Component con fetch juego + top 10 scores. Verificación: `/jugar/asteroids` carga datos reales.
6. Migrar `app/salon/page.tsx`: Server Component para tabs + Client Component para scores por tab. Verificación: `/salon` carga scores reales de Supabase.
7. Verificación final: `npx tsc --noEmit`, `npm run lint`, `npm run dev` sin errores.

## Acceptance criteria

- [ ] `supabase/schema.sql` tiene tablas `games` y `scores` con columnas correctas y seed asteroids.
- [ ] `lib/supabase/types.ts` exporta `GamesRow` y `ScoreRow` tipados.
- [ ] `lib/data.ts` eliminado, `lib/data/index.ts` no re-exporta símbolos borrados.
- [ ] `/games` es Server Component que fetch games desde Supabase, filtros en Client Component.
- [ ] `/jugar/[id]` es Server Component que fetch juego + top 10 scores ordenados score DESC, `notFound()` si no existe.
- [ ] `/salon` Server Component tabs + Client Component scores por juego activo.
- [ ] `npx tsc --noEmit` sin errores.
- [ ] `npm run lint` sin errores.
- [ ] `npm run dev` carga sin errores de consola.

## Decisions taken and discarded

- **Sí:** Tabla `scores` sin `user_id` por ahora (puntuaciones de invitados), se añadirá en spec de auth real.
- **Sí:** Separar Server/Client Components para fetches en servidor y filtros/estado en cliente.
- **Sí:** `notFound()` de Next.js para IDs inexistentes en `/jugar/[id]`.
- **No:** Real-time en salón (otro spec).
- **No:** Migrar `lib/scores.ts` (localStorage) — se elimina al no usarse más.

## Identified risks

| Risk | Mitigation |
|------|------------|
| Variables Supabase no configuradas | `.env.template` documenta variables; app falla con mensaje claro |
| Tabla `games` vacía en Supabase | Seed incluido en schema.sql para asteroids |
| Imports rotos tras borrar `lib/data.ts` | Buscar y actualizar todos los imports antes de borrar |

## What is **not** in this spec

- Auth real, Supabase Auth, JWT.
- Real-time subscriptions.
- Juegos jugables (canvas).
- Tests automatizados (vitest).

---

**Estado:** `Aprobado`. Listo para implementar con `/spec-impl 07-migracion-completa-supabase`.