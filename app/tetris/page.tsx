"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Tetris — play-page dedicada.
 *
 * Canvas 300×600 (COLS=10, ROWS=20, BLOCK=30) con game loop y HUD lateral.
 *
 * Bugs corregidos en esta versión:
 * - El juego TERMINA al perder: `spawn()` colisiona → `endGame()` → modal Game Over.
 * - El HUD (SCORE / LINES / LEVEL) se actualiza en tiempo real vía estado React.
 * - El modal Game Over permite guardar el nombre y persiste en localStorage + Supabase.
 */

const COLS = 10;
const ROWS = 20;
const BLOCK = 30;
const W = COLS * BLOCK; // 300
const H = ROWS * BLOCK; // 600

const COLORS: Array<string | null> = [
  null,
  "#4dd0e1",
  "#ffd54f",
  "#ba68c8",
  "#81c784",
  "#e57373",
  "#90caf9",
  "#ffb74d",
  "#9e9e9e",
];

const PIECES: Array<number[][] | null> = [
  null,
  [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]], // I
  [[2,2],[2,2]], // O
  [[0,3,0],[3,3,3],[0,0,0]], // T
  [[0,4,4],[4,4,0],[0,0,0]], // S
  [[5,5,0],[0,5,5],[0,0,0]], // Z
  [[6,0,0],[6,6,6],[0,0,0]], // J
  [[0,0,7],[7,7,7],[0,0,0]], // L
  [[8,8,8],[8,0,8],[8,8,8]], // N (tuerca)
];

const LINE_SCORES = [0, 100, 300, 500, 800];

interface TetrisPiece {
  type: number;
  shape: number[][];
  x: number;
  y: number;
}

// ── Estado del juego a nivel de módulo ────────────────────────────────────

let board: number[][] = [];
let current: TetrisPiece | null = null;
let next: TetrisPiece | null = null;
let paused = false;
let gameOver = false;
let dropAccum = 0;
let dropInterval = 1000;
let lastTime: number | null = null;
let animId: number | null = null;
let score = 0;
let lines = 0;
let level = 1;

// Callbacks hacia React (se reasignan desde el componente)
let cbScore: (v: number) => void = () => {};
let cbLines: (v: number) => void = () => {};
let cbLevel: (v: number) => void = () => {};
let cbOver: (v: number) => void = () => {};

const ctxRef = { current: null as CanvasRenderingContext2D | null };

function createBoard(): number[][] {
  return Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
}

function randomPiece(): TetrisPiece {
  const type = Math.floor(Math.random() * 8) + 1;
  const shape = (PIECES[type] as number[][]).map((row) => [...row]);
  return { type, shape, x: Math.floor(COLS / 2) - Math.floor(shape[0].length / 2), y: 0 };
}

function collide(shape: number[][], ox: number, oy: number, b: number[][]): boolean {
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      const nx = ox + c, ny = oy + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
      if (ny >= 0 && b[ny][nx]) return true;
    }
  return false;
}

function rotateCW(shape: number[][]): number[][] {
  const rows = shape.length, cols = shape[0].length;
  const result = Array.from({ length: cols }, () => new Array(rows).fill(0));
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) result[c][rows - 1 - r] = shape[r][c];
  return result;
}

function tryRotate(): void {
  if (!current) return;
  const rotated = rotateCW(current.shape);
  const kicks = [0, -1, 1, -2, 2];
  for (const kick of kicks) {
    if (!collide(rotated, current.x + kick, current.y, board)) {
      current.shape = rotated; current.x += kick; return;
    }
  }
}

function merge(): void {
  if (!current) return;
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c])
        board[current.y + r][current.x + c] = current.shape[r][c];
}

function clearLines(): number {
  let cleared = 0;
  for (let r = ROWS - 1; r >= 0; r--) {
    if (board[r].every((v) => v !== 0)) {
      board.splice(r, 1); board.unshift(new Array(COLS).fill(0));
      cleared++; r++;
    }
  }
  return cleared;
}

function ghostY(): number {
  if (!current) return 0;
  let gy = current.y;
  while (!collide(current.shape, current.x, gy + 1, board)) gy++;
  return gy;
}

function drawBlock(ctx: CanvasRenderingContext2D, x: number, y: number, colorIndex: number, size: number, alpha = 1): void {
  if (!colorIndex) return;
  const color = COLORS[colorIndex] as string;
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, size - 2);
  ctx.fillStyle = "rgba(255,255,255,0.12)";
  ctx.fillRect(x * size + 1, y * size + 1, size - 2, 4);
  ctx.globalAlpha = 1;
}

