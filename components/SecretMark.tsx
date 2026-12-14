"use client";

import { useRouter } from "next/navigation";
import { GIFT_PATH } from "@/lib/gift/path";

/**
 * The "©" in the footer. Looks like plain text; on hover it softly turns
 * into a heart, and a click opens the birthday page. A button rather than a
 * link, so the path never shows in the status bar or the page's links.
 */
export function SecretMark() {
  const router = useRouter();

  return (
    <button
      type="button"
      aria-label="Copyright"
      className="secret-mark"
      onClick={() => router.push(`${GIFT_PATH}/`)}
    >
      <span className="secret-mark-c" aria-hidden>
        ©
      </span>
      <svg className="secret-mark-heart" viewBox="0 0 24 24" aria-hidden>
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    </button>
  );
}
