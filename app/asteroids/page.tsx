"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import { createClient } from "@/lib/supabase-client";

const W = 800;
const H = 600;
const STORAGE_KEY = "av_scores";

function readScores(): Array<{ game: string; score: number; name: string; at: number }> {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Array<{ game: string; score: number; name: string; at: number }>) : [];
  } catch {
    return [];
  }
}

function writeScores(scores: Array<{ game: string; score: number; name: string; at: number }>) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // ignore
  }
}

// ── Input ─────────────────────────────────────────────────────────────────────

const keys: Record<string, boolean> = {};
const justPressed: Record<string, boolean> = {};

function handleKeyDown(e: KeyboardEvent) {
  if (!keys[e.code]) justPressed[e.code] = true;
  keys[e.code] = true;
}

function handleKeyUp(e: KeyboardEvent) {
  keys[e.code] = false;
}

function pressed(code: string): boolean {
  const val = justPressed[code];
  justPressed[code] = false;
  return val;
}

// ── Utils ─────────────────────────────────────────────────────────────────────

function wrap(v: number, max: number): number {
  return ((v % max) + max) % max;
}

function dist(a: { x: number; y: number }, b: { x: number; y: number }): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function randInt(min: number, max: number): number {
  return Math.floor(rand(min, max + 1));
}

// ── Classes ──────────────────────────────────────────────────────────────────

class Bullet {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  radius = 0;
  ttl = 0;
  dead = false;

  constructor(x: number, y: number, angle: number) {
    this.x = x;
    this.y = y;
    const SPEED = 520;
    this.vx = Math.cos(angle) * SPEED;
    this.vy = Math.sin(angle) * SPEED;
    this.ttl = 1.1;
    this.radius = 2;
    this.dead = false;
  }

  update(dt: number) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

const RADII = [0, 16, 30, 50];
const SPEEDS = [0, 85, 55, 32];
const POINTS = [0, 100, 50, 20];

class Asteroid {
  x = 0;
  y = 0;
  size = 0;
  radius = 0;
  vx = 0;
  vy = 0;
  rotSpeed = 0;
  rot = 0;
  verts: Array<[number, number]> = [];
  dead = false;

  constructor(x: number, y: number, size = 3) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.radius = RADII[size];
    this.dead = false;

    const angle = rand(0, Math.PI * 2);
    const speed = SPEEDS[size] + rand(-15, 15);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.rotSpeed = rand(-1.2, 1.2);
    this.rot = rand(0, Math.PI * 2);

    const n = randInt(8, 13);
    this.verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = this.radius * rand(0.6, 1.0);
      this.verts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
  }

  update(dt: number) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.rot += this.rotSpeed * dt;
  }

  split(): Asteroid[] {
    if (this.size <= 1) return [];
    return [
      new Asteroid(this.x, this.y, this.size - 1),
      new Asteroid(this.x, this.y, this.size - 1),
    ];
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(this.verts[0][0], this.verts[0][1]);
    for (let i = 1; i < this.verts.length; i++)
      ctx.lineTo(this.verts[i][0], this.verts[i][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }
}

const POWERUP_DROP_CHANCE = 0.15;
const POWERUP_DURATION = 5;
const POWERUP_TTL = 12;

class PowerUp {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  radius = 0;
  ttl = 0;
  dead = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(20, 40);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.radius = 12;
    this.ttl = POWERUP_TTL;
    this.dead = false;
  }

  update(dt: number) {
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.ttl < 2 && Math.floor(this.ttl * 8) % 2 === 0) return;
    const pulse = 0.85 + Math.sin(performance.now() / 150) * 0.15;
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(Math.PI / 4);
    ctx.strokeStyle = "#0ff";
    ctx.lineWidth = 2;
    const r = this.radius * pulse;
    ctx.strokeRect(-r, -r, r * 2, r * 2);
    ctx.restore();
    ctx.fillStyle = "#0ff";
    ctx.font = "bold 12px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("3X", this.x, this.y);
  }
}

class Particle {
  x = 0;
  y = 0;
  vx = 0;
  vy = 0;
  life = 0;
  ttl = 0;
  dead = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
    const angle = rand(0, Math.PI * 2);
    const speed = rand(30, 130);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = rand(0.4, 1.1);
    this.ttl = this.life;
    this.dead = false;
  }

  update(dt: number) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.ttl -= dt;
    if (this.ttl <= 0) this.dead = true;
  }

  draw(ctx: CanvasRenderingContext2D) {
    const alpha = this.ttl / this.life;
    ctx.strokeStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.vx * 0.05, this.y - this.vy * 0.05);
    ctx.stroke();
  }
}

