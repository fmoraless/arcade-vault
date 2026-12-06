# CLAUDE.md

Este archivo proporciona orientación a Claude Code cuando se trabaja en este repositorio.

## Proyecto

ARCADE VAULT es un portal retro de videojuego, construido con Next.js 16 (App Router), React 19, TypeScript y Tailwind CSS v4. Es una aplicación estática-first con interacción cliente; las puntuaciones de invitados se guardan en `localStorage` y el README indica dónde conectar un backend (REST API o Supabase) para usuarios registrados — hoy no hay servidor.

## Skills

Siempre que necesites diseñar o implementar la interfaz de usuario, usa `/frontend-design`. Habilidades disponibles:

- `/frontend-design` — Diseño de interfaz visual distintiva y intencional
- `/add-game` — Generador de spec para añadir un nuevo juego canvas (produce specs/NN-<slug>-game.md, no escribe código)
- `/supabase` — Cualquier tarea que involucre Supabase (Database, Auth, Edge Functions, Realtime, Storage, Vectors, Cron, Queues)
- `/supabase-postgres-best-practices` — Mejores prácticas de Postgres (schema, migraciones, índices, seguridad, funciones, RLS)
- `/find-skills` — Descubrir e instalar agent skills para nuevas capacidades
- `/artifact-design` — Guía de diseño y fundamentos para Artifacts (cargar antes de escribir cualquier artifact)
- `/artifact-diagramming` — Diagramación know-how para Artifacts (cuando una imagen vale su peso)
- `/update-config` — Configurar Claude Code harness via settings.json (automated behaviors, permissions, env vars, hook troubleshooting)
- `/code-review` — Revisar el diff o PR objetivo para bugs de corrección
- `/simplify` — Revisar código cambiado y aplicar correcciones de reutilización, simplificación y eficiencia
- `/ship-local` — Commit y push a GitHub, abrir PR si no hay uno, vigilar hasta merge/close (7 días)
- `/steward` — Ver PR abierto en la sesión actual y manejar CI failures, conflicts, review comments hasta merge/close (7 días)
- `/loop` — Ejecutar un prompt o slash command en intervalo recurrente (el modelo se auto-pace si se omite el intervalo)
- `/caveman` — Modo de comunicación ultra-comprimida (niveles: lite, full, ultra y variantes wenyan)

## Arquitectura

- **Router**: `app/layout.tsx` es la raíz (usa `next/font/google`, importa `globals.css`, `<html lang="es">`); `app/page.tsx` es la página principal (landing), y `app/games/page.tsx` es la biblioteca bajo la ruta `/games`. Más pantallas (detalle, jugador, autenticación, salón, about) pueden añadirse como rutas nuevas bajo `app/`.

- **Estilo**: `app/globals.css` define tokens oscuros personalizados (por ejemplo `--background: #0a0a0f`, `--foreground`, `--cyan`, `--magenta`, `--yellow`, `--green`) y estilos globales; las clases van directamente en los elementos JSX. Configuración de Tailwind v4 y regla Turbopack para `*.css` vienen en `next.config.ts`.

- **Tipos**: TypeScript estricto; alias `@/*` -> `./*` (tsconfig).

- **Componentes por ruta**:
  - `app/games/page.tsx` — Biblioteca: grid de juegos con buscador y filtros por categoría
  - `app/jugar/[id]/page.tsx` — Detalle del juego: portada, título neón, estadísticas, leaderboard lateral, botón "JUGAR AHORA"
  - `app/jugar/[id]/player/page.tsx` — Reproductor: HUD con jugador/puntuación/vidas/nivel, contenedor estilo CRT, botones PAUSA/FIN/SALIR, modal "FIN DEL JUEGO" con guardar puntuación
  - `app/salon/page.tsx` — Salón de la Fama: leaderboard con tabs por juego, podio top 3 (oro/plata/bronce), tabla escalonada top 10, animación de aparición escalonada
  - `app/auth/page.tsx` — Autenticación: tarjeta centrada con pestañas INICIAR SESIÓN / CREAR CUENTA, campos Usuario/Contraseña/Correo, botón JUGAR COMO INVITADO, botones sociales Google/GitHub
  - `app/about/page.tsx` — Acerca de: sección hero "ACERCA DE", misión, 3 cards de highlights con iconos pixel SVG, divisor animado, formulario contacto Resend con toast de éxito
  - `app/asteroids/page.tsx` — Juego Asteroids independiente: canvas con game loop, HUD básico (puntuación, vidas), game over, puntuaciones en localStorage
  - `app/tetris/page.tsx` — Juego Tetris: canvas 300×600 con game loop y HUD lateral (SCORE/LINES/LEVEL/NEXT), controles keyboard, guardar puntuación con iniciales

