"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { GiftContent } from "@/lib/gift/types";
import { useFx } from "./fx";
import { SectionTitle } from "./shared";

const W = 340;
const H = 330;
const CANDLE = 46;
const DIGIT = 50;

type Candle = { x: number; y: number; top: number; digit: string | null };

/**
 * Number candles ("30") in the middle of the top tier, small striped ones
 * either side; alternate small ones sit a little further back.
 */
function candleLayout(number: string | null, small: number): Candle[] {
  const digits = number ? Array.from(number) : [];
  const out: Candle[] = digits.map((digit, i) => {
    const x = W / 2 + (i - (digits.length - 1) / 2) * 46;
    return { x, y: 124, top: 124 - DIGIT, digit };
  });

  if (digits.length) {
    // Split the small candles between the two sides, outermost last.
    const left = Math.ceil(small / 2);
    const right = small - left;
    // Keep them on the top tier (x 92–248).
    const edge = W / 2 - digits.length * 23 - 3;
    const step = Math.min(17, 26 / Math.max(1, left - 1));
    for (let i = 0; i < left; i++) out.push(stick(edge - 6 - i * step, i + 1));
    for (let i = 0; i < right; i++) out.push(stick(W - edge + 6 + i * step, i + 1));
  } else {
    const span = Math.min(124, (small - 1) * 30);
    for (let i = 0; i < small; i++) {
      out.push(stick(small === 1 ? W / 2 : W / 2 - span / 2 + (span / (small - 1)) * i, i));
    }
  }
  return out;
}

function stick(x: number, i: number): Candle {
  const y = 118 + (i % 2 === 0 ? 4 : -4);
  return { x, y, top: y - CANDLE, digit: null };
}

type Mic = "off" | "starting" | "on" | "unavailable";