class Ship {
  x = 0;
  y = 0;
  angle = 0;
  vx = 0;
  vy = 0;
  radius = 12;
  thrusting = false;
  invincible = 0;
  shootCooldown = 0;
  dead = false;
  tripleShot = 0;

  constructor() {
    this.tripleShot = 0;
    this.reset();
  }

  reset() {
    this.x = W / 2;
    this.y = H / 2;
    this.angle = -Math.PI / 2;
    this.vx = 0;
    this.vy = 0;
    this.radius = 12;
    this.thrusting = false;
    this.invincible = 3;
    this.shootCooldown = 0;
    this.dead = false;
    this.tripleShot = 0;
  }

  update(dt: number) {
    if (this.dead) return;
    if (this.invincible > 0) this.invincible -= dt;
    if (this.shootCooldown > 0) this.shootCooldown -= dt;
    if (this.tripleShot > 0) this.tripleShot -= dt;

    const ROT = 3.5;
    const THRUST = 260;
    const DRAG = 0.987;

    if (keys["ArrowLeft"]) this.angle -= ROT * dt;
    if (keys["ArrowRight"]) this.angle += ROT * dt;

    this.thrusting = !!keys["ArrowUp"];
    if (this.thrusting) {
      this.vx += Math.cos(this.angle) * THRUST * dt;
      this.vy += Math.sin(this.angle) * THRUST * dt;
    }

    this.vx *= DRAG;
    this.vy *= DRAG;
    this.x = wrap(this.x + this.vx * dt, W);
    this.y = wrap(this.y + this.vy * dt, H);
  }

  tryShoot(): Bullet[] {
    if (this.shootCooldown > 0 || this.dead) return [];
    this.shootCooldown = 0.2;
    const NOSE = 21;
    const ox = this.x + Math.cos(this.angle) * NOSE;
    const oy = this.y + Math.sin(this.angle) * NOSE;
    if (this.tripleShot > 0) {
      return [
        new Bullet(ox, oy, this.angle - 0.18),
        new Bullet(ox, oy, this.angle),
        new Bullet(ox, oy, this.angle + 0.18),
      ];
    }
    return [new Bullet(ox, oy, this.angle)];
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.dead) return;
    if (this.invincible > 0 && Math.floor(this.invincible * 8) % 2 === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(-12, -9);
    ctx.lineTo(-7, 0);
    ctx.lineTo(-12, 9);
    ctx.closePath();
    ctx.stroke();

    if (this.thrusting && Math.random() > 0.35) {
      ctx.beginPath();
      ctx.moveTo(-8, -4);
      ctx.lineTo(-8 - rand(6, 14), 0);
      ctx.lineTo(-8, 4);
      ctx.strokeStyle = "rgba(255, 130, 0, 0.85)";
      ctx.stroke();
    }

    ctx.restore();
  }
}

// ── Game State (module level, reset on init) ──────────────────────────────────

let ship: Ship;
let bullets: Bullet[] = [];
let asteroids: Asteroid[] = [];
let particles: Particle[] = [];
let powerUps: PowerUp[] = [];
let score = 0;
let lives = 3;
let level = 1;
let state: "playing" | "dead" | "gameover" = "playing";
let paused = false;
let deadTimer = 0;
let powerUpSpawned = false;
let killsSinceSpawn = 0;
let lastTime: number | null = null;
let frameId: number | null = null;
let onGameOverCallback: ((score: number) => void) | null = null;

function spawnAsteroids(count: number) {
  const SAFE_DIST = 130;
  for (let i = 0; i < count; i++) {
    let x: number, y: number;
    do {
      x = rand(0, W);
      y = rand(0, H);
    } while (Math.hypot(x - W / 2, y - H / 2) < SAFE_DIST);
    asteroids.push(new Asteroid(x, y, 3));
  }
}

function initGame() {
  ship = new Ship();
  bullets = [];
  asteroids = [];
  particles = [];
  powerUps = [];
  powerUpSpawned = false;
  killsSinceSpawn = 0;
  score = 0;
  lives = 3;
  level = 1;
  state = "playing";
  spawnAsteroids(4);
}

function nextLevel() {
  level++;
  bullets = [];
  particles = [];
  powerUps = [];
  powerUpSpawned = false;
  killsSinceSpawn = 0;
  ship.reset();
  spawnAsteroids(3 + level);
}

