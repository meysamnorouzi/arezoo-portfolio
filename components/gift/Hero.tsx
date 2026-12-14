"use client";

import { useEffect, useState, type CSSProperties } from "react";
import type { GiftContent } from "@/lib/gift/types";
import { PALETTE, useFx } from "./fx";
import { seeded } from "./shared";

const BALLOON_COLORS = [
  ["#ffa3c4", "#e0558c"],
  ["#ffe1a8", "#eaa94a"],
  ["#d8c4ff", "#8f6ae8"],
  ["#ffc1b3", "#ec7a6c"],
  ["#fff4f7", "#f2b9cd"],
  ["#ff8fb0", "#c93f73"],
];

type Balloon = {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  color: number;
};

function makeBalloon(id: number, random: () => number, delay: number): Balloon {
  return {
    id,
    left: 4 + random() * 88,
    size: 46 + random() * 46,
    duration: 13 + random() * 10,
    delay,
    sway: 3 + random() * 3,
    color: Math.floor(random() * BALLOON_COLORS.length),
  };
}

const first = seeded(2317);
const INITIAL = Array.from({ length: 10 }, (_, i) => makeBalloon(i, first, 0.4 + i * 0.9 + first() * 0.6));

/** Balloons rising behind the greeting. Tap one to pop it. */
function Balloons() {
  const fx = useFx();
  const [balloons, setBalloons] = useState(INITIAL);
  const [popped, setPopped] = useState<Set<number>>(() => new Set());

  const pop = (balloon: Balloon, event: React.PointerEvent<HTMLButtonElement>) => {
    if (popped.has(balloon.id)) return;
    const body = event.currentTarget.querySelector(".balloon-body")!.getBoundingClientRect();
    const [light, deep] = BALLOON_COLORS[balloon.color];
    fx.burst(body.left + body.width / 2, body.top + body.height / 2, {
      count: 34,
      colors: [light, deep, "#ffffff", ...PALETTE.slice(0, 2)],
      power: 1.1,
    });
    navigator.vibrate?.(12);
    setPopped((set) => new Set(set).add(balloon.id));

    // A new one floats up from below.
    window.setTimeout(() => {
      setBalloons((list) =>
        list.map((b) => (b.id === balloon.id ? makeBalloon(Date.now(), Math.random, 0.6) : b)),
      );
    }, 900);
  };

  return (
    <div className="balloons" aria-hidden>
      {balloons.map((b) => {
        const [light, deep] = BALLOON_COLORS[b.color];
        return (
          <div
            key={b.id}
            className="balloon"
            data-popped={popped.has(b.id) || undefined}
            style={
              {
                left: `${b.left.toFixed(2)}%`,
                "--size": `${b.size.toFixed(1)}px`,
                "--c1": light,
                "--c2": deep,
                animationDuration: `${b.duration.toFixed(2)}s`,
                animationDelay: `${b.delay.toFixed(2)}s`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              tabIndex={-1}
              className="balloon-sway"
              style={{ animationDuration: `${b.sway.toFixed(2)}s` }}
              onPointerDown={(event) => pop(b, event)}
            >
              <span className="balloon-body" />
              <svg className="balloon-string" viewBox="0 0 20 110" preserveAspectRatio="none">
                <path d="M10 0 C 3 18, 17 34, 10 52 S 4 88, 10 110" />
              </svg>
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Hero({ content }: { content: GiftContent }) {
  const fx = useFx();
  const { hero, name } = content;

  // Confetti from both corners as the name arrives.
  useEffect(() => {
    const timers = [
      window.setTimeout(() => fx.cannons(), 650),
      window.setTimeout(() => fx.hearts(window.innerWidth / 2, window.innerHeight * 0.55, 16), 1900),
    ];
    return () => timers.forEach(clearTimeout);
  }, [fx]);

  const letters = Array.from(name);

  return (
    <section className="gift-hero">
      <Balloons />

      <div className="gift-hero-inner">
        <p className="gift-eyebrow g-in" style={{ "--d": "250ms" } as CSSProperties}>
          <span aria-hidden>✦</span> {hero.eyebrow} <span aria-hidden>✦</span>
        </p>

        <h1 className="gift-hero-title">
          <span className="gift-hero-hb g-in" style={{ "--d": "450ms" } as CSSProperties}>
            {hero.title}
          </span>
          <span className="gift-name" aria-label={name}>
            {letters.map((ch, i) => (
              <span key={i} aria-hidden style={{ "--i": i } as CSSProperties}>
                {ch === " " ? " " : ch}
              </span>
            ))}
          </span>
        </h1>

        <p
          className="gift-persian g-in"
          lang="fa"
          dir="rtl"
          style={{ "--d": `${900 + letters.length * 110}ms` } as CSSProperties}
        >
          {hero.persian}
        </p>

        <p
          className="gift-hero-line g-in"
          dir="auto"
          style={{ "--d": `${1150 + letters.length * 110}ms` } as CSSProperties}
        >
          {hero.line}
        </p>

        {hero.date ? (
          <p className="gift-hero-date g-in" style={{ "--d": `${1350 + letters.length * 110}ms` } as CSSProperties}>
            {hero.date}
          </p>
        ) : null}
      </div>

      <a href="#wish" className="gift-scroll-cue g-in" style={{ "--d": "2800ms" } as CSSProperties}>
        <span>Scroll, there’s more</span>
        <i aria-hidden />
      </a>
    </section>
  );
}
