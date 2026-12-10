"use client";

import { useEffect } from "react";

/**
 * Inline, before paint: opt the page into reveal animations. Without
 * JavaScript, or with reduced motion, the class is never set and nothing
 * is hidden.
 */
export const motionBootScript = `(function(){try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){document.documentElement.classList.add('motion')}}catch(e){}})();`;

/**
 * Watches every [data-reveal] element and marks it [data-in] the first time
 * it scrolls into view. Children of [data-reveal="stagger"] get an index
 * (--i) so CSS can delay each one. New elements (route changes, "More
 * roles") are picked up through a MutationObserver.
 */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("motion")) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).setAttribute("data-in", "");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );

    const seen = new WeakSet<Element>();

    const scan = () => {
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        if (el.dataset.reveal === "stagger") {
          Array.from(el.children).forEach((child, i) => {
            const c = child as HTMLElement;
            if (!c.style.getPropertyValue("--i")) c.style.setProperty("--i", String(i));
          });
        }
        if (seen.has(el)) return;
        seen.add(el);
        if (el.hasAttribute("data-in")) return;
        io.observe(el);
      });
    };

    scan();

    let frame = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    mo.observe(document.body, { childList: true, subtree: true });

    // Safety net: never leave content hidden (e.g. printing, odd layouts).
    const reveal = () =>
      document
        .querySelectorAll("[data-reveal]:not([data-in])")
        .forEach((el) => el.setAttribute("data-in", ""));
    window.addEventListener("beforeprint", reveal);

    return () => {
      io.disconnect();
      mo.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("beforeprint", reveal);
    };
  }, []);

  return <div aria-hidden className="scroll-progress" />;
}
