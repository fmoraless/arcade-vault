# Juegos Implementados - ARCADE VAULT

## Juegos Totamente Implementados (con código, canvas y Supabase)

Estos juegos tienen páginas completas, game loops, HUDs y conexión a Supabase para puntuaciones.

### 1. Asteroids
- **Ruta**: `app/asteroids/page.tsx`
- **Canvas**: 800×600 px
- **Controles**: Flechas ← → para mover, ↑ para thrust, Space para disparar
- **Objetivo**: Destroy asteroids, avoid collisions, survive as long as possible
- **Puntuaciones**: Guardadas en `localStorage` (clave `av_scores`) y Supabase tabla `scores`
- **HUD**: Puntuación, vidas, nivel, indicador 3X
- **Modal Game Over**: Guarda iniciales, toast "PUNTUACIÓN GUARDADA"
- **Espec**: `specs/05-juego-asteroides.md` (Aprobado)
- **Seed Supabase**: `('asteroids', 'ASTEROIDS', ..., 'SHOOTER', 'cover-rocas', 'yellow', 41200, '15.6K')`

### 2. Tetris
- **Ruta**: `app/tetris/page.tsx`
- **Canvas**: 300×600 px (COLS=10, ROWS=20, BLOCK=30)
- **Controles**: ← → mover, ↑/X rotar, ↓ soft drop, Space hard drop
- **Objetivo**: Encajar piezas tetrominos, limpiar líneas, alcanzar mayor puntuación
- **Puntuaciones**: Guardadas en `localStorage` y Supabase tabla `scores` con iniciales
- **HUD lateral**: SCORE / LINES / LEVEL / NEXT pieza
- **Modal Game Over**: Guardar nombre, persiste en `localStorage['av_player_name']`
- **Espec**: `specs/08-juego-tetris.md` (Aprobado)
- **Seed Supabase**: `('tetris', 'TETRIS', ..., 'PUZZLE', 'cover-tetro', 'magenta', 0, '0')`

## Juegos en la Biblioteca (datos mock, tarjetas interactivas)

Estos juegos aparecen en la biblioteca con sus tarjetas, datos y leaderboards simulados. Tienen interfaz visual pero no canvas/juego jugable completo.

### 3. Bloque Buster
- **ID**: `bloque-buster`
- **Categoría**: ARCADE
- **Color**: cyan
- **Mejor puntuación**: 28,450
- **Partidas**: 12.4K
- **Descripción corta**: "Rebota la pelota y destruye muros de neón."
- **Cover**: `cover-bricks`

### 4. Caída
- **ID**: `caida`
- **Categoría**: PUZZLE
- **Color**: magenta
- **Mejor puntuación**: 184,220
- **Partidas**: 31.8K
- **Descripción corta**: "Encaja las piezas antes de que el techo te aplaste."
- **Cover**: `cover-tetro`

### 5. Serpentina
- **ID**: `serpentina`
- **Categoría**: ARCADE
- **Color**: green
- **Mejor puntuación**: 7,820
- **Partidas**: 9.1K
- **Descripción corta**: "Crece sin morder tu propia cola."
- **Cover**: `cover-snake`

### 6. Glotón
- **ID**: `gloton`
- **Categoría**: ARCADE
- **Color**: yellow
- **Mejor puntuación**: 96,400
- **Partidas**: 27.2K
- **Descripción corta**: "Devora puntos y escapa de los fantasmas."
- **Cover**: `cover-glot`

### 7. Invasores
- **ID**: `invasores`
- **Categoría**: SHOOTER
- **Color**: green
- **Mejor puntuación**: 54,190
- **Partidas**: 18.0K
- **Descripción corta**: "Defiende el planeta de filas alienígenas."
- **Cover**: `cover-invaders`

### 8. Rocas
- **ID**: `rocas`
- **Categoría**: SHOOTER
- **Color**: yellow
- **Mejor puntuación**: 41,200
- **Partidas**: 15.6K
- **Descripción corta**: "Pulveriza asteroides en gravedad cero."
- **Cover**: `cover-rocas`

### 9. Ranaria
- **ID**: `ranaria`
- **Categoría**: ARCADE
- **Color**: green
- **Mejor puntuación**: 18,900
- **Partidas**: 6.4K
- **Descripción corta**: "Cruza la autopista de pixeles."
- **Cover**: `cover-rana`

### 10. Duelo Pixel
- **ID**: `duelo-pixel`
- **Categoría**: VERSUS
- **Color**: cyan
- **Mejor puntuación**: 24
- **Partidas**: 4.2K
- **Descripción corta**: "Dos paletas. Una pelota. Reflejos máximos."
- **Cover**: `cover-duelo`

## Resumen

- **Total de juegos en la base de datos mock**: 8 (lib/data.ts)
- **Juegos con implementación completa + canvas**: 2 (Asteroids, Tetris)
- **Juegos en Supabase schema**: 2 (asteroids, tetris - son los mismos de arriba)
- **Juegos visibles en la Biblioteca**: 8 (tarjetas con datos mock)
- **Juegos con página detalle**: 8 (rutas `/jugar/[id]`)
- **Juegos con página jugador**: 8 (rutas `/jugar/[id]/player`)

## Estructura de Datos

### Tipo Game (lib/data.ts)
```typescript
export type Game = {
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
```

### Tipo GamesRow (lib/supabase/types.ts)
```typescript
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
```

### Tipo ScoreRow (lib/supabase/types.ts)
```typescript
export type ScoreRow = {
  id: string;
  created_at: string;
  game_id: string;
  score: number;
  name: string;
  played_at: string;
};
```

## Estado Actual

- ✅ **Asteroids**: Página completa, canvas, game loop, HUD, guardar puntuaciones
- ✅ **Tetris**: Página completa, canvas 300×600, game loop, HUD lateral, guardar puntuaciones
- ✅ **Biblioteca (/games)**: 8 juegos con tarjetas, buscador, filtros por categoría
- ✅ **Salón de la Fama (/salon)**: Leaderboard con tabs por juego, podio top 3, tabla escalonada
- ✅ **Autenticación (/auth)**: Pantalla visual con pestañas login/registro, campos, botón invitado
- ✅ **Acerca de (/about)**: Página con hero, misión, 3 highlights, formulario Resend contacto
- ✅ **Navbar**: Fija con logo, enlaces activos, contador de créditos, menú móvil
- ✅ **Supabase**: Tablas `games` y `scores` con seed, tipos TypeScript, políticas RLS públicas
- ✅ **localStorage**: Claves `av_scores` (puntuaciones) y `av_user` (nombre invitado)

## Próximos Juegos para Implementar

Los siguientes juegos de la biblioteca pueden ser próximos a recibir implementación canvas completa siguiendo el patrón de Asteroids y Tetris:

1. **Glotón** - Ya tiene cover CSS y lógica de juego similar a otros arcade
2. **Invasores** - Shooter con patrón de filas de aliens
3. **Duelo Pixel** - Versus mode con dos paletas