function drawGrid(ctx: CanvasRenderingContext2D): void {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--line");
  ctx.strokeStyle = raw ? raw : "rgba(0,245,255,0.18)";
  ctx.lineWidth = 0.5;
  for (let c = 1; c < COLS; c++) {
    ctx.beginPath(); ctx.moveTo(c * BLOCK, 0); ctx.lineTo(c * BLOCK, ROWS * BLOCK); ctx.stroke();
  }
  for (let r = 1; r < ROWS; r++) {
    ctx.beginPath(); ctx.moveTo(0, r * BLOCK); ctx.lineTo(COLS * BLOCK, r * BLOCK); ctx.stroke();
  }
}

function draw(): void {
  const ctx = ctxRef.current;
  if (!ctx || !current) return;
  ctx.clearRect(0, 0, W, H);
  drawGrid(ctx);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) drawBlock(ctx, c, r, board[r][c], BLOCK);
  const gy = ghostY();
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c]) drawBlock(ctx, current.x + c, gy + r, current.shape[r][c], BLOCK, 0.2);
  for (let r = 0; r < current.shape.length; r++)
    for (let c = 0; c < current.shape[r].length; c++)
      if (current.shape[r][c]) drawBlock(ctx, current.x + c, current.y + r, current.shape[r][c], BLOCK);
}

function drawNext(): void {
  const canvas = document.getElementById("next-canvas") as HTMLCanvasElement | null;
  if (!canvas || !next) return;
  const ctx = canvas.getContext("2d"); if (!ctx) return;
  const NB = 30;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const shape = next.shape;
  const offX = Math.floor((4 - shape[0].length) / 2);
  const offY = Math.floor((4 - shape.length) / 2);
  for (let r = 0; r < shape.length; r++)
    for (let c = 0; c < shape[r].length; c++)
      drawBlock(ctx, offX + c, offY + r, shape[r][c], NB);
}

function endGame(): void {
  gameOver = true;
  if (animId !== null) cancelAnimationFrame(animId);
  animId = null;
  cbOver(score); // dispara el modal Game Over en React
}

function spawn(): void {
  if (!next) next = randomPiece();
  current = next; next = randomPiece();
  if (collide(current.shape, current.x, current.y, board)) {
    endGame(); // el juego TERMINA cuando la nueva pieza no cabe
    return;
  }
  drawNext();
}

function lockPiece(): void {
  if (!current) return;
  merge();
  const cleared = clearLines();
  if (cleared) {
    lines += cleared;
    score += (LINE_SCORES[cleared] || 0) * level;
    level = Math.floor(lines / 10) + 1;
    dropInterval = Math.max(100, 1000 - (level - 1) * 90);
    cbLines(lines);
    cbScore(score);
    cbLevel(level);
  }
  spawn();
}

function softDrop(): void {
  if (!current) return;
  if (!collide(current.shape, current.x, current.y + 1, board)) {
    current.y++; score += 1;
    cbScore(score);
    draw();
  } else {
    lockPiece();
  }
}

function hardDrop(): void {
  if (!current) return;
  const gy = ghostY();
  score += (gy - current.y) * 2;
  cbScore(score);
  current.y = gy;
  lockPiece();
}

function move(dx: number): void {
  if (!current || paused || gameOver) return;
  if (!collide(current.shape, current.x + dx, current.y, board)) {
    current.x += dx; draw();
  }
}

function rotate(): void {
  if (!current || paused || gameOver) return;
  tryRotate(); draw();
}

function loop(ts: number): void {
  const dt = lastTime === null ? 0 : Math.min(ts - lastTime, 200);
  lastTime = ts;

  if (!paused && !gameOver) {
    dropAccum += dt;
    if (dropAccum >= dropInterval) {
      dropAccum = 0;
      if (!collide(current!.shape, current!.x, current!.y + 1, board)) current!.y++;
      else lockPiece();
    }
  }
  draw();
  animId = requestAnimationFrame(loop);
}

function initGame(pausedProp: boolean): void {
  board = createBoard(); score = 0; lines = 0; level = 1;
  paused = pausedProp; gameOver = false; dropInterval = 1000;
  dropAccum = 0; lastTime = null;
  next = randomPiece(); current = null;
  spawn();
  draw();
  lastTime = null;
  if (animId !== null) cancelAnimationFrame(animId);
  animId = requestAnimationFrame(loop);
}

const keys: Record<string, boolean> = {};

