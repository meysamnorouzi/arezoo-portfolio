"use client";

import { useRef, useState, type CSSProperties } from "react";
import type { GiftContent } from "@/lib/gift/types";
import { useFx } from "./fx";
import { Heart, SectionTitle } from "./shared";

/** A sealed envelope; tapping it breaks the seal and unfolds the letter. */
export function Letter({ letter, from, index }: { letter: GiftContent["letter"]; from: string; index: number }) {
  const fx = useFx();
  const [phase, setPhase] = useState<"closed" | "opening" | "open">("closed");
  const sealRef = useRef<HTMLSpanElement>(null);

  const open = () => {
    if (phase !== "closed") return;
    setPhase("opening");
    const rect = sealRef.current?.getBoundingClientRect();
    if (rect) {
      fx.burst(rect.left + rect.width / 2, rect.top + rect.height / 2, {
        count: 30,
        colors: ["#ff7aa8", "#ffd59a", "#ffffff"],
      });
    }
    window.setTimeout(() => setPhase("open"), 1900);
  };

  return (
    <section className="gift-section gift-letter">
      <SectionTitle index={index} title={letter.title} />

      {phase !== "open" ? (
        <div data-reveal="up" className="envelope-wrap">
          <button type="button" className="envelope" data-phase={phase} onClick={open} aria-label="Open the letter">
            <span className="env-back" />
            <span className="env-paper">
              <span className="env-paper-line" />
              <span className="env-paper-line" />
              <span className="env-paper-line" />
            </span>
            <span className="env-pocket" />
            <span className="env-flap" />
            <span ref={sealRef} className="env-seal">
              <Heart />
            </span>
          </button>
          <p className="envelope-hint">Tap to open</p>
        </div>
      ) : (
        <article className="letter-paper">
          <p className="letter-greeting" dir="auto">
            {letter.greeting}
          </p>
          {letter.paragraphs.map((text, i) => (
            <p key={i} className="letter-p" dir="auto" style={{ "--i": i } as CSSProperties}>
              {text}
            </p>
          ))}
          <p
            className="letter-closing"
            dir="auto"
            style={{ "--i": letter.paragraphs.length } as CSSProperties}
          >
            {letter.closing}
          </p>
          <p className="letter-signature" dir="auto" style={{ "--i": letter.paragraphs.length + 0.6 } as CSSProperties}>
            {from} <Heart />
          </p>
        </article>
      )}
    </section>
  );
}