export function Cake({ wish, index }: { wish: GiftContent["wish"]; index: number }) {
  const fx = useFx();
  const candles = candleLayout(wish.number, wish.candles);
  const [lit, setLit] = useState<boolean[]>(() => candles.map(() => true));
  const [mic, setMic] = useState<Mic>("off");
  const cakeRef = useRef<HTMLDivElement>(null);
  const micRef = useRef<{ stream: MediaStream; ctx: AudioContext; frame: number } | null>(null);
  const meterRef = useRef<HTMLSpanElement>(null);
  // Microphones need a secure page (HTTPS or localhost). Client-only component.
  const canListen = !!navigator.mediaDevices?.getUserMedia;
  const out = lit.every((on) => !on);
  const remaining = lit.filter(Boolean).length;

  const blow = useCallback((i: number) => {
    setLit((prev) => {
      if (!prev[i]) return prev;
      const next = [...prev];
      next[i] = false;
      return next;
    });
  }, []);

  const blowAny = useCallback(() => {
    setLit((prev) => {
      const on = prev.flatMap((v, i) => (v ? [i] : []));
      if (!on.length) return prev;
      const next = [...prev];
      next[on[Math.floor(Math.random() * on.length)]] = false;
      return next;
    });
  }, []);

  const stopMic = useCallback(() => {
    const m = micRef.current;
    if (!m) return;
    cancelAnimationFrame(m.frame);
    m.stream.getTracks().forEach((t) => t.stop());
    m.ctx.close().catch(() => {});
    micRef.current = null;
    setMic((state) => (state === "unavailable" ? state : "off"));
  }, []);

  const startMic = async () => {
    if (micRef.current) return stopMic();
    setMic("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      let loud = 0;
      let last = performance.now();

      const listen = (now: number) => {
        analyser.getFloatTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += v * v;
        const level = Math.sqrt(sum / data.length);
        meterRef.current?.style.setProperty("--level", Math.min(1, level * 5).toFixed(3));

        // A blow is loud and lasts: a short spike (a word, a tap) isn't one.
        const dt = now - last;
        last = now;
        if (level > 0.13) {
          loud += dt;
          if (loud > 130) {
            blowAny();
            loud = 0;
          }
        } else {
          loud = Math.max(0, loud - dt);
        }
        if (micRef.current) micRef.current.frame = requestAnimationFrame(listen);
      };

      micRef.current = { stream, ctx, frame: requestAnimationFrame(listen) };
      setMic("on");
    } catch {
      setMic("unavailable");
    }
  };

  useEffect(() => stopMic, [stopMic]);

  useEffect(() => {
    if (!out) return;
    stopMic();
    const timer = window.setTimeout(() => {
      const rect = cakeRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height * 0.3;
      fx.burst(x, y, { count: 60, power: 1.3 });
      fx.confetti({ x, y, spread: 140, count: 120, power: 0.9 });
      fx.cannons();
    }, 450);
    return () => clearTimeout(timer);
  }, [out, fx, stopMic]);

  return (
    <section id="wish" className="gift-section gift-wish" data-out={out}>
      <SectionTitle index={index} title={wish.title} intro={wish.intro} />

      <div
        ref={cakeRef}
        data-reveal="up"
        className="cake"
        style={{ "--lit": remaining / candles.length } as CSSProperties}
      >
        <div className="cake-glow" aria-hidden />
        <CakeArt candles={candles} />

        {candles.map((c, i) => (
          <button
            key={i}
            type="button"
            className="flame-hit"
            data-lit={lit[i]}
            disabled={!lit[i]}
            onClick={() => blow(i)}
            aria-label={lit[i] ? `Blow out candle ${i + 1}` : `Candle ${i + 1} is out`}
            style={{
              left: `${(c.x / W) * 100}%`,
              top: `${(c.top / H) * 100}%`,
            }}
          >
            <span className="flame" style={{ animationDelay: `${-i * 0.37}s` } as CSSProperties}>
              <span className="flame-core" />
            </span>
            <span className="smoke" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </button>
        ))}
      </div>

      <div className="wish-after" aria-live="polite">
        {out ? (
          <>
            <p className="wish-done" dir="auto">
              {wish.done}
            </p>
            <button type="button" className="gift-btn gift-btn-ghost" onClick={() => setLit(candles.map(() => true))}>
              Light them again
            </button>
          </>
        ) : (
          <div className="wish-actions">
            <p className="wish-count">
              {remaining} {remaining === 1 ? "candle" : "candles"} left
            </p>
            {canListen && mic !== "unavailable" ? (
              <button type="button" className="gift-btn gift-btn-ghost wish-mic" data-on={mic === "on"} onClick={startMic}>
                <span ref={meterRef} className="wish-meter" aria-hidden />
                {mic === "on" ? "Listening… blow!" : mic === "starting" ? "Allow the microphone…" : "Blow into the mic"}
              </button>
            ) : null}
            {mic === "unavailable" ? <p className="wish-count">No microphone, so tap the flames instead.</p> : null}
          </div>
        )}
      </div>
    </section>
  );
}

