"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { HEART_PATH } from "./shared";

/**
 * One full-screen canvas for every celebratory effect on the birthday page:
 * confetti, sparks, hearts, fireworks and the pointer's sparkle trail. The
 * loop only runs while something is on screen.
 */

export const PALETTE = ["#ff7aa8", "#ffb3c8", "#ffd59a", "#f7b955", "#c6a8ff", "#ffffff", "#ff9e7a"];
const MAX = 2200;

type Kind = "confetti" | "spark" | "heart" | "rocket" | "glint";

type Particle = {
  kind: Kind;
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  age: number;
  ttl: number;
  size: number;
  color: string;
  rot: number;
  spin: number;
  tilt: number;
  flip: number;
  drag: number;
  gravity: number;
  shape: number;
  /** Rockets: colors of the burst. */
  burst?: string[];
};

export type Fx = {
  /** A cone of confetti from a point. Angle in degrees, 0 = up. */
  confetti(options: { x: number; y: number; angle?: number; spread?: number; count?: number; power?: number }): void;
  /** Confetti from both bottom corners. */
  cannons(): void;
  /** A round burst of sparks (and a few hearts). */
  burst(x: number, y: number, options?: { count?: number; colors?: string[]; power?: number }): void;
  /** Hearts floating up from a point. */
  hearts(x: number, y: number, count?: number): void;
  /** Fireworks across the sky for a while. */
  fireworks(duration?: number): void;
  /** A sparkle where the pointer is. */
  trail(x: number, y: number): void;
};

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

