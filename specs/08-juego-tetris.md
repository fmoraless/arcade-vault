# SPEC 08 — Integración del juego Tetris

> **Estado:** Aprobado
> **Depende de:** SPEC 06 (06-leaderboard-y-tabla-juegos.md) — implementada
> **Fecha:** 2026-12-04
> **Objetivo:** Integrar Tetris (canvas 300×600 desde references/started-games/03-tetris) como juego jugable con id `tetris`, play-page dedicada en `app/tetris/page.tsx`, seed en la tabla `games` de Supabase y conexión al salón de la fama.

## Scope

**In:**

- Crear `app/tetris/page.tsx` — componente `"use client"` que encapsula el canvas y el game loop adaptado de `references/started-games/03-tetris/game.js`. Recibe prop `paused` y expone callbacks `onScoreChange`, `onLinesChange`, `onLevelChange`, `onGameOver`.
- El juego mantiene su HUD interno en el DOM lateral (SCORE, LINES, LEVEL, vista de la siguiente pieza) del original; la play-page React refleja score, líneas y nivel vía callbacks.
- Canvas de 300×600 (COLS=10, ROWS=20, BLOCK=30), máquina de estados interna (`playing`, `paused`, `gameOver`), sin vidas.
- Controles de teclado: `←`/`→` mover, `↑`/`X` rotar, `↓` soft drop, `Space` hard drop. La pausa la controla la plataforma vía prop `paused`; el `P` del original se descarta en la plataforma.
- Condición de Game Over: `spawn()` colisiona inmediatamente; se dispara `onGameOver(finalScore)`.
- Eliminar el overlay canvas de Game Over del `draw`; lo sustituye el modal React de la play-page.
- Añadir la fila `tetris` al seed `INSERT INTO games` en `supabase/schema.sql` (id `tetris`, título `TETRIS`, cat `PUZZLE`, cover `cover-tetro`, color `magenta`).
- Guardado al confirmar el modal: nombre desde `localStorage['av_player_name']` pre-rellenado, insert en tabla `scores` con `{ game_id: 'tetris', score, name }` (columnas reales `name`, `played_at` con default), bandera `saved: true` para evitar doble envío.
- Aparición automática del juego en `/games` y en los tabs de `/salon` una vez hecho el seed (ambas leen de Supabase; no requiere cambios de código salvo el seed).
- Estado vacío del leaderboard: "Sé el primero en entrar al salón de la fama".

**Fuera de alcance (para specs futuros):**

- Autenticación real con Supabase (el campo `user_id` no existe en `scores`; todos los scores son de invitado).
- RLS (Row Level Security) sobre las tablas.
- Realtime / suscripciones en el salón.
- Controles táctiles ni adaptación mobile.
- Editor de niveles ni multijugador.
- Componente genérico `CanvasGame` reutilizable (se extrae cuando llegue el segundo juego canvas).
- Modificar el array local de `lib/data.ts` (los juegos se sirven desde Supabase).

## Data model

No se introduce ninguna tabla nueva; se reutilizan `games` y `scores` de `supabase/schema.sql`.

Fila que se añade al seed de `games`:

```sql
('tetris', 'TETRIS', 'Encaja las piezas antes de que el techo te aplaste.', 'Piezas geométricas descienden desde la oscuridad. Rótalas, encástralas y limpia líneas para sobrevivir. La velocidad aumenta sin piedad cada 10 líneas.', 'PUZZLE', 'cover-tetro', 'magenta', 0, '0')
```

Fila que se inserta en `scores` al guardar una partida:

```ts
{ game_id: 'tetris', score: number, name: string, played_at: string }
```

