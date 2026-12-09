"use client";
import { useEffect } from "react";

/**
 * Sayfadaki .reveal öğelerini görünür olduklarında yumuşakça gösterir.
 * JS yoksa veya prefers-reduced-motion açıksa içerik doğrudan görünür (bkz. base.css).
 */
export function RevealObserver() {
  useEffect(() => {
    document.documentElement.classList.add("js");
    const els = () => Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
    if (!("IntersectionObserver" in window)) {
      els().forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const observeAll = () => els().forEach((el) => io.observe(el));
    observeAll();
    const mo = new MutationObserver(observeAll);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);
  return null;
}
