# SPEC 04 — Integración base de Supabase en Arcade Vault

> **Status:** Aprobado
> **Depends on:** SPEC 01 (01-pantallas-visuales-mvp.md) — implementada
> **Date:** 2026-12-03
> **Objective:** Integrar Supabase como cliente base en la aplicación Next.js de Arcade Vault, configurando variables de entorno, cliente de Supabase (servidor y cliente), tipos de base de datos y esquema inicial de tablas, dejando autenticación real, puntuaciones en Supabase, real-time y Edge Functions para specs futuros.

## Scope

**In:**

- Instalar dependencias de Supabase: `@supabase/supabase-js` y `@supabase/ssr` (idiomático para Next.js 16 App Router).
- Añadir variables de entorno `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` a `.env` y `.env.template`.
- Crear `lib/supabase.ts` con el cliente de Supabase para servidor (cookies de Next.js).
- Crear `lib/supabase-client.ts` con el cliente de Supabase para navegador (cliente puro).
- Crear `lib/database.types.ts` con los tipos de base de datos de Supabase (`Database`, tablas, etc.).
- Crear `supabase/schema.sql` con el esquema inicial: tablas `profiles` y `scores` (relacionadas por `user_id`), listas para usarse en specs futuros sin romper el flujo actual.
- Verificación de tipos con `npx tsc --noEmit` y lint con `npm run lint` sin errores.
- La app debe seguir funcionando igual que antes (localStorage sigue activo para invitados y puntuaciones de invitado; Supabase es solo la capa de integración base, sin cambiar el comportamiento visible).

**Out of scope (para specs futuros):**

- Autenticación real con Supabase Auth (login, registro, sesión, JWT).
- Guardar/leer puntuaciones en Supabase (sigue localStorage hoy).
- Real-time (realtime de Supabase).
- Edge Functions de Supabase.
- Reemplazo de `localStorage` por Supabase.
- Juegos reales jugables, canvas, input, colisiones.
- Tests automatizados (vitest).
- Editor visual, multijugador, sincronización en la nube, app móvil nativa.

## Data model

Este spec no introduce estado de cliente nuevo persistente; define el esquema de base de datos que consumirán specs futuros.

En `lib/database.types.ts`:

```ts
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
```

En `supabase/schema.sql`:

```sql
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
```

El estado de sesión y puntuaciones de invitado sigue leyéndose/escribiéndose en `localStorage` con claves `av_user` y `av_scores` (ya usadas por SPEC 01). No hay llamadas de red hoy.

## Implementation plan

1. Instalar dependencias: `npm install @supabase/supabase-js @supabase/ssr`. Verificación: `package.json` incluye ambas dependencias y `npm install` no falla.
2. Añadir variables de entorno a `.env` y `.env.template`: `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` (con valores placeholder). Verificación: los archivos existen con las variables.
3. Crear `lib/supabase.ts` con el cliente de servidor usando `createServerClient` de `@supabase/ssr` y cookies de Next.js. Verificación: `npx tsc --noEmit` sin errores en el archivo.
4. Crear `lib/supabase-client.ts` con el cliente de navegador usando `createClient` de `@supabase/supabase-js`. Verificación: `npx tsc --noEmit` sin errores en el archivo.
5. Crear `lib/database.types.ts` con los tipos `Database` de Supabase (tablas `profiles` y `scores`). Verificación: `npx tsc --noEmit` sin errores en el archivo.
6. Crear `supabase/schema.sql` con el esquema inicial (tablas `profiles` y `scores` e índices). Verificación: el archivo existe y es SQL válido.
7. Verificación final: `npm run dev` carga la app sin errores de consola; `npx tsc --noEmit` sin errores; `npm run lint` sin errores.

## Acceptance criteria

- [ ] `npm install @supabase/supabase-js @supabase/ssr` finaliza sin errores y las dependencias aparecen en `package.json`.
- [ ] `.env` y `.env.template` contienen `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- [ ] `lib/supabase.ts` existe y exporta un cliente de servidor de Supabase tipado con `Database`.
- [ ] `lib/supabase-client.ts` existe y exporta un cliente de navegador de Supabase tipado con `Database`.
- [ ] `lib/database.types.ts` existe con el tipo `Database` y tablas `profiles` y `scores`.
- [ ] `supabase/schema.sql` existe con las tablas `profiles` y `scores` e índices relacionados.
- [ ] `npx tsc --noEmit` no reporta errores de TypeScript.
- [ ] `npm run lint` no reporta errores.
- [ ] `npm run dev` carga `http://localhost:3000` sin errores en consola y el comportamiento actual (localStorage, rutas existentes) no cambia.

## Decisions taken and discarded

- **Sí:** Usar `@supabase/ssr` para el cliente de servidor en Next.js 16 App Router. Razón: es la integración recomendada por Supabase para App Router y maneja cookies de sesión correctamente.
- **Sí:** Separar cliente de servidor (`lib/supabase.ts`) y cliente de navegador (`lib/supabase-client.ts`). Razón: Next.js App Router distingue claramente entre server components y client components.
- **Sí:** Dejar `localStorage` activo y no cambiar el comportamiento visible hoy. Razón: este spec es solo la capa de integración base; auth real y puntuaciones en Supabase van en specs futuros sin romper el flujo actual.
- **Sí:** Esquema inicial con tablas `profiles` y `scores` en `supabase/schema.sql`. Razón: prepara el terreno para specs de auth y puntuaciones sin necesidad de rediseñar el schema después.
- **No:** Autenticación real con Supabase Auth en este spec. Razón: queda para un spec futuro dedicado.
- **No:** Real-time y Edge Functions. Razón: quedan para specs futuros, como indicó el usuario.

## Identified risks

| Risk                                                  | Mitigation                                                                                               |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Variables de entorno no configuradas en despliegue    | `.env.template` documenta las variables requeridas; la app falla con mensaje claro si faltan             |
| Tipos de base de datos desactualizados vs schema real | `lib/database.types.ts` se actualiza manualmente junto al schema hasta que se añada `supabase gen types` |
| Conflicto entre cliente de servidor y de navegador    | Cada archivo tiene una responsabilidad clara; se usan según el tipo de componente (server/client)        |
| Romper el flujo actual de localStorage                | No se toca `localStorage`; Supabase solo se integra como capa base sin consumo activo                    |

---

**Estado:** `Draft`. Cambiar a `Approved` una vez re-leído.

**Próximo paso:** una vez revisada y aprobada, ejecutar `/spec-impl 04-integracion-supabase` para implementarla.