- **Páginas raíz**:
  - `app/layout.tsx` — Layout raíz con navbar `<Nav />`, fondo CRT (`av-bg`, `av-noise`), footer copyright
  - `app/page.tsx` — Ahora es landing page principal (mover la biblioteca a `/games`)
  - `app/games/page.tsx` — Biblioteca movida desde la home anterior

- **Almacenamiento**: `localStorage` para puntuaciones de invitado (`av_scores`) y usuario (`av_user`); `useState` para autenticación; sin llamadas de red hoy (Supabase integrado como capa base, sin consumo activo)

- **API Routes**: `app/api/contact/route.ts` — endpoint POST para envío de formularios de contacto vía Resend SDK

## Comandos

- `npm run dev` — Servidor de desarrollo (Turbopack por defecto en Next 16).
- `npm run lint` — Linter ESLint.
- `npx tsc --noEmit` — Comprobación de tipos.
- `npm run build` — Build de producción.
- `npm run start` — Servir producción.

(No hay script de tests todavía; si se necesitan tests, añada `"test": "vitest"` en package.json.)

## Espec y Convenciones

Todo texto visible (etiquetas, botones, mensajes, navegación, campos de formulario, descripciones) debe estar en español. Palabras clave: ARCADE VAULT; estados: Biblioteca, Salón de la Fama, Iniciar Sesión, PUNTUACIÓN GUARDADA, GAME OVER, PAUSA, SALIR.

Diseño: fondo #0a0a0f, neones #00f5ff, #ff006e, #f5ff00; texturas pixel/scanline; fuentes "Press Start 2P" + "Courier Prime" (el layout actual usa Geist/Geist_Mono — coordínese con el README al completar). Efectos CRT, grid de perspectiva animado, aparición escalonada al cargar puntuaciones.

Almacenamiento: `localStorage` para puntuaciones de invitado; `useState` para autenticación; sin llamadas de red hoy (Supabase integrado como capa base).

## Notas y Consideraciones

- El README es la especificación autoritaria para la página principal; desarrola progresivamente: biblioteca → detalle → juego → autenticación → salón.
- Evite valores de color hardcodeados: prefiera los tokens CSS en `globals.css`.
- Mantenga una pantalla por página y saque la lógica fuera del layout hasta que sea necesario.
- Los specs viven en `specs/` y siguen el template `.claude/skills/spec/template.md`. El skill `/add-game` genera specs siguiendo `.claude/skills/add-game/SKILL.md`.
- Las tablas `games` y `scores` de Supabase ya están definidas en `supabase/schema.sql` con seed de Asteroids y Tetris; los tipos están en `lib/supabase/types.ts`.
- `localStorage` sigue activo para invitados: claves `av_scores` (puntuaciones) y `av_user` (nombre de usuario).
- El formulario de contacto en `/about` envía vía Resend SDK; requiere `RESEND_API_KEY` en variables de entorno.
- Las puntuaciones se pueden guardar tanto en `localStorage` como insertar en Supabase (tabla `scores`, sin `user_id` por ahora — scores de invitado).
- Cada juego en la tabla `games` de Supabase tiene: id, title, short, long, cat, cover, color, best, plays.
- El leaderboard del Salón de la Fama muestra top 10 por juego con animación staggered rise; el top 3 tiene tratamiento oro/plata/bronce neón.
- El HUD del reproductor muestra: PUNTUACIÓN, VIDAS, NIVEL; el HUD lateral de Tetris muestra: SCORE / LINES / LEVEL / NEXT.
- Los botones usan la clase `.btn` con variantes `.magenta`, `.yellow`, `.ghost`, `.lg`, `.xl`, `.pulse` definidas en `globals.css`.
- Los colores neón usan tokens: `.neon-cyan` (--cyan), `.neon-magenta` (--magenta), `.neon-yellow` (--yellow), `.neon-green` (--green).
- Las tarjetas de juego tienen efecto tilt al pasar el mouse (transform: translateY(-6px) rotateX(...) rotateY(...)).
- Los overlays GAME OVER se eliminan del draw del canvas; el modal React los reemplaza (doble HUD: canvas interno + React).
- La navegación usa `next/navigation` (`useRouter`, `usePathname`, `router.push`).
- Los forms validan campos requeridos y muestran efecto "shake" en invalidación.
- Los toast de éxito usan la animación typewriter con caret parpadeante.
- Todas las animaciones tienen `prefers-color-scheme` dark mode safe con tokens CSS.
</system-reminder>