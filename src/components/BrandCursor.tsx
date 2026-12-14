"use client";

import { useEffect, useRef } from "react";

/* The gold ring + dot cursor and scroll progress bar from the original design. */
export default function BrandCursor() {
  const ring = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let mx = innerWidth / 2,
      my = innerHeight / 2,
      cx = mx,
      cy = my,
      raf = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (dot.current) dot.current.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
      ring.current?.classList.add("on");
      dot.current?.classList.add("on");
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      ring.current?.classList.toggle("big", !!t?.closest?.("a, button, label, select, input, textarea, [role=button], [role=tab]"));
    };
    const loop = () => {
      cx += (mx - cx) * 0.2;
      cy += (my - cy) * 0.2;
      if (ring.current) ring.current.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const scroll = () => {
      const h = document.documentElement.scrollHeight - innerHeight;
      if (bar.current) bar.current.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    };
    addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    addEventListener("scroll", scroll, { passive: true });
    scroll();
    raf = requestAnimationFrame(loop);
    return () => {
      removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      removeEventListener("scroll", scroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
      <div ref={bar} className="progress" aria-hidden="true" />
    </>
  );
}
