"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type Music = {
  ready: boolean;
  playing: boolean;
  /** Load and play. Call from inside a tap or key press, or browsers block it. */
  start(src: string): void;
  toggle(): void;
  /** Step aside while a video plays, then come back. */
  duck(on: boolean): void;
};

const MusicContext = createContext<Music>({
  ready: false,
  playing: false,
  start() {},
  toggle() {},
  duck() {},
});

export const useMusic = () => useContext(MusicContext);

const VOLUME = 0.6;

export function MusicProvider({ children }: { children: React.ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const fadeRef = useRef(0);
  const duckedRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);

  const fade = useCallback((to: number, ms: number, then?: () => void) => {
    const audio = audioRef.current;
    if (!audio) return;
    cancelAnimationFrame(fadeRef.current);
    const from = audio.volume;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      audio.volume = from + (to - from) * t;
      if (t < 1) fadeRef.current = requestAnimationFrame(step);
      else then?.();
    };
    fadeRef.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    audio.play().then(() => fade(VOLUME, 2800), () => {});
  }, [fade]);

  const start = useCallback(
    (src: string) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.src = src;
      setReady(true);
      play();
    },
    [play],
  );

  // Restored visits (no tap yet) still get the button.
  const setSource = useCallback((src: string) => {
    const audio = audioRef.current;
    if (!audio || audio.src) return;
    audio.src = src;
    setReady(true);
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) play();
    else fade(0, 500, () => audio.pause());
  }, [fade, play]);

  const duck = useCallback(
    (on: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (on && !audio.paused) {
        duckedRef.current = true;
        fade(0, 400, () => audio.pause());
      } else if (!on && duckedRef.current) {
        duckedRef.current = false;
        play();
      }
    },
    [fade, play],
  );

  useEffect(() => () => cancelAnimationFrame(fadeRef.current), []);

  return (
    <MusicContext.Provider value={{ ready, playing, start, toggle, duck }}>
      <SetSourceContext.Provider value={setSource}>{children}</SetSourceContext.Provider>
      <audio
        ref={audioRef}
        loop
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
    </MusicContext.Provider>
  );
}

const SetSourceContext = createContext<(src: string) => void>(() => {});
export const useSetMusicSource = () => useContext(SetSourceContext);

/** Floating control, top right. */
export function MusicToggle({ title }: { title: string }) {
  const { ready, playing, toggle } = useMusic();
  if (!ready) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      className="gift-music"
      data-playing={playing}
      aria-label={playing ? `Pause ${title}` : `Play ${title}`}
    >
      <span className="gift-music-bars" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>
      <span className="gift-music-label">{title}</span>
    </button>
  );
}
