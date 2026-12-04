# SPEC 05 — Juego de Asteroides independiente en Arcade Vault

> **Status:** Aprobado
> **Depends on:** SPEC 01 (01-pantallas-visuales-mvp.md) — implementada
> **Date:** 2026-12-03
> **Objective:** Implementar el primer juego de Asteroides como página independiente adaptada a la plataforma Next.js de Arcade Vault, usando el código canvas de referencia y puntuaciones en localStorage, con estados básicos de juego y UI visual/estática.

## Scope

**In:**

- Página independiente para el juego Asteroids (ruta dedicada, fuera del patrón /jugar/[id])
- Canvas de Asteroids basado en el código de references/started-games/02-asteroids/game.js
- Puntuaciones guardadas en localStorage (clave av_scores), compatibles con el formato existente de GamePlayerClient
- Estados básicos: puntuación, vidas, game over
- UI mínima: HUD de puntuación y vidas, overlay de game over, botón de reinicio/salir
- Todos los textos visibles en español

**Out of scope (para specs futuros):**

- Integración en el catálogo principal (no aparece en la biblioteca ni en lib/data.ts como juego del catálogo)
- Modal de guardar puntuación con iniciales ni toast "PUNTUACIÓN GUARDADA"
- Pantalla de pausa / reanudar compleja
- Conexión a Supabase para puntuaciones
- Juegos multijugador, editor visual, sincronización en la nube, app móvil nativa
- Tests automatizados

## Data model

Reusa el modelo existente de lib/data.ts para ScoreEntry (game, score, name, at) y el formato localStorage av_scores. No introduce nuevas estructuras de datos.

## Implementation plan

1. Crear la ruta de página independiente para Asteroids (app/asteroids/page.tsx). Verificación: la ruta carga sin errores en el navegador.
2. Portar el código canvas de references/started-games/02-asteroids/game.js al componente de cliente de Next.js. Verificación: el canvas se renderiza y muestra nave y asteroides en movimiento.
3. Añadir HUD básico con puntuación y vidas sobre el canvas. Verificación: se muestra puntuación y vidas en pantalla.
4. Implementar lógica de game over y reinicio. Verificación: al perder todas las vidas se muestra pantalla GAME OVER y se puede reiniciar.
5. Conectar puntuaciones a localStorage (clave av_scores) usando el mismo formato que GamePlayerClient. Verificación: al finalizar el juego se guarda la puntuación y se puede leer al recargar.
6. Verificación final: npx tsc --noEmit sin errores, npm run lint sin errores, npm run dev carga la página sin errores de consola.

## Acceptance criteria

- [ ] La página de Asteroids carga sin errores en el navegador
- [ ] El canvas muestra la nave y asteroides en movimiento
- [ ] La puntuación se muestra y se actualiza al destruir asteroides
- [ ] Las vidas se muestran y disminuyen al chocar con asteroides
- [ ] Al finalizar el juego se muestra pantalla de GAME OVER con puntuación final
- [ ] La puntuación se guarda en localStorage (clave av_scores) al finalizar
- [ ] Se puede reiniciar el juego desde la pantalla de game over
- [ ] npx tsc --noEmit no reporta errores de TypeScript
- [ ] npm run lint no reporta errores
- [ ] Todos los textos visibles están en español

## Decisions taken and discarded

- **Sí:** Página independiente (no en el catálogo principal). Razón: el usuario solicitó una página dedicada, fuera del patrón /jugar/[id].
- **Sí:** localStorage para puntuaciones (clave av_scores). Razón: consistencia con el resto de la plataforma y sin servidor hoy.
- **Sí:** Estados básicos (solo puntuación, vidas, game over). Razón: el usuario pidió estados básicos, sin modal de guardar ni pausa compleja.
- **Sí:** Visual/estático, no juego jugable con lógica completa. Razón: el usuario pidió una pantalla visual/estática, similar al reproductor actual.
- **Sí:** Usar el código canvas del Asteroides referencia como base. Razón: aprovechar el código existente en references/started-games/02-asteroids/.
- **No:** Integración en lib/data.ts y catálogo de juegos. Razón: es una página independiente, no una ficha de biblioteca.
- **No:** Modal de guardar puntuación con iniciales ni toast. Razón: el usuario pidió estados básicos.
- **No:** Pausa / reanudar compleja. Razón: el usuario pidió estados básicos.
- **No:** Supabase para puntuaciones. Razón: el usuario pidió localStorage.

## Identified risks

| Risk                                                                                   | Mitigation                                                                                                                   |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Código canvas del Asteroides referencia no integrado con React/Next.js                 | Envolver el canvas en un useEffect o componente client, asegurar cleanup correcto de event listeners y requestAnimationFrame |
| localStorage bloqueado en modo privado                                                 | Lectura/escritura envuelta en try/catch; el juego funciona sin persistir                                                     |
| Conflicto entre estado del juego y React (variables globales como en game.js original) | Aislar la lógica del juego en un componente client con refs o useState limitado                                              |

---

**Estado:** `Draft`. Cambiar a `Approved` una vez re-leído.

**Próximo paso:** una vez revisada y aprobada, ejecutar `/spec-impl 05-juego-asteroides` para implementarla.
