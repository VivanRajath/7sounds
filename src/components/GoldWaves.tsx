"use client";

import { useEffect, useRef } from "react";
import { getAnalyser } from "@/lib/audio";

/* The original hero animation: gold strings that ripple near the cursor and swell with the audio. */
export default function GoldWaves({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0,
      H = 0,
      raf = 0,
      visible = true,
      level = 0,
      mx = -9999,
      my = -9999;
    const freq = new Uint8Array(512);
    const parts = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + 0.3, s: Math.random() * 0.0004 + 0.0001 }));

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = c.offsetWidth;
      H = c.offsetHeight;
      c.width = W * dpr;
      c.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      mx = e.clientX - r.left;
      my = e.clientY - r.top;
    };
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(c);

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      const a = getAnalyser();
      if (a) {
        a.getByteFrequencyData(freq);
        let sum = 0;
        for (let i = 0; i < 64; i++) sum += freq[i];
        level = level * 0.8 + (sum / 64 / 255) * 0.2;
      }
      g.clearRect(0, 0, W, H);
      for (let k = 0; k < 6; k++) {
        const base = H * (0.3 + k * 0.08);
        g.beginPath();
        for (let x = 0; x <= W; x += 8) {
          const d = Math.exp(-((x - mx) ** 2 / 40000 + (base - my) ** 2 / 8000));
          const y = base + Math.sin(x * 0.006 + t * 0.0012 + k) * (10 + k * 3 + level * 60) + Math.sin(t * 0.02 + x * 0.05) * d * 14;
          if (x) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.strokeStyle = `rgba(255,${190 + k * 8},${60 + k * 10},${0.1 + k * 0.035 + level * 0.3})`;
        g.lineWidth = 1 + k * 0.15;
        g.stroke();
      }
      g.fillStyle = "rgba(255,214,102,.5)";
      parts.forEach((p) => {
        p.y -= p.s * 16;
        if (p.y < 0) p.y = 1;
        g.beginPath();
        g.arc(p.x * W, p.y * H, p.r, 0, 7);
        g.fill();
      });
    };

    size();
    addEventListener("resize", size);
    addEventListener("pointermove", move, { passive: true });
    if (reduce) frame(0);
    else raf = requestAnimationFrame(frame);
    if (reduce) cancelAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("resize", size);
      removeEventListener("pointermove", move);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
