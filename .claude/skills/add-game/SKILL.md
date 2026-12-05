---
name: add-game
description: Diseña la spec de un juego nuevo (canvas o React) con su leaderboard integrado en ARCADE VAULT. Solo escribe la spec; nunca implementa código. Úsalo antes de añadir un juego, venga de references/started-games/ o de cero.
disable-model-invocation: true
argument-hint: 'descripción del juego o ruta en references/started-games/'
allowed-tools: Read, Glob, Grep, Write, AskUserQuestion, Bash(ls:*), Bash(cat:*), Bash(date:*)
---

# /add-game — Diseñador de specs de juegos

## Contexto de la sesión

Fecha de hoy (úsala en la cabecera, nunca la adivines):
!`date +%F`

Specs existentes:
!`ls specs/ 2>/dev/null || echo "La carpeta specs/ no existe todavía"`

Config del flujo spec:
!`cat specs/.spec-config.yml 2>/dev/null || echo "AutoCreateBranch: true (por defecto, sin fichero de config)"`

---

Este skill **solo escribe specs**. No escribe código, no crea componentes, no toca Supabase, no ejecuta builds. Tu único entregable es un fichero `.md` en `specs/`.

Debes respetar el método spec-driven del proyecto: la spec es el contrato que después ejecutará `/spec-impl`. Si la spec es vaga, el código improvisará.

Consulta `../spec/template.md` (el template del skill `/spec`) para la estructura exacta. Ese template es la referencia; este skill añade el contenido mínimo obligatorio para un juego con leaderboard.

## Filosofía

Este skill es **deliberadamente lento en la fase de definición** y rápido al escribir. La spec de un juego tiene que responder, sin asumir nada:

1. ¿Qué archivos aparecen o cambian?
2. ¿Cuál es el primer paso ejecutable y cuál el último?
3. ¿Cómo se verifica que el juego está terminado?

Si no puedes responder las tres, sigue preguntando.

## Fases

Sigue las cuatro fases en orden. **No avances si la anterior no se completó.**

### Fase 1 — Entender el contexto

1. Lee `CLAUDE.md` del proyecto para las convenciones (idioma español, tokens de color, rutas).
2. Mira el listado de `specs/` de la sesión para el número correlativo.
3. Lee las dos specs más recientes para copiar convenciones: `specs/06-leaderboard-y-tabla-juegos.md` y `specs/07-migracion-completa-supabase.md`. También `.local-specs/05-asteroids-game.md` y `.local-specs/06-games-table-leaderboard-supabase.md`, que son la referencia funcional de lo ya implementado.
4. Si `$ARGUMENTS` viene vacío, pide una descripción de **una sola frase** del juego. Si no cabe en una frase, la feature es demasiado grande: propón dividirla.
5. Si el argumento apunta a `references/started-games/NN-juego/`, lee su `game.js`, su `index.html` y su `CLAUDE.md` para saber: tamaño del canvas, estado interno, HUD, condiciones de game over y controles.

### Fase 2 — Aclarar con preguntas

Pregunta en bloques de 3 a 5 (no una a una). Tras cada bloque, espera respuesta.

Categorías obligatorias para un juego nuevo:

- **Origen:** ¿ viene de `references/started-games/` (di cuál) o se crea desde cero?
- **Identidad:** id, título, `cat` (`ARCADE` | `PUZZLE` | `SHOOTER` | `VERSUS`), `cover` (clase CSS existente o nueva), `color` (`cyan` | `magenta` | `yellow` | `green`).
- **Canvas y loop:** dimensiones del canvas, estado interno (`score`, `lives`, `level`, `state`), condición de game over, controles de teclado.
- **HUD:** ¿ se mantiene el HUD interno del canvas? (por defecto sí, doble HUD: canvas + React).
- **Pausa:** la plataforma controla la pausa por prop `paused`; el juego no gestiona pausa interna.
- **Persistencia:** nombre del jugador desde `localStorage['av_player_name']`, inserción en `scores` con `user_id: null`.
- **Rutas:** ¿ ruta dedicada `app/games/<id>/play/page.tsx` o la genérica `/jugar/[id]/player`?
- **Alcance:** qué queda fuera (auth, RLS, realtime, mobile, táctil).

Si detectas algo que abriría la caja de Pandora (multijugador, auth real, editor de niveles), dilo y propón dejarlo fuera de esta spec.

**Cuándo parar de preguntar:** cuando puedas responder las tres preguntas de la Filosofía sin inventar nada.

### Fase 3 — Escribir la spec

Si ya tienes todo (respondiste las tres preguntas sin asumir), **no vayas sección a sección**: escribe la spec completa y salta a la Fase 4.

Solo si falta información, desarrolla las secciones **una a una**, mostrando cada una y esperando confirmación.

Orden del contenido (idéntico al template):

1. **Cabecera** en blockquote: `# SPEC NN — Título`, `> **Estado:** Borrador`, `> **Depende de:** SPEC NN`, `> **Fecha:** YYYY-MM-DD` (la leída en la sesión), `> **Objetivo:**` una sola frase.
2. **Scope** con `**In:**` y `**Fuera de alcance:**`. El "fuera" es obligatorio.
3. **Data model**: la fila de `games` (id, title, short, long, cat, cover, color) y la fila de `scores` (id, game_id, player_name, score, user_id, created_at). Si no hay modelo nuevo, dilo explícitamente.
4. **Implementation plan**: pasos numerados, cada uno dejando el sistema funcional.
5. **Acceptance criteria**: checklist booleano verificable.
6. **Decisions**: qué se eligió y qué se descartó, con motivo.
7. **Risks** (solo si hay riesgos no obvios).
8. **What is not in this spec**: repetición explícita de lo excluido.

