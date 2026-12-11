"use client";

import { useEffect } from "react";

const SELECTOR = ".glass-card, .glass-card-elevated, .action-tile";

/**
 * One delegated pointer listener that feeds --mx / --my to whichever card is under the
 * pointer, so every glass card on the page gets a starlight spotlight that follows the
 * cursor (the CSS lives in globals.css under "Space theme").
 */
export function CardSpotlight() {
  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    let current: HTMLElement | null = null;
    function onMove(e: PointerEvent) {
      const el = (e.target as Element | null)?.closest?.(SELECTOR) as HTMLElement | null;
      if (current && current !== el) current.style.removeProperty("--spot");
      current = el;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
      el.style.setProperty("--spot", "1");
    }
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => document.removeEventListener("pointermove", onMove);
  }, []);
  return null;
}
