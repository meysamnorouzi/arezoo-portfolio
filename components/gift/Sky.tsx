import type { CSSProperties } from "react";
import { Heart, seeded } from "./shared";

const random = seeded(23_17);

const STARS = Array.from({ length: 90 }, () => ({
  left: `${(random() * 100).toFixed(2)}%`,
  top: `${(random() * 100).toFixed(2)}%`,
  size: random() < 0.12 ? 2.6 : random() < 0.45 ? 1.7 : 1.1,
  duration: `${(2.4 + random() * 4).toFixed(2)}s`,
  delay: `${(-random() * 6).toFixed(2)}s`,
}));

const FLOATERS = Array.from({ length: 14 }, (_, i) => ({
  left: `${((i / 14) * 100 + random() * 6).toFixed(2)}%`,
  size: Math.round(10 + random() * 18),
  duration: `${(18 + random() * 16).toFixed(2)}s`,
  delay: `${(-random() * 30).toFixed(2)}s`,
  drift: `${Math.round(-40 + random() * 80)}px`,
  opacity: (0.12 + random() * 0.22).toFixed(2),
}));

/** The night behind everything: slow aurora, twinkling stars, drifting hearts. */
export function Sky() {
  return (
    <div aria-hidden className="gift-sky">
      <div className="gift-aurora gift-aurora-1" />
      <div className="gift-aurora gift-aurora-2" />
      <div className="gift-aurora gift-aurora-3" />
      <div className="gift-stars">
        {STARS.map((star, i) => (
          <i
            key={i}
            style={{
              left: star.left,
              top: star.top,
              width: star.size,
              height: star.size,
              animationDuration: star.duration,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>
      <div className="gift-floaters">
        {FLOATERS.map((f, i) => (
          <span
            key={i}
            style={
              {
                left: f.left,
                width: f.size,
                height: f.size,
                animationDuration: f.duration,
                animationDelay: f.delay,
                "--drift": f.drift,
                "--o": f.opacity,
              } as CSSProperties
            }
          >
            <Heart />
          </span>
        ))}
      </div>
      <div className="gift-grain" />
    </div>
  );
}
