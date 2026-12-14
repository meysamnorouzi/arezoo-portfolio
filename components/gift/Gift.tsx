"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { unlock, unlockWithKey } from "@/lib/gift/cipher";
import { sealed } from "@/lib/gift/sealed";
import type { GiftContent } from "@/lib/gift/types";
import { Cake } from "./Cake";
import { Finale, Together, VideoNote } from "./Extras";
import { FxProvider } from "./fx";
import { Hero } from "./Hero";
import { Letter } from "./Letter";
import { LockScreen } from "./LockScreen";
import { Memories } from "./Memories";
import { MusicProvider, MusicToggle, useMusic, useSetMusicSource } from "./music";
import { Reasons } from "./Reasons";
import { Sky } from "./Sky";

const KEY = "gift:key";

// The key from an earlier unlock in this tab. Undefined while rendering on
// the server and hydrating, so the first paint matches the static HTML.
const noSubscribe = () => () => {};
const readKey = () => {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const serverKey = () => undefined;

export function Gift({ className = "" }: { className?: string }) {
  return (
    <div id="top" className={`gift ${className}`}>
      <Sky />
      <FxProvider>
        <MusicProvider>
          <Experience />
        </MusicProvider>
      </FxProvider>
    </div>
  );
}

function Experience() {
  const music = useMusic();
  const setMusicSource = useSetMusicSource();
  const storedKey = useSyncExternalStore(noSubscribe, readKey, serverKey);
  const restored = useMemo(
    () => (storedKey && sealed ? unlockWithKey<GiftContent>(sealed, storedKey) : null),
    [storedKey],
  );
  const [unlocked, setUnlocked] = useState<GiftContent | null>(null);
  const [opened, setOpened] = useState(false);

  // A reload can't autoplay, but the music button is there to tap.
  useEffect(() => {
    if (restored?.music) setMusicSource(restored.music.src);
  }, [restored, setMusicSource]);

  // Runs inside the key press that completes the code, so music may start.
  const verify = useCallback(
    (code: string) => {
      if (!sealed) return false;
      const result = unlock<GiftContent>(sealed, code);
      if (!result) return false;
      try {
        sessionStorage.setItem(KEY, result.key);
      } catch {}
      if (result.content.music) music.start(result.content.music.src);
      setUnlocked(result.content);
      return true;
    },
    [music],
  );

  const onOpened = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    setOpened(true);
  }, []);

  if (storedKey === undefined) return null;

  const content = unlocked ?? restored;
  // Already opened in this tab (a reload): skip the lock.
  const open = opened || (!!restored && !unlocked);

  if (!open || !content) {
    return <LockScreen verify={verify} onOpened={onOpened} hint={sealed?.hint ?? null} />;
  }

  // Sections number themselves in order, skipping the ones left out.
  let n = 0;
  const next = () => ++n;

  return (
    <>
      {opened ? <div className="gift-flash" aria-hidden /> : null}
      {content.music ? <MusicToggle title={content.music.title || "Our song"} /> : null}
      <div className="gift-story">
        <Hero content={content} />
        <Cake wish={content.wish} index={next()} />
        {content.memories.photos.length ? <Memories memories={content.memories} index={next()} /> : null}
        {content.reasons.items.length ? <Reasons reasons={content.reasons} index={next()} /> : null}
        <Letter letter={content.letter} from={content.from} index={next()} />
        {content.together ? <Together together={content.together} index={next()} /> : null}
        {content.video ? <VideoNote video={content.video} index={next()} /> : null}
        <Finale finale={content.finale} from={content.from} />
      </div>
    </>
  );
}