function CakeArt({ candles }: { candles: Candle[] }) {
  // Back-row candles first, so front ones overlap them.
  const ordered = [...candles].sort((a, b) => a.y - b.y);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="cake-art" aria-hidden>
      <defs>
        <linearGradient id="tier-1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c74c80" />
          <stop offset="0.3" stopColor="#f48db5" />
          <stop offset="0.65" stopColor="#ee7aa6" />
          <stop offset="1" stopColor="#b8406f" />
        </linearGradient>
        <linearGradient id="tier-2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#e7cdb8" />
          <stop offset="0.3" stopColor="#fff4ea" />
          <stop offset="0.7" stopColor="#fbe6d5" />
          <stop offset="1" stopColor="#d9b89f" />
        </linearGradient>
        <linearGradient id="cream" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffaf4" />
          <stop offset="1" stopColor="#f6e4d6" />
        </linearGradient>
        <linearGradient id="drip-rose" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff9cc0" />
          <stop offset="1" stopColor="#e2588d" />
        </linearGradient>
        <linearGradient id="plate" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7eef2" />
          <stop offset="1" stopColor="#bfaab5" />
        </linearGradient>
        <linearGradient id="digit-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff6dc" />
          <stop offset="0.45" stopColor="#ffd28c" />
          <stop offset="1" stopColor="#e39c3c" />
        </linearGradient>
        <pattern id="candle-stripes" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="8" height="8" fill="#fff8f0" />
          <rect width="3.2" height="8" fill="#ff8fb5" />
        </pattern>
      </defs>

      {/* plate */}
      <ellipse cx="170" cy="304" rx="160" ry="20" fill="rgba(0,0,0,0.35)" />
      <ellipse cx="170" cy="298" rx="156" ry="20" fill="url(#plate)" />
      <ellipse cx="170" cy="295" rx="140" ry="15" fill="#fbf6f8" />

      {/* bottom tier */}
      <path d="M40 200 L40 290 A130 14 0 0 0 300 290 L300 200 Z" fill="url(#tier-1)" />
      <ellipse cx="170" cy="200" rx="130" ry="14" fill="url(#cream)" />
      <path
        d="M40 200 Q40 214 52 214 Q60 214 60 226 Q61 236 68 236 Q75 236 75 222 Q76 212 90 213 Q104 214 106 230 Q108 244 116 244 Q124 244 124 228 Q125 214 140 214 Q156 214 158 222 Q160 234 168 234 Q176 234 177 220 Q179 213 196 213 Q212 213 213 230 Q214 246 222 246 Q230 246 231 228 Q233 213 248 214 Q262 215 264 224 Q266 236 273 236 Q280 236 281 222 Q283 214 292 214 Q300 214 300 200 Z"
        fill="url(#cream)"
      />
      {Array.from({ length: 15 }, (_, i) => (
        <circle key={i} cx={52 + i * 17.5} cy={288 + Math.sin((i / 14) * Math.PI) * 13} r="5" fill="#fff6ee" opacity="0.95" />
      ))}

      {/* top tier */}
      <path d="M84 122 L84 196 A86 11 0 0 0 256 196 L256 122 Z" fill="url(#tier-2)" />
      <ellipse cx="170" cy="122" rx="86" ry="11" fill="url(#drip-rose)" />
      <path
        d="M84 122 Q84 134 93 134 Q100 134 100 146 Q101 156 107 156 Q113 156 113 142 Q114 133 126 133 Q138 133 139 150 Q140 162 147 162 Q154 162 154 146 Q155 134 170 134 Q184 134 186 144 Q187 154 193 154 Q199 154 200 140 Q201 133 214 133 Q226 133 227 150 Q228 160 234 160 Q240 160 241 144 Q242 134 248 134 Q256 134 256 122 Z"
        fill="url(#drip-rose)"
      />
      {[
        [104, 176, 20], [128, 186, -30], [150, 172, 60], [176, 184, 10], [198, 174, -50], [222, 186, 40], [240, 172, -15],
        [62, 254, 30], [92, 266, -40], [130, 258, 70], [210, 262, -20], [248, 252, 50], [276, 266, -60], [170, 270, 15],
      ].map(([x, y, r], i) => (
        <rect
          key={i}
          x={x - 4}
          y={y - 1.4}
          width="8"
          height="2.8"
          rx="1.4"
          fill={["#ffd59a", "#c6a8ff", "#ffffff", "#7ed6c0", "#ff9e7a"][i % 5]}
          transform={`rotate(${r} ${x} ${y})`}
        />
      ))}

      {/* candles */}
      {ordered.map((c, i) =>
        c.digit ? (
          <g key={i}>
            <ellipse cx={c.x} cy={c.y} rx="22" ry="4" fill="rgba(0,0,0,0.14)" />
            <text
              x={c.x}
              y={c.y}
              textAnchor="middle"
              className="cake-digit"
              fill="url(#digit-gold)"
              stroke="#c27f2a"
              strokeWidth="1.4"
              paintOrder="stroke"
            >
              {c.digit}
            </text>
            <path d={`M${c.x} ${c.top} q1.5 -3 0 -6`} stroke="#3b2a26" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          </g>
        ) : (
          <g key={i}>
            <rect x={c.x - 5} y={c.top} width="10" height={CANDLE} rx="2.5" fill="url(#candle-stripes)" />
            <rect x={c.x - 5} y={c.top} width="10" height={CANDLE} rx="2.5" fill="none" stroke="rgba(0,0,0,0.08)" />
            <ellipse cx={c.x} cy={c.y} rx="7" ry="2.4" fill="rgba(0,0,0,0.12)" />
            <path d={`M${c.x} ${c.top} q1.5 -3 0 -6`} stroke="#3b2a26" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          </g>
        ),
      )}
    </svg>
  );
}
