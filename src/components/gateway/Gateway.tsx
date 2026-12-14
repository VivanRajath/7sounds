"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { chord } from "@/lib/audio";
import GoldWaves from "@/components/GoldWaves";
import s from "./gateway.module.css";

type Id = "studio" | "academy" | "shop";

const ENTRIES: { id: Id; title: string; line: string; chord: number[]; kind: "keys" | "pluck"; icon: React.ReactNode }[] = [
  {
    id: "studio",
    title: "Enter the Studio",
    line: "Recording, jamming room, production, dubbing",
    chord: [45, 52, 57, 60, 64],
    kind: "keys",
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="9" y="2" width="6" height="12" rx="3" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8" />
      </svg>
    ),
  },
  {
    id: "academy",
    title: "Enter the Academy",
    line: "Piano, drums, guitar and vocals classes",
    chord: [60, 64, 67, 72, 76],
    kind: "keys",
    icon: (
      <svg viewBox="0 0 24 24">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <path d="M7 6v7M12 6v7M17 6v7" />
      </svg>
    ),
  },
  {
    id: "shop",
    title: "Enter the Shop",
    line: "Instruments, studio gear and accessories",
    chord: [40, 47, 52, 55, 59, 64],
    kind: "pluck",
    icon: (
      <svg viewBox="0 0 24 24">
        <path d="M11 13 20 4M18 2l4 4M14.5 9.5a4 4 0 0 0-5.6 0L4 14.4a4.5 4.5 0 1 0 6.4 6.4l4.1-4.9a4 4 0 0 0 0-6.4z" />
        <circle cx="9" cy="15" r="1.5" />
      </svg>
    ),
  },
];

const NAME = "7 SOUNDS";

export default function Gateway() {
  const router = useRouter();
  const [going, setGoing] = useState<Id | null>(null);
  const [pluck, setPluck] = useState(0);

  useEffect(() => {
    ENTRIES.forEach((e) => router.prefetch(`/${e.id}`));
  }, [router]);

  const enter = (e: (typeof ENTRIES)[number]) => {
    if (going) return;
    chord(e.chord, e.kind);
    setPluck((p) => p + 1);
    setGoing(e.id);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => router.push(`/${e.id}`), reduce ? 0 : 900);
  };

  return (
    <main id="main" className={`${s.intro} ${going ? s.gone : ""}`}>
      <GoldWaves className={s.waves} />
      <div className={s.inner}>
        <Image src="/logo.webp" alt="7 Sounds Projects logo" width={150} height={200} priority className={s.logo} />
        <div key={pluck} className={`${s.strings} ${pluck ? s.pluck : ""}`} aria-hidden="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} />
          ))}
        </div>
        <h1 className={s.name} aria-label="7 Sounds Projects">
          {[...NAME].map((c, i) => (
            <span key={i} className={s.letter} style={{ animationDelay: `${1.1 + i * 0.07}s` }} aria-hidden="true">
              <span className="gold">{c === " " ? " " : c}</span>
            </span>
          ))}
        </h1>
        <p className={s.sub} aria-hidden="true">
          PROJECTS
        </p>

        <nav className={s.entries} aria-label="Choose where to go">
          {ENTRIES.map((e, i) => (
            <button
              key={e.id}
              type="button"
              className={`${s.entry} ${going === e.id ? s.chosen : ""}`}
              style={{ animationDelay: `${2.3 + i * 0.15}s` }}
              onClick={() => enter(e)}
            >
              <span className={s.ic} aria-hidden="true">
                {e.icon}
              </span>
              <span className={s.txt}>
                <b>{e.title}</b>
                <small>{e.line}</small>
              </span>
              <span className={s.play} aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </button>
          ))}
        </nav>
        <span className={s.hint}>SOUND ON FOR THE FULL EXPERIENCE</span>
      </div>
    </main>
  );
}
