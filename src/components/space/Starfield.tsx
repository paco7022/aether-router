"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number; // 0..1
  y: number; // 0..1
  r: number; // radius in css px
  depth: number; // 0 (far) .. 1 (near) — drives parallax + drift speed
  phase: number;
  speed: number; // twinkle speed
  hue: number;
};

type Meteor = { x: number; y: number; vx: number; vy: number; life: number; max: number };

const HUES = [210, 190, 265, 285, 0]; // blue-white, cyan, violet, magenta, white

/**
 * Full-bleed animated starfield: three depth layers of twinkling stars that drift slowly,
 * shift with the pointer (parallax) and get the occasional shooting star.
 * Runs at ~30 fps, pauses when the tab is hidden and draws a single static frame when the
 * user prefers reduced motion.
 */
export function Starfield({
  density = 1,
  meteors = true,
  className,
}: {
  density?: number;
  meteors?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars: Star[] = [];
    const shooting: Meteor[] = [];
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let raf = 0;
    let last = 0;
    let nextMeteor = performance.now() + 2500 + Math.random() * 4000;

    function seed() {
      const count = Math.round(((w * h) / 5200) * density);
      stars = Array.from({ length: Math.min(count, 520) }, () => {
        const depth = Math.random() ** 2.2; // most stars far away
        return {
          x: Math.random(),
          y: Math.random(),
          r: 0.35 + depth * 1.35 + (Math.random() < 0.03 ? 0.8 : 0),
          depth,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.8,
          hue: HUES[Math.floor(Math.random() * HUES.length)],
        };
      });
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas!.width = Math.round(w * dpr);
      canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
      if (reduced) draw(0);
    }

    function draw(t: number) {
      ctx!.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      const time = t / 1000;

      for (const s of stars) {
        const drift = reduced ? 0 : time * (0.002 + s.depth * 0.006);
        const px = ((s.x + drift) % 1) * w + pointer.x * s.depth * 26;
        const py = s.y * h + pointer.y * s.depth * 18;
        const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
        const alpha = (0.25 + s.depth * 0.75) * tw;
        const sat = s.hue === 0 ? 0 : 70;
        ctx!.fillStyle = `hsla(${s.hue}, ${sat}%, 88%, ${alpha})`;
        ctx!.beginPath();
        ctx!.arc(px, py, s.r, 0, Math.PI * 2);
        ctx!.fill();
        if (s.r > 1.4 && tw > 0.8) {
          // tiny diffraction cross on the brightest stars
          ctx!.strokeStyle = `hsla(${s.hue}, ${sat}%, 90%, ${alpha * 0.35})`;
          ctx!.lineWidth = 0.6;
          ctx!.beginPath();
          ctx!.moveTo(px - s.r * 3.2, py);
          ctx!.lineTo(px + s.r * 3.2, py);
          ctx!.moveTo(px, py - s.r * 3.2);
          ctx!.lineTo(px, py + s.r * 3.2);
          ctx!.stroke();
        }
      }

      if (meteors && !reduced) {
        if (t > nextMeteor) {
          const fromLeft = Math.random() < 0.5;
          const speed = 9 + Math.random() * 6;
          const angle = (fromLeft ? 0.35 : Math.PI - 0.35) + (Math.random() - 0.5) * 0.3;
          shooting.push({
            x: fromLeft ? Math.random() * w * 0.6 : w * 0.4 + Math.random() * w * 0.6,
            y: Math.random() * h * 0.45,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 0,
            max: 38 + Math.random() * 22,
          });
          nextMeteor = t + 5000 + Math.random() * 9000;
        }
        for (let i = shooting.length - 1; i >= 0; i--) {
          const m = shooting[i];
          m.life += 1;
          m.x += m.vx;
          m.y += m.vy;
          const k = 1 - m.life / m.max;
          const tail = 14;
          const grad = ctx!.createLinearGradient(m.x, m.y, m.x - m.vx * tail, m.y - m.vy * tail);
          grad.addColorStop(0, `rgba(220, 245, 255, ${0.9 * k})`);
          grad.addColorStop(0.3, `rgba(34, 211, 238, ${0.45 * k})`);
          grad.addColorStop(1, "rgba(139, 92, 246, 0)");
          ctx!.strokeStyle = grad;
          ctx!.lineWidth = 1.6;
          ctx!.lineCap = "round";
          ctx!.beginPath();
          ctx!.moveTo(m.x, m.y);
          ctx!.lineTo(m.x - m.vx * tail, m.y - m.vy * tail);
          ctx!.stroke();
          if (m.life >= m.max) shooting.splice(i, 1);
        }
      }
    }

    function loop(t: number) {
      raf = requestAnimationFrame(loop);
      if (t - last < 33) return; // ~30 fps is plenty for a backdrop
      last = t;
      draw(t);
    }

    function onPointer(e: PointerEvent) {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function onVisibility() {
      if (reduced) return;
      if (document.hidden) cancelAnimationFrame(raf);
      else raf = requestAnimationFrame(loop);
    }

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (!reduced) {
      raf = requestAnimationFrame(loop);
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, meteors]);

  return <canvas ref={ref} aria-hidden className={className} style={{ width: "100%", height: "100%", display: "block" }} />;
}
