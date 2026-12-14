"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Words } from "@/components/Words";
import type { GiftContent } from "@/lib/gift/types";
import { useFx } from "./fx";
import { useMusic } from "./music";
import { Heart, SectionTitle } from "./shared";

/** A live "together for" counter. */
export function Together({ together, index }: { together: NonNullable<GiftContent["together"]>; index: number }) {
  const since = new Date(`${together.since}T00:00:00`).getTime();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  if (Number.isNaN(since)) return null;
  const total = Math.max(0, Math.floor((now - since) / 1000));
  const parts = [
    { value: Math.floor(total / 86400), label: "days" },
    { value: Math.floor((total % 86400) / 3600), label: "hours" },
    { value: Math.floor((total % 3600) / 60), label: "minutes" },
    { value: total % 60, label: "seconds" },
  ];

  return (
    <section className="gift-section gift-together">
      <SectionTitle index={index} title={together.title} />
      <div data-reveal="stagger" className="together-grid">
        {parts.map((part) => (
          <div key={part.label} className="together-cell">
            <span className="together-value" key={part.label === "seconds" ? part.value : undefined}>
              {part.value.toLocaleString("en-US")}
            </span>
            <span className="together-label">{part.label}</span>
          </div>
        ))}
      </div>
      <p data-reveal="up" className="gift-intro together-line" dir="auto">
        {together.line}
      </p>
    </section>
  );
}

/** A video message in a glowing frame. Music steps aside while it plays. */
export function VideoNote({ video, index }: { video: NonNullable<GiftContent["video"]>; index: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const music = useMusic();
  const [started, setStarted] = useState(false);
  const ratio = video.width / video.height;

  return (
    <section className="gift-section gift-video">
      <SectionTitle index={index} title={video.title} intro={video.caption} />
      <div
        data-reveal="media"
        className="video-frame"
        style={{ aspectRatio: `${video.width} / ${video.height}`, width: `min(100%, calc(76svh * ${ratio.toFixed(4)}))` }}
      >
        <video
          ref={ref}
          src={video.src}
          poster={video.poster ?? undefined}
          playsInline
          preload="metadata"
          controls={started}
          onPlay={() => {
            setStarted(true);
            music.duck(true);
          }}
          onPause={() => music.duck(false)}
          onEnded={() => music.duck(false)}
        />
        {!started ? (
          <button type="button" className="video-play" aria-label="Play the video" onClick={() => ref.current?.play()}>
            <span aria-hidden>▶</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}

/** The last screen: fireworks when it comes into view, and on demand. */
export function Finale({ finale, from }: { finale: GiftContent["finale"]; from: string }) {
  const fx = useFx();
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setShown(true);
        fx.fireworks(4200);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [fx]);

  const sparkle = () => {
    fx.fireworks(7000);
    fx.cannons();
  };

  return (
    <section ref={ref} className="gift-finale" data-shown={shown}>
      {finale.photo ? (
        <div className="finale-photo" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- sealed media, served as is */}
          <img src={finale.photo.src} alt="" width={finale.photo.width} height={finale.photo.height} />
        </div>
      ) : (
        <Heart className="finale-heart" />
      )}
      <Words as="h2" className="gift-finale-title" parts={[finale.title]} />
      <p data-reveal="up" className="gift-intro finale-line" style={{ "--delay": "300ms" } as CSSProperties} dir="auto">
        {finale.line}
      </p>
      <div data-reveal="up" style={{ "--delay": "450ms" } as CSSProperties}>
        <button type="button" className="gift-btn gift-btn-glow" onClick={sparkle}>
          <span aria-hidden>✨</span> {finale.button}
        </button>
      </div>
      <p data-reveal="fade" className="finale-sign" style={{ "--delay": "650ms" } as CSSProperties} dir="auto">
        with all my love, {from}
      </p>

      <nav className="finale-links">
        <a href="#top">Back to the top ↑</a>
        <Link href="/">Your portfolio →</Link>
      </nav>
    </section>
  );
}