function explode(x: number, y: number, count = 8) {
  for (let i = 0; i < count; i++) particles.push(new Particle(x, y));
}

function killShip() {
  explode(ship.x, ship.y, 14);
  ship.dead = true;
  lives--;
  if (lives <= 0) {
    state = "gameover";
    if (onGameOverCallback) onGameOverCallback(score);
  } else {
    state = "dead";
    deadTimer = 2;
  }
}

// ── Update ────────────────────────────────────────────────────────────────────

function update(dt: number) {
  if (state === "gameover") {
    if (pressed("Space")) initGame();
    particles.forEach((p) => p.update(dt));
    particles = particles.filter((p) => !p.dead);
    return;
  }

  if (state === "dead") {
    deadTimer -= dt;
    particles.forEach((p) => p.update(dt));
    particles = particles.filter((p) => !p.dead);
    asteroids.forEach((a) => a.update(dt));
    if (deadTimer <= 0) {
      state = "playing";
      ship.reset();
    }
    return;
  }

  // Disparar
  if (pressed("Space")) {
    bullets.push(...ship.tryShoot());
  }

  ship.update(dt);
  bullets.forEach((b) => b.update(dt));
  asteroids.forEach((a) => a.update(dt));
  particles.forEach((p) => p.update(dt));
  powerUps.forEach((p) => p.update(dt));

  bullets = bullets.filter((b) => !b.dead);
  particles = particles.filter((p) => !p.dead);
  powerUps = powerUps.filter((p) => !p.dead);

  // Power-up colección
  for (const p of powerUps) {
    if (!p.dead && dist({ x: ship.x, y: ship.y }, { x: p.x, y: p.y }) < ship.radius + p.radius) {
      p.dead = true;
      ship.tripleShot = POWERUP_DURATION;
    }
  }

  // Bala vs asteroide
  const newAsteroids: Asteroid[] = [];
  for (const b of bullets) {
    for (const a of asteroids) {
      if (!a.dead && !b.dead && dist(b, a) < a.radius) {
        b.dead = true;
        a.dead = true;
        score += POINTS[a.size];
        explode(a.x, a.y, a.size * 5);
        newAsteroids.push(...a.split());
        if (!powerUpSpawned) {
          killsSinceSpawn++;
          const guaranteed = killsSinceSpawn >= 5;
          if (guaranteed || Math.random() < POWERUP_DROP_CHANCE) {
            powerUps.push(new PowerUp(a.x, a.y));
            powerUpSpawned = true;
          }
        }
      }
    }
  }
  asteroids = asteroids.filter((a) => !a.dead).concat(newAsteroids);
  bullets = bullets.filter((b) => !b.dead);

  // Nave vs asteroide
  if (ship.invincible <= 0) {
    for (const a of asteroids) {
      if (dist({ x: ship.x, y: ship.y }, { x: a.x, y: a.y }) < ship.radius + a.radius * 0.82) {
        killShip();
        break;
      }
    }
  }

  // Nivel completado
  if (asteroids.length === 0) nextLevel();
}

// ── Draw ──────────────────────────────────────────────────────────────────────

function drawLifeIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 2);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = 1.2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(9, 0);
  ctx.lineTo(-6, -5);
  ctx.lineTo(-3, 0);
  ctx.lineTo(-6, 5);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

function drawHUD(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#fff";
  ctx.font = "15px monospace";

  ctx.textAlign = "left";
  ctx.fillText(`PUNTUACIÓN ${score.toLocaleString("es-ES")}`, 14, 26);

  ctx.textAlign = "center";
  ctx.fillText(`NIVEL ${String(level).padStart(2, "0")}`, W / 2, 26);

  for (let i = 0; i < lives; i++) drawLifeIcon(ctx, W - 16 - i * 22, 18);

  if (ship.tripleShot > 0) {
    ctx.textAlign = "left";
    ctx.fillStyle = "#0ff";
    ctx.fillText(`3X ${ship.tripleShot.toFixed(1)}s`, 14, 46);
  }
}

function drawOverlay(ctx: CanvasRenderingContext2D, title: string, sub: string) {
  ctx.textAlign = "center";
  ctx.fillStyle = "#fff";
  ctx.font = "bold 46px monospace";
  ctx.fillText(title, W / 2, H / 2 - 18);
  ctx.font = "18px monospace";
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.fillText(sub, W / 2, H / 2 + 22);
}