Reglas globales del documento: una idea por frase, nombres concretos con ruta, cero TODOs, cero funciones completas (solo snippets cortos de estructuras de datos), markdown estándar.

### Fase 4 — Guardar la spec

1. Calcula el número siguiente: el más alto de `specs/` + 1, con dos dígitos (`07-...` → `08-...`).
2. Genera un slug kebab-case del objetivo (ej. `08-juego-tetris.md`).
3. Usa la fecha leída en la sesión.
4. Escribe el fichero en `specs/NN-slug.md`. **No pidas permiso para escribirlo ni preguntes si el nombre vale** — anuncia la ruta al confirmar. Solo pregunta si el fichero ya existe.
5. Estado `Borrador` por defecto. **No lo marques como Aprobado**: eso lo hace el humano.
6. Si la cabecera declara dependencias, comprueba que cada spec referenciada existe en `specs/`. Si falta alguna, dilo en vez de dejar una referencia colgando.
7. Si `specs/.spec-config.yml` no existe, créalo con el contenido por defecto del skill `/spec`. Si ya existe, no lo toques.
8. Confirma al usuario: ruta creada, recordatorio de que está en `Borrador`, y que el siguiente paso es revisarla y cambiarla a `Aprobado` para ejecutar `/spec-impl NN-slug`.
9. **Para aquí.** No propongas implementar, no escribas código, no tomes ninguna acción adicional.

## Contenido mínimo obligatorio de la spec de un juego

La spec que generes debe cubrir, como mínimo:

**Juego**
- id, título, descripción corta y larga, categoría, clase CSS de portada, color.
- Origen: ruta exacta en `references/started-games/` o "desde cero".
- Canvas: dimensiones y estado interno (score, vidas, nivel, máquina de estados).
- Controles de teclado y condición de fin de partida.
- Props del componente: `paused`, `onScoreChange`, `onLivesChange`, `onLevelChange`, `onGameOver`.

**Integración**
- Fichero del componente (`components/games/<Nombre>Game.tsx`) y play-page (`app/games/<id>/play/page.tsx` o `app/jugar/<id>/play/page.tsx`).
- `dynamic(..., { ssr: false })` para el canvas.
- Doble HUD: el canvas conserva su HUD interno; React refleja los mismos valores.
- Solo se elimina el overlay canvas de game over; lo sustituye el modal React.
- Pausa controlada por prop desde la plataforma.

**Leaderboard**
- Seed `INSERT INTO games` listo para pegar en el SQL Editor.
- Lectura del top 10 por juego en `app/jugar/[id]/page.tsx` (ya lo hace; no requiere cambios salvo el seed).
- Aparición automática en `/games` y en los tabs de `/salon`.
- Estado vacío: "Sé el primero en entrar al salón de la fama".
- Guardado al confirmar el modal: `localStorage['av_player_name']` + insert en `scores` con `{ game_id, player_name, score, user_id: null }` + `saved: true` para evitar doble envío.

**Verificación**
- `npx tsc --noEmit` y `npm run build` sin errores.
- Rutas `/games`, `/games/<id>` o `/jugar/<id>`, `/salon`.
- Partida completa → modal → nombre pre-rellenado → guardar → el score aparece al recargar.

## Reglas estrictas

- **Nunca escribas código durante este comando.** Solo el `.md` de la spec al final.
- **Nunca propongas implementar la spec después de guardarla.** Tu trabajo termina al escribir el fichero. El usuario ejecuta `/spec-impl` cuando quiera.
- **Nunca asumas decisiones que el usuario no confirmó.** Si falta información, pregunta en la Fase 2.
- **No re-preguntes en la Fase 3 lo ya respondido en la Fase 2.**
- **Si el usuario quiere saltarse la Fase 2**, recuérdale: "Las preguntas de ahora ahorran horas después. ¿Seguro que quieres saltarlas?". Si insiste, respétalo y regístralo en Decisions ("Definición rápida sin aclaración detallada").
- **Si la feature es demasiado grande** (no cabe en una frase, toca más de tres áreas, requiere decisiones en cuatro o más dominios), propón dividirla en dos specs.

## Tono al preguntar

Directo y específico. No te disculpes por preguntar. Nada de "si no te importa..." o "podrías quizás...". Usa preguntas concretas, una por línea cuando sean varias, y numéralas.

Ejemplo de bloque bien formado:

> Antes de escribir el modelo de datos necesito aclarar tres cosas:
>
> 1. **Origen.** ¿ parte de `references/started-games/03-tetris/` o se crea desde cero? Recomendación: tetris, porque ya tiene loop y HUD resueltos.
> 2. **Canvas.** ¿ 300×600 como el original o 800×600 como el resto de la plataforma? Recomendación: 300×600 para no deformar la rejilla.
> 3. **Ruta.** ¿ play-page dedicada `app/games/tetris/play/page.tsx` o la genérica `/jugar/tetris/player`? Recomendación: dedicada, aísla el juego y evita condicionales.

## Argumentos

`$ARGUMENTS` es **la descripción del juego**, no el nombre del fichero. Úsalo como punto de partida de la Fase 1 y deriva el slug del objetivo en la Fase 4.

Si `$ARGUMENTS` es un único token kebab-case sin espacios (ej. `/add-game tetris`), es ambiguo entre descripción y slug: úsalo como slug y como semilla de la descripción, sin pedir confirmación.

Si invocan `/add-game` sin argumentos, empieza pidiendo la descripción de una frase.