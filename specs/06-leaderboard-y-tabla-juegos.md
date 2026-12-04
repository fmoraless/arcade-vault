# SPEC 06 — Leaderboard real y tabla de juegos

> **Status:** Implemented
> **Depends on:** SPEC 01 (01-pantallas-visuales-mvp.md) — implementada
> **Date:** 2026-12-03
> **Objective:** Hacer que el Salón de la Fama lea puntuaciones reales de localStorage (av_scores) en lugar de datos mockeados, y convertir /games en una tabla de juegos en lugar de renderizar la landing.

## Scope

**In:**

- Crear `lib/scores.ts` con utilidades compartidas de lectura/escritura de puntuaciones en `localStorage` (clave `av_scores`), reusando el formato `ScoreEntry` de `lib/data.ts`.
- Actualizar `app/salon/page.tsx` para leer puntuaciones reales de `av_scores`, agrupadas por juego, mostrando top 10 por juego con podio top 3 y tabla escalonada, manteniendo la marca personal del usuario si hay sesión.
- Actualizar `app/games/page.tsx` para mostrar una tabla de juegos (columnas: JUEGO, CATEGORÍA, MEJOR PUNTUACIÓN, PARTIDAS, ACCIÓN) en lugar de renderizar la HomePage/landing.
- Todos los textos visibles en español.
- Usar tokens CSS existentes en `app/globals.css` (no hardcodear colores).

**Out of scope (para specs futuros):**

- Autenticación real con Supabase.
- Guardar puntuaciones en Supabase (sigue localStorage hoy).
- Juegos reales jugables en la tabla (solo navegación al detalle).
- Tests automatizados.

## Data model

Reusa `ScoreEntry` de `lib/data.ts`:

```ts
export type ScoreEntry = {
  game: string;
  score: number;
  name: string;
  at: number;
};
```

Persistencia en `localStorage` clave `av_scores`: `ScoreEntry[]`.

No se introducen nuevas estructuras de datos.

## Implementation plan

1. Crear `lib/scores.ts` con `readScores()` y `writeScores()` (clave `av_scores`). Verificación: `npx tsc --noEmit` sin errores.
2. Actualizar `app/salon/page.tsx` para leer de `av_scores` vía `lib/scores.ts`, agrupar por juego y mostrar top real. Verificación: abrir `/salon` muestra puntuaciones reales guardadas.
3. Reemplazar `app/games/page.tsx` con una vista de tabla de juegos usando `GAMES` de `lib/data.ts`. Verificación: abrir `/games` muestra una tabla, no la landing.
4. Verificación final: `npx tsc --noEmit`, `npm run lint`, `npm run dev` sin errores.

## Acceptance criteria

- [ ] `lib/scores.ts` existe y exporta funciones de lectura/escritura de `av_scores`.
- [ ] `/salon` lee puntuaciones reales de `localStorage` y las agrupa por juego.
- [ ] `/games` muestra una tabla de juegos con columnas JUEGO, CATEGORÍA, MEJOR PUNTUACIÓN, PARTIDAS, ACCIÓN.
- [ ] `npx tsc --noEmit` no reporta errores.
- [ ] `npm run lint` no reporta errores.
- [ ] Todos los textos visibles están en español.

## Decisions taken and discarded

- **Sí:** Utilidad compartida `lib/scores.ts` para evitar duplicar lógica de `localStorage` en varios componentes.
- **Sí:** Mantener clave `av_scores` (misma que usa `GamePlayerClient`) para que las puntuaciones guardadas al jugar se vean en el salón.
- **No:** Nuevo schema de Supabase para puntuaciones. Queda para specs futuros.
- **No:** Reemplazar el grid de `/` (biblioteca) por tabla; solo `/games` cambia a tabla.

## Identified risks

| Risk | Mitigation |
|------|------------|
| `localStorage` vacío (usuario nunca jugó) | Mostrar estado vacío con mensaje alentador en español |
| `localStorage` bloqueado (modo privado) | Lectura/escritura en try/catch; la app sigue funcionando sin persistir |

## What is **not** in this spec

- Autenticación real, Supabase scores, real-time.
- Tests automatizados (vitest).
- Juegos jugables desde la tabla de juegos.

---

**Estado:** `Aprobado`. Listo para implementar con `/spec-impl 06-leaderboard-y-tabla-juegos`.