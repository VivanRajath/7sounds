"use client";

import { useEffect, useRef } from "react";

/*
 * Cursor trail: the pointer path becomes a short five-line staff
 * and notes are dropped onto it as you move. Colour comes from the
 * --trail CSS variable of the current world.
 */

type Pt = { x: number; y: number; t: number };
type Note = { x: number; y: number; vy: number; rot: number; vr: number; born: number; kind: number; size: number };

const LIFE = 1400;
const STAFF_LIFE = 520;
const GAP = 5; // px between staff lines

function drawNote(g: CanvasRenderingContext2D, n: Note, alpha: number, color: string) {
  g.save();
  g.translate(n.x, n.y);
  g.rotate(n.rot);
  g.globalAlpha = alpha;
  g.fillStyle = color;
  g.strokeStyle = color;
  const s = n.size;
  g.lineWidth = Math.max(1, s * 0.12);
  const head = (x: number, y: number, open = false) => {
    g.beginPath();
    g.ellipse(x, y, s * 0.42, s * 0.3, -0.35, 0, Math.PI * 2);
    if (open) {
      g.lineWidth = Math.max(1, s * 0.1);
      g.stroke();
    } else g.fill();
  };
  const stem = (x: number, y: number) => {
    g.beginPath();
    g.moveTo(x + s * 0.38, y - s * 0.08);
    g.lineTo(x + s * 0.38, y - s * 1.7);
    g.stroke();
  };
  switch (n.kind) {
    case 0: // quarter
      head(0, 0);
      stem(0, 0);
      break;
    case 1: // eighth with flag
      head(0, 0);
      stem(0, 0);
      g.beginPath();
      g.moveTo(s * 0.38, -s * 1.7);
      g.quadraticCurveTo(s * 1.1, -s * 1.1, s * 0.75, -s * 0.55);
      g.stroke();
      break;
    case 2: // beamed pair
      head(0, 0);
      head(s * 1.2, -s * 0.25);
      stem(0, 0);
      stem(s * 1.2, -s * 0.25);
      g.lineWidth = s * 0.28;
      g.beginPath();
      g.moveTo(s * 0.38, -s * 1.7);
      g.lineTo(s * 1.58, -s * 1.95);
      g.stroke();
      break;
    default: // half note
      head(0, 0, true);
      stem(0, 0);
  }
  g.restore();
}

export default function NoteTrail() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = c.getContext("2d");
    if (!g) return;

    let w = 0,
      h = 0,
      raf = 0,
      color = "#FFC93C",
      lastSpawn = 0,
      dist = 0;
    const pts: Pt[] = [];
    const notes: Note[] = [];

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const readColor = () => {
      const v = getComputedStyle(document.getElementById("main") ?? document.body).getPropertyValue("--trail").trim();
      if (v) color = v;
    };
    size();
    readColor();
    const colorTimer = window.setInterval(readColor, 400);

    const onMove = (e: PointerEvent) => {
      const t = performance.now();
      const p = { x: e.clientX, y: e.clientY, t };
      const prev = pts[pts.length - 1];
      if (prev) dist += Math.hypot(p.x - prev.x, p.y - prev.y);
      pts.push(p);
      const touch = e.pointerType === "touch";
      if (dist > (touch ? 60 : 38) && t - lastSpawn > 45) {
        dist = 0;
        lastSpawn = t;
        const line = Math.floor(Math.random() * 5) - 2;
        notes.push({
          x: p.x + (Math.random() - 0.5) * 6,
          y: p.y + line * GAP,
          vy: -0.25 - Math.random() * 0.35,
          rot: (Math.random() - 0.5) * 0.5,
          vr: (Math.random() - 0.5) * 0.004,
          born: t,
          kind: Math.floor(Math.random() * 4),
          size: 8 + Math.random() * 5,
        });
        if (notes.length > 40) notes.shift();
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const frame = (t: number) => {
      raf = 0;
      g.clearRect(0, 0, w, h);
      while (pts.length && t - pts[0].t > STAFF_LIFE) pts.shift();
      if (pts.length > 80) pts.splice(0, pts.length - 80);

      // staff ribbon: five lines offset along the path normal
      if (pts.length > 2) {
        g.lineWidth = 1;
        g.strokeStyle = color;
        for (let k = -2; k <= 2; k++) {
          g.beginPath();
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1],
              b = pts[i];
            const dx = b.x - a.x,
              dy = b.y - a.y,
              len = Math.hypot(dx, dy) || 1;
            const nx = -dy / len,
              ny = dx / len;
            const x = b.x + nx * k * GAP,
              y = b.y + ny * k * GAP;
            if (i === 1) g.moveTo(x, y);
            else g.lineTo(x, y);
          }
          const age = (t - pts[pts.length - 1].t) / STAFF_LIFE;
          g.globalAlpha = Math.max(0, 0.35 * (1 - age));
          g.stroke();
        }
        g.globalAlpha = 1;
      }

      for (let i = notes.length - 1; i >= 0; i--) {
        const n = notes[i];
        const age = (t - n.born) / LIFE;
        if (age >= 1) {
          notes.splice(i, 1);
          continue;
        }
        n.y += n.vy;
        n.rot += n.vr;
        const a = age < 0.1 ? age * 10 : 1 - (age - 0.1) / 0.9;
        drawNote(g, n, a * 0.9, color);
      }

      if (notes.length || pts.length) raf = requestAnimationFrame(frame);
    };

    addEventListener("pointermove", onMove, { passive: true });
    addEventListener("resize", size);
    return () => {
      removeEventListener("pointermove", onMove);
      removeEventListener("resize", size);
      clearInterval(colorTimer);
      cancelAnimationFrame(raf);
    };
  }, []);

  return <canvas ref={ref} className="note-trail" aria-hidden="true" />;
}
