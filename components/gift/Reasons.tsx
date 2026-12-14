"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { GiftContent } from "@/lib/gift/types";
import { useFx } from "./fx";
import { Heart, SectionTitle } from "./shared";

const FLY_MS = 420;

/** A stack of cards: swipe (or tap) the top one away to read the next. */
export function Reasons({ reasons, index }: { reasons: GiftContent["reasons"]; index: number }) {
  const fx = useFx();
  const { items } = reasons;
  const [current, setCurrent] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, active: false });
  const [flying, setFlying] = useState<0 | 1 | -1>(0);
  // The live drag, read on release: state may not have re-rendered yet on a fast flick.
  const start = useRef<{ x: number; y: number; dx: number; t: number; moved: boolean } | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const done = current >= items.length;

  const advance = (dir: 1 | -1) => {
    if (flying || done) return;
    setFlying(dir);
    const rect = deckRef.current?.getBoundingClientRect();
    if (rect) fx.hearts(rect.left + rect.width / 2, rect.top + rect.height * 0.4, 5);
    window.setTimeout(() => {
      setCurrent((i) => i + 1);
      setFlying(0);
      setDrag({ x: 0, y: 0, active: false });
    }, FLY_MS);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (flying || done) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, dx: 0, t: performance.now(), moved: false };
    setDrag({ x: 0, y: 0, active: true });
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = start.current;
    if (!s) return;
    const x = e.clientX - s.x;
    const y = e.clientY - s.y;
    if (Math.abs(x) + Math.abs(y) > 6) s.moved = true;
    s.dx = x;
    setDrag({ x, y: y * 0.4, active: true });
  };

  const onPointerUp = () => {
    const s = start.current;
    start.current = null;
    if (!s) return;
    if (!s.moved) return advance(1);
    const flick = performance.now() - s.t < 280 && Math.abs(s.dx) > 40;
    if (Math.abs(s.dx) > 90 || flick) return advance(s.dx > 0 ? 1 : -1);
    setDrag({ x: 0, y: 0, active: false });
  };

  const visible = items.slice(current, current + 3);

  return (
    <section className="gift-section gift-reasons">
      <SectionTitle index={index} title={reasons.title} intro={reasons.intro} />

      <div data-reveal="up" className="deck-wrap">
        <div ref={deckRef} className="deck">
          <div className="deck-card deck-end" data-shown={done}>
            <Heart className="deck-end-heart" />
            <p dir="auto">{reasons.end}</p>
            <button type="button" className="gift-btn gift-btn-ghost" onClick={() => setCurrent(0)} tabIndex={done ? 0 : -1}>
              Read them again
            </button>
          </div>

          {visible
            .map((text, k) => {
              const n = current + k;
              const top = k === 0;
              const style: CSSProperties = { zIndex: 10 - k };
              if (top && (drag.active || flying)) {
                const x = flying ? flying * Math.max(window.innerWidth, 600) : drag.x;
                const rot = flying ? flying * 28 : drag.x * 0.06;
                style.transform = `translate(${x}px, ${flying ? drag.y - 60 : drag.y}px) rotate(${rot}deg)`;
                // Follow the finger exactly; animate only the fling.
                if (!flying) style.transition = "none";
              }
              return (
                <div
                  key={n}
                  className="deck-card"
                  data-top={top}
                  data-depth={k}
                  data-tone={n % 5}
                  style={style}
                  onPointerDown={top ? onPointerDown : undefined}
                  onPointerMove={top ? onPointerMove : undefined}
                  onPointerUp={top ? onPointerUp : undefined}
                  onPointerCancel={top ? onPointerUp : undefined}
                  aria-hidden={!top}
                >
                  <span className="deck-num">{String(n + 1).padStart(2, "0")}</span>
                  <p className="deck-text" dir="auto">
                    {text}
                  </p>
                  <span className="deck-foot" aria-hidden>
                    <Heart />
                    {top ? <span>{n + 1 < items.length ? "swipe or tap" : "last one"}</span> : null}
                  </span>
                </div>
              );
            })
            .reverse()}
        </div>

        <div className="deck-controls">
          <p className="deck-count" aria-live="polite">
            {Math.min(current + 1, items.length)} / {items.length}
          </p>
          <div className="deck-dots" aria-hidden>
            {items.map((_, i) => (
              <i key={i} data-on={i <= current} />
            ))}
          </div>
          <button type="button" className="deck-next" onClick={() => advance(1)} disabled={done}>
            Next <Heart />
          </button>
        </div>
      </div>
    </section>
  );
}