Tipos reutilizados de `lib/supabase/types.ts`:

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
  created_at: string;
  game_id: string;
  score: number;
  name: string;
  played_at: string;
};
```

Props del componente de juego en `app/tetris/page.tsx`:

```ts
interface TetrisGameProps {
  paused: boolean;
  onScoreChange: (score: number) => void;
  onLinesChange: (lines: number) => void;
  onLevelChange: (level: number) => void;
  onGameOver: (finalScore: number) => void;
}
```

Estado interno del juego (máquina de estados): `score`, `lines`, `level`, `state` (`"playing" | "paused" | "gameOver"`), tablero `ROWS×COLS`, pieza actual, siguiente pieza, `dropAccum`, `dropInterval`.

## Implementation plan

1. **Añadir `tetris` al seed de `supabase/schema.sql`** — insertar la fila `tetris` in el bloque `insert into games ... on conflict (id) do nothing`. Verificación: `supabase/schema.sql` contiene la fila `tetris`.

2. **Crear `app/tetris/page.tsx`** — componente `"use client"` que:
   - Renderiza un `<canvas>` de 300×600 y el panel lateral del original (SCORE, LINES, LEVEL, NEXT, controles).
   - Contiene el game loop completo adaptado de `references/started-games/03-tetris/game.js` (clases internas, `loop`, `clearLines`, `spawn`, `endGame`).
   - Recibe prop `paused: boolean` — si es `true`, el loop dibuja pero no avanza (`update` no se ejecuta).
   - Llama `onScoreChange`, `onLinesChange`, `onLevelChange` cada vez que esos valores cambian dentro del loop.
   - Llama `onGameOver(score)` cuando `spawn` colisiona, en lugar de dibujar el overlay canvas de Game Over.
   - Elimina el overlay canvas de Game Over y el texto de reinicio del `draw`; conserva el HUD interno del panel lateral.
   - Limpia los event listeners de teclado y cancela `requestAnimationFrame` en el `return` del `useEffect`.
     Verificación: `/tetris` carga sin errores de SSR y el juego es jugable con teclado.

3. **Conectar el guardado de puntuación en `app/tetris/page.tsx`** — al montar el modal de Game Over, leer `localStorage.getItem('av_player_name')` y pre-rellenar el campo nombre. Al confirmar:
   - Guardar el nombre en `localStorage.setItem('av_player_name', name)`.
   - Insertar en `scores` vía cliente de Supabase browser: `{ game_id: 'tetris', score, name }`.
   - Marcar `saved: true` para deshabilitar el botón y evitar doble envío.
     Verificación: tras una partida, el score aparece en `/jugar/tetris` y en `/salon`; al recargar el nombre está pre-rellenado.

4. **Verificación final** — `npx tsc --noEmit` y `npm run build` completan sin errores; `npm run lint` sin errores. Verificación: abrir `/games`, `/jugar/tetris`, `/salon` sin errores de consola.

## Acceptance criteria

- [ ] `supabase/schema.sql` tiene la fila `tetris` en el seed de `games` (id `tetris`, cat `PUZZLE`, cover `cover-tetro`, color `magenta`).
- [ ] `app/tetris/page.tsx` existe y es un componente `"use client"` con el canvas de 300×600.
- [ ] La ruta `/tetris` carga sin errores de SSR ni de TypeScript y el juego es jugable con teclado (←/→, ↑/X, ↓, Space).
- [ ] El HUD del panel lateral (SCORE, LINES, LEVEL, NEXT) se dibuja durante la partida.
- [ ] La play-page React refleja en tiempo real score, líneas y nivel vía callbacks.
- [ ] El botón PAUSA de la plataforma congela el game loop; REANUDAR lo reanuda.
- [ ] Al perder (spawn colisiona), aparece el modal React de Game Over con la puntuación final.
- [ ] El overlay canvas de Game Over ya no se dibuja (el modal React lo reemplaza).
- [ ] El campo nombre se pre-rellena desde `localStorage['av_player_name']` si existe.
- [ ] Al confirmar, el score se inserta en `scores` con `game_id = 'tetris'` y el nombre se persiste en `localStorage`.
- [ ] El botón guardar se deshabilita tras el primer envío (`saved: true`).
- [ ] El score guardado aparece en `/jugar/tetris` y en `/salon` al recargar.
- [ ] `/games` y `/salon` muestran el juego `tetris` automáticamente tras el seed.
- [ ] `npx tsc --noEmit`, `npm run lint` y `npm run build` completan sin errores.

## Decisions taken and discarded

- **Sí: Play-page dedicada `app/tetris/page.tsx`** — sigue el patrón de Asteroids (`app/asteroids/page.tsx`) en lugar de `app/games/<id>/play/` o `app/jugar/<id>/play/`. Razón: aísla el juego, evita condicionales en la ruta genérica y Next.js da prioridad a rutas estáticas sobre dinámicas.
- **Sí: No hay vidas en Tetris** — el estado interno usa `score`, `lines`, `level`, `state`; no hay `onLivesChange`. Razón: el juego original termina por spawn colisionante, no por agotar vidas.
- **Sí: HUD en panel lateral del original, no en canvas** — el componente canvas no dibuja HUD; React refleja score/líneas/nivel. Razón: el juego debe funcionar como standalone y la plataforma necesita los valores para el líder.
- **Sí: `saved: true` para evitar doble envío** — igual que Asteroids. Razón: previene inserciones duplicadas en `scores` al hacer clic repetido.
- **Sí: Seed en `supabase/schema.sql` como única integración con `/games` y `/salon`** — ambas páginas leen de Supabase y aparecen automáticamente. Razón: no requiere cambios de código salvo el insert.
- **No: `dynamic(..., { ssr: false })`** — `app/tetris/page.tsx` es un componente cliente directo como Asteroids; no hay SSR de canvas. Razón: consistencia con Asteroids.
- **No: `user_id` en el insert de `scores`** — la columna no existe en el schema real. Razón: fidelidad al esquema existente (`id`, `game_id`, `score`, `name`, `played_at`).
- **No: Componente genérico `CanvasGame`** — YAGNI; se extrae cuando llegue el segundo juego canvas.

## Identified risks

| Risk                                                             | Mitigation                                                                                       |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `cover-tetro` no existe como clase CSS                           | Verificar que `cover-tetro` está definida en `app/globals.css`; si no, crearla antes del paso 2. |
| `localStorage` bloqueado (modo privado)                          | Lectura/escritura en try/catch; la app sigue funcionando sin persistir el nombre.                |
| Canvas 300×600 más estrecho que el layout de Asteroids (800×600) | Aceptado: es fidelidad al original; el canvas se centra en la página.                            |

## What is **not** in this spec

- Autenticación real, Supabase Auth, JWT.
- RLS, real-time, suscripciones.
- Controles táctiles ni versión mobile.
- Editor de niveles, multijugador, componente genérico `CanvasGame`.
- Modificaciones a `lib/data.ts` ni al array local de juegos.
- Tests automatizados (vitest).

---

**Estado:** `Borrador`. Listo para revisar y cambiar a `Aprobado` para ejecutar `/spec-impl 08-juego-tetris`.
