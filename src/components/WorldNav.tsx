"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import s from "./shared.module.css";

type World = "studio" | "academy" | "shop";

const WORLDS: { id: World; href: string; label: string }[] = [
  { id: "studio", href: "/studio", label: "Studio" },
  { id: "academy", href: "/academy", label: "Academy" },
  { id: "shop", href: "/shop", label: "Shop" },
];

export default function WorldNav({
  world,
  links,
  cta,
}: {
  world: World;
  links: { href: string; label: string }[];
  cta: { href: string; label: string };
}) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const on = () => setSolid(scrollY > 30);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", esc);
    return () => removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className={`${s.nav} ${solid ? s.solid : ""}`}>
      <div className={s.navIn}>
        <Link href="/" className={s.brand} aria-label="7 Sounds Projects, back to the entrance">
          <Image src="/logo.webp" alt="" width={36} height={48} priority />
          <span className={s.brandText}>
            <b>7 Sounds</b>
            <small>PROJECTS</small>
          </span>
        </Link>

        <nav className={s.worlds} aria-label="Switch world">
          {WORLDS.map((w) => (
            <Link key={w.id} href={w.href} aria-current={w.id === world ? "page" : undefined} className={w.id === world ? s.here : ""}>
              {w.label}
            </Link>
          ))}
        </nav>

        <nav id="section-links" className={`${s.links} ${open ? s.open : ""}`} aria-label="On this page">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <a href={cta.href} className={s.ctaMobile} onClick={() => setOpen(false)}>
            {cta.label}
          </a>
        </nav>

        <a href={cta.href} className={s.cta}>
          {cta.label}
        </a>
        <button
          type="button"
          className={`${s.burger} ${open ? s.burgerOpen : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="section-links"
          onClick={() => setOpen((o) => !o)}
        >
          <i />
        </button>
      </div>
    </header>
  );
}
