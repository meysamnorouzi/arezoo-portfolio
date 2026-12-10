import type { CSSProperties, ElementType } from "react";

type Part = string | { text: string; className?: string };

/**
 * Splits text into words that each rise out of their own mask.
 * - `load`: plays on page load (pure CSS, for above-the-fold headlines).
 * - default: plays when scrolled into view (see components/Motion.tsx).
 */
export function Words({
  parts,
  as: Tag = "h2",
  className = "",
  load = false,
  delay = 0,
}: {
  parts: Part[];
  as?: ElementType;
  className?: string;
  load?: boolean;
  /** Milliseconds before the first word. */
  delay?: number;
}) {
  let index = 0;
  const segments = parts.map((part) =>
    typeof part === "string" ? { text: part, className: undefined } : part,
  );

  return (
    <Tag
      className={`words ${load ? "words-load" : ""} ${className}`}
      data-reveal={load ? undefined : "words"}
      style={{ "--delay": `${delay}ms` } as CSSProperties}
    >
      {segments.map((segment, s) => {
        const words = segment.text.split(/\s+/).filter(Boolean);
        return (
          <span key={s} className={segment.className}>
            {words.map((word, w) => {
              const i = index++;
              return (
                <span key={w}>
                  <span className="w">
                    <span style={{ "--i": i } as CSSProperties}>{word}</span>
                  </span>
                  {w < words.length - 1 || s < segments.length - 1 ? " " : null}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
