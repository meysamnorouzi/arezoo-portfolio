"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useFx } from "./fx";
import { Heart } from "./shared";

const LENGTH = 4;

/**
 * A gift box and four boxes for the code. Digits show as hearts. A wrong
 * code shakes; the right one throws the lid off and calls onOpened once the
 * light has filled the screen.
 */
export function LockScreen({
  verify,
  onOpened,
  hint,
}: {
  /** Synchronous, so music can start inside the key press. */
  verify: (code: string) => boolean;
  onOpened: () => void;
  hint: string | null;
}) {
  const fx = useFx();
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "error" | "success">("idle");
  const [focused, setFocused] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    // Phones only show the keypad after a tap; desktops can type right away.
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      inputRef.current?.focus({ preventScroll: true });
    }
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (state === "success") return;
    const next = event.target.value.replace(/\D/g, "").slice(0, LENGTH);
    setCode(next);
    if (state === "error") setState("idle");
    if (next.length < LENGTH) return;

    if (verify(next)) {
      setState("success");
      inputRef.current?.blur();
      later(() => {
        const rect = boxRef.current?.getBoundingClientRect();
        if (rect) {
          const x = rect.left + rect.width / 2;
          const y = rect.top + rect.height * 0.45;
          fx.burst(x, y, { count: 70, power: 1.4 });
          fx.confetti({ x, y, spread: 120, count: 80, power: 0.8 });
        }
      }, 420);
      later(onOpened, 1900);
    } else {
      setState("error");
      navigator.vibrate?.([40, 50, 40]);
      later(() => setCode(""), 520);
    }
  };

  const message =
    state === "success"
      ? "There you are ♡"
      : state === "error"
        ? "Not quite. Try again ♡"
        : hint
          ? `Hint: ${hint}`
          : "Enter the four-digit code to open it.";

  return (
    <section
      className="lock"
      data-state={state}
      onClick={() => inputRef.current?.focus({ preventScroll: true })}
    >
      <div className="lock-inner">
        <div ref={boxRef} className="lock-gift" aria-hidden>
          <div className="lock-rays" />
          <div className="lock-glow" />
          <GiftBox />
        </div>

        <p className="lock-eyebrow">A little secret</p>
        <h1 className="lock-title">
          Something is waiting <em>for you</em>
        </h1>

        <div className="lock-cells" data-focused={focused}>
          {Array.from({ length: LENGTH }, (_, i) => (
            <span
              key={i}
              className="lock-cell"
              data-filled={i < code.length}
              data-active={focused && state === "idle" && i === code.length}
              style={{ "--i": i } as CSSProperties}
            >
              {i < code.length ? <Heart className="lock-heart" /> : null}
            </span>
          ))}
          <input
            ref={inputRef}
            className="lock-input"
            value={code}
            onChange={onChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            maxLength={LENGTH}
            aria-label="Four-digit code"
            aria-invalid={state === "error"}
            disabled={state === "success"}
          />
        </div>

        <p className="lock-message" role="status" aria-live="polite" key={state}>
          {message}
        </p>
      </div>

      <Link href="/" className="lock-back" onClick={(e) => e.stopPropagation()}>
        Not for you? Back to the portfolio
      </Link>
    </section>
  );
}

function GiftBox() {
  return (
    <svg viewBox="0 0 160 160" className="lock-box">
      <defs>
        <linearGradient id="box-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ff8fb7" />
          <stop offset="1" stopColor="#d9467f" />
        </linearGradient>
        <linearGradient id="box-lid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb1cc" />
          <stop offset="1" stopColor="#f0679b" />
        </linearGradient>
        <linearGradient id="box-ribbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff0cf" />
          <stop offset="0.5" stopColor="#ffd08a" />
          <stop offset="1" stopColor="#e9a640" />
        </linearGradient>
      </defs>

      <ellipse cx="80" cy="146" rx="50" ry="6" fill="rgba(0,0,0,0.35)" className="lock-box-shadow" />

      <g className="lock-box-body">
        <rect x="30" y="76" width="100" height="66" rx="8" fill="url(#box-body)" />
        <rect x="30" y="76" width="100" height="10" fill="rgba(0,0,0,0.12)" />
        <rect x="72" y="76" width="16" height="66" fill="url(#box-ribbon)" />
        <rect x="30" y="76" width="100" height="66" rx="8" fill="none" stroke="rgba(255,255,255,0.18)" />
      </g>

      <g className="lock-box-lid">
        <rect x="22" y="58" width="116" height="22" rx="6" fill="url(#box-lid)" />
        <rect x="72" y="58" width="16" height="22" fill="url(#box-ribbon)" />
        <path d="M80 58 C66 38 44 34 46 48 C47 57 64 60 80 58 Z" fill="url(#box-ribbon)" />
        <path d="M80 58 C94 38 116 34 114 48 C113 57 96 60 80 58 Z" fill="url(#box-ribbon)" />
        <circle cx="80" cy="57" r="6.5" fill="#ffd08a" stroke="#e9a640" strokeWidth="1.5" />
        <rect x="22" y="58" width="116" height="22" rx="6" fill="none" stroke="rgba(255,255,255,0.22)" />
      </g>
    </svg>
  );
}
