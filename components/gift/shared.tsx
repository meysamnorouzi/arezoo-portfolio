import type { CSSProperties } from "react";
import { Words } from "@/components/Words";

export const HEART_PATH =
  "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

export function Heart({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} style={style}>
      <path d={HEART_PATH} fill="currentColor" />
    </svg>
  );
}

/** Deterministic random numbers, so server and client render the same scene. */
export function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function SectionTitle({ index, title, intro }: { index: number; title: string; intro?: string }) {
  return (
    <header className="gift-section-head">
      <p data-reveal="fade" className="gift-kicker">
        <span>{String(index).padStart(2, "0")}</span>
        <i aria-hidden />
      </p>
      <Words as="h2" className="gift-h2" parts={[title]} />
      {intro ? (
        <p data-reveal="up" style={{ "--delay": "160ms" } as CSSProperties} className="gift-intro" dir="auto">
          {intro}
        </p>
      ) : null}
    </header>
  );
}