class Engine {
  private ctx: CanvasRenderingContext2D;
  private particles: Particle[] = [];
  private frame = 0;
  private last = 0;
  private width = 0;
  private height = 0;
  private heart = new Path2D(HEART_PATH);
  private show = 0;
  readonly calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d")!;
    this.resize();
  }

  resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.round(this.width * dpr);
    this.canvas.height = Math.round(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private n(count: number) {
    return Math.max(1, Math.round(this.calm ? count * 0.25 : count));
  }

  private add(p: Partial<Particle> & Pick<Particle, "kind" | "x" | "y">) {
    if (this.particles.length >= MAX) return;
    this.particles.push({
      px: p.x,
      py: p.y,
      vx: 0,
      vy: 0,
      age: 0,
      ttl: 1,
      size: 4,
      color: "#fff",
      rot: 0,
      spin: 0,
      tilt: Math.random() * Math.PI,
      flip: rand(4, 10),
      drag: 1,
      gravity: 0,
      shape: 0,
      ...p,
    });
    if (!this.frame) {
      this.last = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  confetti: Fx["confetti"] = ({ x, y, angle = 0, spread = 50, count = 90, power = 1 }) => {
    for (let i = 0; i < this.n(count); i++) {
      const a = ((angle + rand(-spread, spread) / 2 - 90) * Math.PI) / 180;
      const speed = rand(520, 1250) * power;
      const shape = Math.random() < 0.12 ? 2 : Math.random() < 0.35 ? 1 : 0;
      this.add({
        kind: "confetti",
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        ttl: rand(3, 5),
        size: shape === 2 ? rand(9, 13) : rand(6, 11),
        color: pick(PALETTE),
        rot: rand(0, Math.PI * 2),
        spin: rand(-6, 6),
        drag: rand(2.2, 3.2),
        gravity: rand(650, 900),
        shape,
      });
    }
  };

  cannons: Fx["cannons"] = () => {
    const h = this.height;
    const w = this.width;
    const power = Math.min(1.25, Math.max(0.7, h / 820));
    this.confetti({ x: -10, y: h + 10, angle: 32, spread: 40, count: 110, power });
    this.confetti({ x: w + 10, y: h + 10, angle: -32, spread: 40, count: 110, power });
  };

  burst: Fx["burst"] = (x, y, { count = 36, colors = PALETTE, power = 1 } = {}) => {
    for (let i = 0; i < this.n(count); i++) {
      const a = rand(0, Math.PI * 2);
      const speed = rand(120, 460) * power;
      this.add({
        kind: "spark",
        x,
        y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        ttl: rand(0.6, 1.2),
        size: rand(1.4, 2.6),
        color: pick(colors),
        drag: 2.6,
        gravity: 260,
      });
    }
    this.hearts(x, y, Math.round(count / 9));
  };

  hearts: Fx["hearts"] = (x, y, count = 8) => {
    for (let i = 0; i < this.n(count); i++) {
      this.add({
        kind: "heart",
        x: x + rand(-24, 24),
        y: y + rand(-10, 10),
        vx: rand(-90, 90),
        vy: rand(-260, -120),
        ttl: rand(1.6, 2.6),
        size: rand(12, 22),
        color: pick(["#ff7aa8", "#ff5c93", "#ffb3c8", "#ffd59a"]),
        rot: rand(-0.4, 0.4),
        spin: rand(-0.8, 0.8),
        drag: 1.2,
        gravity: -40,
      });
    }
  };

  private rocket() {
    const w = this.width;
    const h = this.height;
    const x = rand(w * 0.14, w * 0.86);
    const peak = rand(h * 0.12, h * 0.42);
    // v² = 2·g·d, so it slows to a stop near `peak`.
    const gravity = 520;
    const vy = -Math.sqrt(2 * gravity * (h - peak));
    const main = pick(PALETTE);
    this.add({
      kind: "rocket",
      x,
      y: h + 6,
      vx: rand(-40, 40),
      vy,
      ttl: 6,
      size: 2.2,
      color: "#ffe6c4",
      drag: 0,
      gravity,
      burst: [main, main, pick(PALETTE), "#ffffff"],
    });
  }

  private explode(p: Particle) {
    const colors = p.burst ?? PALETTE;
    const count = this.n(rand(70, 110));
    const ring = Math.random() < 0.3;
    const power = rand(0.85, 1.25);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
      const speed = (ring ? rand(300, 330) : rand(60, 340)) * power;
      this.add({
        kind: "spark",
        x: p.x,
        y: p.y,
        vx: Math.cos(a) * speed,
        vy: Math.sin(a) * speed,
        ttl: rand(1.1, 1.9),
        size: rand(1.5, 2.6),
        color: pick(colors),
        drag: 1.6,
        gravity: 140,
      });
    }
    if (Math.random() < 0.45) this.hearts(p.x, p.y, 3);
  }

  fireworks: Fx["fireworks"] = (duration = 6000) => {
    clearTimeout(this.show);
    const end = performance.now() + duration;
    const launch = () => {
      this.rocket();
      if (!this.calm && Math.random() < 0.4) this.rocket();
      if (performance.now() < end) this.show = window.setTimeout(launch, rand(240, 520));
    };
    launch();
  };

  trail: Fx["trail"] = (x, y) => {
    if (this.calm) return;
    this.add({
      kind: "glint",
      x: x + rand(-4, 4),
      y: y + rand(-4, 4),
      vx: rand(-30, 30),
      vy: rand(-20, 40),
      ttl: rand(0.5, 0.9),
      size: rand(3, 6.5),
      color: pick(["#ffd59a", "#ffffff", "#ffb3c8", "#c6a8ff"]),
      rot: rand(0, Math.PI),
      drag: 1.5,
      gravity: 50,
    });
  };

  private tick = (now: number) => {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const { ctx } = this;
    ctx.clearRect(0, 0, this.width, this.height);

    const alive: Particle[] = [];
    for (const p of this.particles) {
      p.age += dt;
      p.px = p.x;
      p.py = p.y;
      const damp = Math.exp(-p.drag * dt);
      p.vx *= damp;
      p.vy = p.vy * damp + p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;

      if (p.kind === "rocket") {
        if (p.vy >= -30) {
          this.explode(p);
          continue;
        }
        if (Math.random() < 0.7) {
          alive.push({ ...p, kind: "glint", vx: rand(-20, 20), vy: rand(10, 60), age: 0, ttl: 0.5, size: rand(1.5, 3), color: "#ffcf8a", gravity: 80, drag: 2 });
        }
      } else if (p.kind === "confetti") {
        p.tilt += p.flip * dt;
        p.x += Math.sin(p.age * 3 + p.flip) * 22 * dt;
      }

      if (p.age >= p.ttl || p.y > this.height + 60) continue;
      alive.push(p);
      this.draw(p);
    }
    this.particles = alive;

    if (alive.length) this.frame = requestAnimationFrame(this.tick);
    else {
      this.frame = 0;
      ctx.clearRect(0, 0, this.width, this.height);
    }
  };

  private draw(p: Particle) {
    const { ctx } = this;
    const fade = Math.min(1, (p.ttl - p.age) / Math.min(0.8, p.ttl * 0.5));
    ctx.globalAlpha = Math.max(0, fade);

    switch (p.kind) {
      case "confetti": {
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.cos(p.tilt));
        if (p.shape === 2) {
          const s = p.size / 24;
          ctx.scale(s, s);
          ctx.translate(-12, -12);
          ctx.fill(this.heart);
        } else if (p.shape === 1) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.36, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        }
        ctx.restore();
        break;
      }
      case "heart": {
        ctx.globalCompositeOperation = "source-over";
        const grow = Math.min(1, p.age / 0.25);
        const s = (p.size / 24) * (0.4 + 0.6 * grow);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x + Math.sin(p.age * 4) * 6, p.y);
        ctx.rotate(p.rot);
        ctx.scale(s, s);
        ctx.translate(-12, -12);
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fill(this.heart);
        ctx.restore();
        break;
      }
      case "spark":
      case "rocket": {
        ctx.globalCompositeOperation = "lighter";
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.px - (p.x - p.px) * 2, p.py - (p.y - p.py) * 2);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        break;
      }
      case "glint": {
        ctx.globalCompositeOperation = "lighter";
        const s = p.size * (1 - p.age / p.ttl);
        ctx.fillStyle = p.color;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
        ctx.restore();
        break;
      }
    }
    ctx.globalAlpha = 1;
  }

  destroy() {
    cancelAnimationFrame(this.frame);
    clearTimeout(this.show);
    this.frame = 0;
    this.particles = [];
  }
}