function draw(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  particles.forEach((p) => p.draw(ctx));
  asteroids.forEach((a) => a.draw(ctx));
  powerUps.forEach((p) => p.draw(ctx));
  bullets.forEach((b) => b.draw(ctx));
  ship.draw(ctx);

  drawHUD(ctx);

  if (state === "gameover")
    drawOverlay(ctx, "GAME OVER", `PUNTAJE: ${score.toLocaleString("es-ES")}`);
}

// ── Loop ──────────────────────────────────────────────────────────────────────

function loop(ts: number) {
  const dt = lastTime === null ? 0 : Math.min((ts - lastTime) / 1000, 0.05);
  lastTime = ts;
  if (!paused) update(dt);
  if (ctxRef.current) draw(ctxRef.current);
  frameId = requestAnimationFrame(loop);
}

const ctxRef = { current: null as CanvasRenderingContext2D | null };

// ── React Component ──────────────────────────────────────────────────────────

export default function AsteroidsPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [saved, setSaved] = useState(false);
  const [initials, setInitials] = useState("");
  const [isPaused, setIsPaused] = useState(false);

  const handleGameOver = useCallback((sc: number) => {
    setFinalScore(sc);
    setShowSaveForm(false);
    setSaved(false);
    setInitials("");
  }, []);

  const handleSave = async () => {
    if (finalScore === null) return;
    // Guardar en Supabase
    const supabase = createClient();
    const { error } = await supabase.from("scores").insert({
      game_id: "asteroids",
      score: finalScore,
      name: initials || "AAA",
      played_at: new Date().toISOString(),
    });
    if (error) {
      console.error("Error saving score:", error);
      // Fallback a localStorage
      const all = readScores();
      all.push({ game: "asteroids", score: finalScore, name: initials || "AAA", at: Date.now() });
      writeScores(all);
    }
    setSaved(true);
    setShowSaveForm(false);
  };

  const handlePlayAgain = () => {
    setFinalScore(null);
    setShowSaveForm(false);
    setSaved(false);
    setInitials("");
    initGame();
  };

  const handleBack = () => {
    router.push("/");
  };

  const togglePause = () => {
    const next = !isPaused;
    setIsPaused(next);
    paused = next;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctxRef.current = ctx;
    onGameOverCallback = handleGameOver;

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    initGame();
    lastTime = null;
    frameId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      if (frameId !== null) cancelAnimationFrame(frameId);
    };
  }, [handleGameOver]);

  return (
    <main className="av-main fade-in">
      <div
        style={{
          position: "relative",
          width: W,
          height: H,
          margin: "0 auto",
          border: "1px solid #222",
        }}
      >
        <canvas ref={canvasRef} width={W} height={H} style={{ display: "block" }} />
        <div style={{ display: "flex", gap: 10, marginTop: 12, justifyContent: "center" }}>
          <button className="btn" onClick={togglePause} style={{ width: "120px", padding: "10px" }}>
            {isPaused ? "REANUDAR" : "PAUSA"}
          </button>
          <button className="btn magenta" onClick={handleBack} style={{ width: "120px", padding: "10px" }}>
            SALIR
          </button>
        </div>
        {finalScore !== null && (
          <div
            className="modal-bd"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0,0,0,0.8)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
            }}
          >
            <div className="modal" style={{ maxWidth: 400 }}>
              <h2>FIN DEL JUEGO</h2>
              <div className="final-label">PUNTUACIÓN FINAL</div>
              <div className="final">{finalScore.toLocaleString("es-ES")}</div>

              {!showSaveForm && !saved && (
                <div className="actions">
                  <button className="btn yellow" onClick={() => setShowSaveForm(true)}>
                    GUARDAR PUNTUACIÓN
                  </button>
                </div>
              )}

              {showSaveForm && (
                <div className="input-row">
                  <input
                    value={initials}
                    onChange={(e) =>
                      setInitials(e.target.value.toUpperCase().slice(0, 3))
                    }
                    placeholder="TUS INICIALES"
                    maxLength={3}
                    autoFocus
                  />
                  <button className="btn yellow" onClick={handleSave}>
                    GUARDAR PUNTUACIÓN
                  </button>
                </div>
              )}

              {saved && <div className="toast-saved">▸ PUNTUACIÓN GUARDADA_</div>}

              {!showSaveForm && (
                <div className="actions">
                  <button className="btn" onClick={handlePlayAgain}>
                    JUGAR DE NUEVO
                  </button>
                  <button className="btn magenta" onClick={handleBack}>
                    VOLVER AL VAULT
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}