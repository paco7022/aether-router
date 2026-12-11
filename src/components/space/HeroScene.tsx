"use client";

import { useEffect, useRef } from "react";

/*
 * Layered planet scene for the dashboard hero.
 *
 * The art is one Nano Banana 3 composition split into parts in Google Flow:
 *   nebula.webp  — the clean background plate (planet + moon removed and in-painted)
 *   planet.webp  — the ringed planet, extracted as a transparent layer
 *   moon.webp    — the moon, extracted as a transparent layer
 * plus satellite.webp generated on its own. Positions are percentages of the original
 * 16:9 canvas, so the pieces line up exactly with the plate and can move independently:
 * the planet floats, the moon and the satellite orbit it (passing behind and in front),
 * and every layer shifts with the pointer at its own depth.
 */

// Crop boxes of the extracted layers inside the 16:9 canvas (from the alpha bbox).
const PLANET = { left: 37.243, top: 18.954, width: 62.757, height: 65.359 };
const MOON_W = 10.882; // % of stage width
const SAT_W = 9; // % of stage width

// Planet sphere centre in canvas fractions; the orbits are centred on it.
const CX = 0.739;
const CY = 0.524;
const ASPECT = 16 / 9;

type Orbit = { a: number; b: number; tilt: number; period: number; phase: number };
const MOON_ORBIT: Orbit = { a: 0.215, b: 0.055, tilt: -0.3, period: 48, phase: 0.55 };
const SAT_ORBIT: Orbit = { a: 0.155, b: 0.075, tilt: 0.42, period: 23, phase: 2.4 };

function place(o: Orbit, t: number) {
  const th = o.phase + (t / o.period) * Math.PI * 2;
  const ex = o.a * Math.cos(th);
  const ey = o.b * Math.sin(th);
  const x = CX + ex * Math.cos(o.tilt) - ey * Math.sin(o.tilt);
  const y = CY + (ex * Math.sin(o.tilt) + ey * Math.cos(o.tilt)) * ASPECT;
  const front = Math.sin(th) > 0;
  // tangent direction, for the satellite heading
  const dx = -o.a * Math.sin(th);
  const dy = o.b * Math.cos(th);
  const heading = Math.atan2(dx * Math.sin(o.tilt) + dy * Math.cos(o.tilt), dx * Math.cos(o.tilt) - dy * Math.sin(o.tilt));
  return { x, y, front, depth: (Math.sin(th) + 1) / 2, heading };
}

export function HeroScene() {
  const stageRef = useRef<HTMLDivElement>(null);
  const moonRef = useRef<HTMLDivElement>(null);
  const satRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const moon = moonRef.current;
    const sat = satRef.current;
    if (!stage || !moon || !sat) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const host = stage.closest<HTMLElement>("[data-hero-host]") ?? stage;

    let raf = 0;
    const p = { x: 0, y: 0, tx: 0, ty: 0 };
    const start = performance.now();

    function apply(el: HTMLDivElement, pos: ReturnType<typeof place>, rotate: boolean) {
      const scale = 0.72 + pos.depth * 0.28;
      el.style.left = `${pos.x * 100}%`;
      el.style.top = `${pos.y * 100}%`;
      // each orbiter sits in its own parallax layer; that layer's z-index decides
      // whether it passes in front of or behind the planet layer (z 2)
      if (el.parentElement) el.parentElement.style.zIndex = pos.front ? "3" : "1";
      el.style.filter = `brightness(${0.55 + pos.depth * 0.5})`;
      el.style.transform = `translate(-50%, -50%) scale(${scale})${rotate ? ` rotate(${pos.heading}rad)` : ""}`;
    }

    function frame(now: number) {
      const t = (now - start) / 1000;
      apply(moon!, place(MOON_ORBIT, t), false);
      apply(sat!, place(SAT_ORBIT, t), true);
      p.x += (p.tx - p.x) * 0.07;
      p.y += (p.ty - p.y) * 0.07;
      stage!.style.setProperty("--px", p.x.toFixed(4));
      stage!.style.setProperty("--py", p.y.toFixed(4));
      raf = requestAnimationFrame(frame);
    }

    function onMove(e: PointerEvent) {
      const r = host.getBoundingClientRect();
      p.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      p.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }
    function onLeave() {
      p.tx = 0;
      p.ty = 0;
    }

    if (reduced) {
      apply(moon, place(MOON_ORBIT, 0), false);
      apply(sat, place(SAT_ORBIT, 0), true);
      return;
    }
    raf = requestAnimationFrame(frame);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className="hero-scene" aria-hidden>
      <div ref={stageRef} className="hero-stage">
        <div className="hero-layer" style={{ ["--depth" as string]: 6 }}>
          <div className="hero-nebula" />
        </div>

        <div className="hero-layer" style={{ ["--depth" as string]: 14, zIndex: 2 }}>
          <div
            className="hero-planet"
            style={{ left: `${PLANET.left}%`, top: `${PLANET.top}%`, width: `${PLANET.width}%`, height: `${PLANET.height}%` }}
          >
            <div className="hero-planet-halo" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/space/planet.webp" alt="" draggable={false} />
          </div>
        </div>

        <div className="hero-layer" style={{ ["--depth" as string]: 24, zIndex: 3 }}>
          <div ref={moonRef} className="hero-orbiter" style={{ width: `${MOON_W}%` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/space/moon.webp" alt="" draggable={false} />
          </div>
        </div>
        <div className="hero-layer" style={{ ["--depth" as string]: 32, zIndex: 3 }}>
          <div ref={satRef} className="hero-orbiter hero-satellite" style={{ width: `${SAT_W}%` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/space/satellite.webp" alt="" draggable={false} />
          </div>
        </div>

        <span className="hero-sparkle" style={{ left: "52%", top: "22%", animationDelay: "0s" }} />
        <span className="hero-sparkle" style={{ left: "88%", top: "14%", animationDelay: "1.7s" }} />
        <span className="hero-sparkle" style={{ left: "60%", top: "82%", animationDelay: "3.1s" }} />
        <span className="hero-sparkle" style={{ left: "94%", top: "64%", animationDelay: "4.4s" }} />
      </div>
    </div>
  );
}