const noop: Fx = {
  confetti() {},
  cannons() {},
  burst() {},
  hearts() {},
  fireworks() {},
  trail() {},
};

const FxContext = createContext<Fx>(noop);

export const useFx = () => useContext(FxContext);

export function FxProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);

  // A stable object whose methods reach the engine once it exists.
  const [api] = useState<Fx>(() => ({
    confetti: (o) => engineRef.current?.confetti(o),
    cannons: () => engineRef.current?.cannons(),
    burst: (x, y, o) => engineRef.current?.burst(x, y, o),
    hearts: (x, y, c) => engineRef.current?.hearts(x, y, c),
    fireworks: (d) => engineRef.current?.fireworks(d),
    trail: (x, y) => engineRef.current?.trail(x, y),
  }));

  useEffect(() => {
    const engine = new Engine(canvasRef.current!);
    engineRef.current = engine;
    window.addEventListener("resize", engine.resize);

    // Sparkles follow the pointer (and a finger, while it moves).
    let lastTrail = 0;
    const onMove = (event: PointerEvent) => {
      const now = performance.now();
      if (now - lastTrail < 28) return;
      lastTrail = now;
      engine.trail(event.clientX, event.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      window.removeEventListener("resize", engine.resize);
      window.removeEventListener("pointermove", onMove);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  return (
    <FxContext.Provider value={api}>
      {children}
      <canvas ref={canvasRef} aria-hidden className="gift-fx" />
    </FxContext.Provider>
  );
}
