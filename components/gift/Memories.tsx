"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import type { GiftContent, GiftPhoto } from "@/lib/gift/types";
import { Heart, SectionTitle } from "./shared";

const TILTS = [-4, 3, -2, 4, -3, 2.5, -1.5, 3.5, -3.5];
const TAPES = [-8, 6, -4, 9, -6, 4];

export function Memories({ memories, index }: { memories: GiftContent["memories"]; index: number }) {
  const [open, setOpen] = useState<number | null>(null);
  const { photos } = memories;
  if (!photos.length) return null;

  return (
    <section className="gift-section gift-memories">
      <SectionTitle index={index} title={memories.title} intro={memories.intro} />

      <div className="polaroids">
        {photos.map((photo, i) => (
          <button
            key={i}
            type="button"
            className="polaroid"
            data-reveal="polaroid"
            onClick={() => setOpen(i)}
            aria-label={`Open photo: ${photo.caption}`}
            style={
              {
                "--tilt": `${TILTS[i % TILTS.length]}deg`,
                "--tape": `${TAPES[i % TAPES.length]}deg`,
                "--delay": `${(i % 3) * 110}ms`,
              } as CSSProperties
            }
          >
            {/* The button reveals on scroll; the card inside tilts and lifts. */}
            <span className="polaroid-card">
              <span className="polaroid-tape" aria-hidden />
              <span className="polaroid-photo">
                {photo.thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element -- sealed media, served as is
                  <img src={photo.thumb} alt="" loading="lazy" decoding="async" />
                ) : (
                  <Placeholder index={i} />
                )}
              </span>
              <span className="polaroid-caption" dir="auto">
                {photo.caption}
              </span>
              {photo.date ? <span className="polaroid-date">{photo.date}</span> : null}
            </span>
          </button>
        ))}
      </div>

      {open !== null ? <Lightbox photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}

function Placeholder({ index }: { index: number }) {
  return (
    <span className="polaroid-placeholder" style={{ "--hue": index } as CSSProperties}>
      <Heart className="polaroid-placeholder-heart" />
    </span>
  );
}

function Lightbox({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: GiftPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const count = photos.length;
  const photo = photos[index];
  const go = (step: number) => onIndex((index + step + count) % count);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = overflow;
      previous?.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") onIndex((index + 1) % count);
      if (event.key === "ArrowLeft") onIndex((index - 1 + count) % count);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, count, onClose, onIndex]);

  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption}
      onClick={() => {
        // A swipe ends in a click too; only a tap on the backdrop closes.
        if (swiped.current) swiped.current = false;
        else onClose();
      }}
      onPointerDown={(e) => {
        startX.current = e.clientX;
        swiped.current = false;
      }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current;
        startX.current = null;
        if (Math.abs(dx) > 50) {
          swiped.current = true;
          go(dx < 0 ? 1 : -1);
        }
      }}
    >
      <figure className="lightbox-figure" key={index} onClick={(e) => e.stopPropagation()}>
        {photo.src ? (
          // eslint-disable-next-line @next/next/no-img-element -- sealed media, served as is
          <img
            src={photo.src}
            alt={photo.caption}
            width={photo.width}
            height={photo.height}
            className="lightbox-img"
            draggable={false}
          />
        ) : (
          <span className="lightbox-img lightbox-placeholder">
            <Placeholder index={index} />
          </span>
        )}
        <figcaption dir="auto">
          {photo.caption}
          {photo.date ? <small>{photo.date}</small> : null}
        </figcaption>
      </figure>

      <button ref={closeRef} type="button" className="lightbox-close" aria-label="Close" onClick={onClose}>
        ✕
      </button>
      {count > 1 ? (
        <>
          <button
            type="button"
            className="lightbox-nav lightbox-prev"
            aria-label="Previous photo"
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="lightbox-nav lightbox-next"
            aria-label="Next photo"
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
          >
            ›
          </button>
          <p className="lightbox-count">
            {index + 1} / {count}
          </p>
        </>
      ) : null}
    </div>,
    // Inside the page's root, so its fonts and colors apply.
    document.querySelector(".gift") ?? document.body,
  );
}