function handleKeyDown(e: KeyboardEvent): void {
  if (!keys[e.code]) keys[e.code] = true;
  if (paused || gameOver) return;
  switch (e.code) {
    case "ArrowLeft": e.preventDefault(); move(-1); break;
    case "ArrowRight": e.preventDefault(); move(1); break;
    case "ArrowDown": e.preventDefault(); softDrop(); break;
    case "ArrowUp": case "KeyX": e.preventDefault(); rotate(); break;
    case "Space": e.preventDefault(); hardDrop(); break;
  }
}

function handleKeyUp(e: KeyboardEvent): void { keys[e.code] = false; }

interface TetrisGameProps {
  paused: boolean;
  onScoreChange: (score: number) => void;
  onLinesChange: (lines: number) => void;
  onLevelChange: (level: number) => void;
  onGameOver: (finalScore: number) => void;
  onPauseChange?: (paused: boolean) => void;
}

const STORAGE_KEY = "av_player_name";

function TetrisGame({
  paused: pausedProp,
  onScoreChange,
  onLinesChange,
  onLevelChange,
  onGameOver,
  onPauseChange,
}: TetrisGameProps) {
  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // HUD reactivo
  const [hudScore, setHudScore] = useState(0);
  const [hudLines, setHudLines] = useState(0);
  const [hudLevel, setHudLevel] = useState(1);

  // Estado de pausa local (controlado por botones y prop externa)
  const [isPaused, setIsPaused] = useState(pausedProp);

  // Modal Game Over + guardado
  const [gameStatus, setGameStatus] = useState<"playing" | "gameOver">("playing");
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [name, setName] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? stored : "";
    } catch {
      return "";
    }
  });
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Conectar callbacks del motor → estado React (y props externas)
  useEffect(() => {
    cbScore = (v) => { setHudScore(v); onScoreChange(v); };
    cbLines = (v) => { setHudLines(v); onLinesChange(v); };
    cbLevel = (v) => { setHudLevel(v); onLevelChange(v); };
    cbOver = (v) => {
      setFinalScore(v);
      setGameStatus("gameOver");
      onGameOver(v);
    };
  }, [onScoreChange, onLinesChange, onLevelChange, onGameOver]);

  // Prop `paused` de la plataforma — sincroniza el motor (evita setState en efecto)
  useEffect(() => {
    paused = pausedProp;
    if (!pausedProp && !gameOver) lastTime = null;
  }, [pausedProp]);

  // Prop `paused` de la plataforma
  useEffect(() => {
    paused = pausedProp;
    if (!pausedProp && !gameOver) lastTime = null;
  }, [pausedProp]);

  // Persistir nombre en localStorage
  useEffect(() => {
    if (name) {
      try { localStorage.setItem(STORAGE_KEY, name); } catch {}
    }
  }, [name]);

  // Guardar puntuación
  const handleSave = async () => {
    if (!name || finalScore === null || saving || saved) return;
    setSaving(true);
    setSaveError(null);

    try {
      try {
        const { createClient } = await import("@/lib/supabase-client");
        const supabase = createClient();
        const { error } = await supabase.from("scores").insert({
          game_id: "tetris", score: finalScore, name,
          played_at: new Date().toISOString(),
        });
        if (error) throw error;
      } catch (e) {
        console.error("Error guardando score en Supabase:", e);
        const all = JSON.parse(localStorage.getItem("av_scores") || "[]") as Array<{ game: string; score: number; name: string; at: number }>;
        all.push({ game: "tetris", score: finalScore, name, at: Date.now() });
        localStorage.setItem("av_scores", JSON.stringify(all));
      }

      setName("");
      setSaved(true);
    } catch (e) {
      console.error("Error guardando score localmente:", e);
      setSaveError("No se pudo guardar la puntuación. Inténtalo de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const handlePlayAgain = () => {
    initGame(pausedProp);
    setGameStatus("playing");
    setFinalScore(null);
    setSaved(false);
    setSaveError(null);
  };

  const togglePause = () => {
    const next = !isPaused;
    setIsPaused(next);
    paused = next;
    if (!next && !gameOver) lastTime = null;
    onPauseChange?.(next);
  };

  useEffect(() => {
    const canvas = boardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    ctxRef.current = ctx;
    initGame(pausedProp);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      if (animId !== null) cancelAnimationFrame(animId);
    };
  }, [pausedProp]);

  return (
    <main className="av-main fade-in" style={{ display: "flex", gap: 32, alignItems: "flex-start", justifyContent: "center", padding: 40 }}>
      <div style={{ position: "relative", width: W, height: H, border: "1px solid var(--line)", background: "#000" }}>
        <canvas ref={boardCanvasRef} width={W} height={H} style={{ display: "block" }} />
        <div style={{ display: "flex", gap: 10, marginTop: 8, justifyContent: "center" }}>
          <button className="btn" onClick={togglePause} style={{ width: "100%", padding: "12px" }}>
            {isPaused ? "REANUDAR" : "PAUSA"}
          </button>
          <button className="btn magenta" onClick={() => window.location.href = "/"} style={{ width: "100%", padding: "12px" }}>
            SALIR
          </button>
        </div>
        {gameStatus === "gameOver" && finalScore !== null && (
          <div className="modal-bd" style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.8)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 }}>
            <div className="modal" style={{ maxWidth: 340, width: "90%" }}>
              <h2>GAME OVER</h2>
              <div className="final-label">PUNTUACIÓN FINAL</div>
              <div className="final">{finalScore.toLocaleString("es-ES")}</div>

              {!saved && (
                <div style={{ margin: "20px 0" }}>
                  <label style={{ display: "block", marginBottom: "8px", color: "var(--ink)", fontFamily: "var(--mono)" }}>
                    Tu nombre: <span style={{ color: "var(--cyan)" }}>{name || "—"}</span>
                  </label>
                </div>
              )}

              {!saved && (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", margin: "20px 0" }}>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value.slice(0, 3).toUpperCase())}
                    placeholder="TUS INICIALES"
                    maxLength={3}
                    autoFocus
                    disabled={saving}
                  />
                  <button className="btn yellow" onClick={handleSave} disabled={saving || !name} style={{ width: "100%", padding: "12px" }}>
                    {saving ? "GUARDANDO..." : "GUARDAR PUNTUACIÓN"}
                  </button>
                  {saveError && <p role="alert" style={{ color: "var(--magenta)", margin: 0 }}>{saveError}</p>}
                </div>
              )}

              {saved && (
                <div style={{ marginTop: "15px", textAlign: "center" }}>
                  <span className="toast-saved">▸ PUNTUACIÓN GUARDADA_</span>
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "center", gap: "12px", marginTop: "20px" }}>
                <button className="btn" onClick={handlePlayAgain} disabled={saving} style={{ width: "120px", padding: "8px" }}>
                  JUGAR DE NUEVO
                </button>
                <button className="btn magenta" onClick={() => window.location.href = "/"} disabled={saving} style={{ width: "120px", padding: "8px" }}>
                  VOLVER AL VAULT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <aside style={{ display: "flex", flexDirection: "column", gap: 16, width: 220 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="pixel" style={{ fontSize: 11, color: "var(--ink-dim)" }}>SCORE</span>
          <span className="pixel neon-cyan" style={{ fontSize: 18 }}>{hudScore.toLocaleString("es-ES")}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="pixel" style={{ fontSize: 11, color: "var(--ink-dim)" }}>LINES</span>
          <span className="pixel neon-yellow" style={{ fontSize: 18 }}>{hudLines}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="pixel" style={{ fontSize: 11, color: "var(--ink-dim)" }}>LEVEL</span>
          <span className="pixel neon-magenta" style={{ fontSize: 18 }}>{hudLevel}</span>
        </div>

        <div style={{ border: "1px solid var(--line-2)", padding: 10, background: "var(--bg-2)" }}>
          <span className="pixel" style={{ fontSize: 11, color: "var(--ink-dim)", display: "block", marginBottom: 8 }}>NEXT</span>
          <canvas id="next-canvas" width={120} height={120} style={{ display: "block", margin: "0 auto" }} />
        </div>

        <div style={{ border: "1px solid var(--line-2)", padding: 10, background: "var(--bg-2)" }}>
          <span className="pixel" style={{ fontSize: 11, color: "var(--ink-dim)", display: "block", marginBottom: 6 }}>CONTROLES</span>
          <ul style={{ margin: 0, paddingLeft: 16, fontSize: 11, color: "var(--ink-dim)", lineHeight: 1.8 }}>
            <li>← → mover</li>
            <li>↑ / X rotar</li>
            <li>↓ bajar</li>
            <li>Space caída</li>
          </ul>
        </div>
      </aside>
    </main>
  );
}

/** Página /tetris — valores por defecto para uso standalone. */
export default function TetrisPage() {
  return (
    <TetrisGame
      paused={false}
      onScoreChange={() => {}}
      onLinesChange={() => {}}
      onLevelChange={() => {}}
      onGameOver={() => {}}
    />
  );
}