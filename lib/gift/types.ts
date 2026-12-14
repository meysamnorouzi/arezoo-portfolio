/** The birthday page's content once unsealed. Source: gift/content.mjs. */

export type GiftPhoto = {
  /** Full size, or null for a placeholder. */
  src: string | null;
  thumb: string | null;
  width: number;
  height: number;
  caption: string;
  date: string | null;
};

export type GiftContent = {
  name: string;
  from: string;
  hero: {
    eyebrow: string;
    title: string;
    persian: string;
    line: string;
    date: string | null;
  };
  wish: {
    title: string;
    intro: string;
    /** Number candles, e.g. "30". */
    number: string | null;
    /** Small candles around them. */
    candles: number;
    done: string;
  };
  memories: {
    title: string;
    intro: string;
    photos: GiftPhoto[];
  };
  reasons: {
    title: string;
    intro: string;
    items: string[];
    end: string;
  };
  letter: {
    title: string;
    greeting: string;
    paragraphs: string[];
    closing: string;
  };
  together: {
    title: string;
    since: string;
    line: string;
  } | null;
  video: {
    title: string;
    caption: string;
    src: string;
    poster: string | null;
    width: number;
    height: number;
  } | null;
  finale: {
    title: string;
    line: string;
    button: string;
    photo: { src: string; width: number; height: number } | null;
  };
  music: {
    src: string;
    title: string;
  } | null;
};
