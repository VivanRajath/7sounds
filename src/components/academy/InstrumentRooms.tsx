"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { audio, DRUMS, keyNote, mtof, now, pluck, voice } from "@/lib/audio";
import { INSTRUMENTS, TEACHERS, type InstrumentId } from "@/lib/academy-data";
import { presetEnquiry } from "@/components/EnquiryForm";
import { pauseRadio } from "@/lib/songs";
import Photo from "@/components/Photo";
import m from "@/components/media.module.css";
import s from "./academy.module.css";

/* Short sounds under each instrument photo: what the button says and what it plays. */
const piano = (notes: number[]) => () => notes.forEach((n, i) => keyNote(mtof(n), now() + i * 0.02, 1.4, 0.15));
const strum = (notes: number[]) => () => notes.forEach((n, i) => pluck(mtof(n), now() + i * 0.025, 0.42, 0.6));
const sing = (semi: number) => () => voice(mtof(60 + semi), now(), 0.9, 0.22);

const PADS: Record<InstrumentId, [label: string, play: () => void][]> = {
  piano: [
    ["C", piano([48, 60, 64, 67])],
    ["G", piano([43, 59, 62, 67])],
    ["Am", piano([45, 60, 64, 69])],
    ["F", piano([41, 60, 65, 69])],
  ],
  drums: [
    ["Kick", () => DRUMS.kick(now())],
    ["Snare", () => DRUMS.snare(now())],
    ["Hi-hat", () => DRUMS.hat(now())],
    ["Tom", () => DRUMS.tom(now())],
    ["Floor tom", () => DRUMS.floor(now())],
    ["Crash", () => DRUMS.crash(now())],
  ],
  guitar: [
    ["Em", strum([40, 47, 52, 55, 59, 64])],
    ["G", strum([43, 47, 50, 55, 59, 67])],
    ["C", strum([48, 52, 55, 60, 64])],
    ["D", strum([50, 57, 62, 66])],
  ],
  vocals: [
    ["Sa", sing(0)],
    ["Re", sing(2)],
    ["Ga", sing(4)],
    ["Ma", sing(5)],
    ["Pa", sing(7)],
    ["Dha", sing(9)],
    ["Ni", sing(11)],
  ],
};

export default function InstrumentRooms() {
  const [tab, setTab] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const inst = INSTRUMENTS[tab];
  const teachers = TEACHERS.filter((t) => t.teaches.includes(inst.id));

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (tab + d + INSTRUMENTS.length) % INSTRUMENTS.length;
    setTab(n);
    tabs.current[n]?.focus();
  };

  return (
    <section id="instruments" className="sec">
      <div className="wrap">
        <div className={m.head}>
          <h2 className="title">
            What you can <span className="gold">learn.</span>
          </h2>
          <p className="lead">Four instruments, each taught in four levels, from a first lesson to performing in front of people.</p>
        </div>
        <div className={m.tabs} role="tablist" aria-label="Instruments" onKeyDown={onKey}>
          {INSTRUMENTS.map((x, i) => (
            <button
              key={x.id}
              ref={(el) => void (tabs.current[i] = el)}
              type="button"
              role="tab"
              id={`itab-${x.id}`}
              aria-selected={tab === i}
              aria-controls="inst-panel"
              tabIndex={tab === i ? 0 : -1}
              className="chip"
              onClick={() => setTab(i)}
            >
              {x.name}
            </button>
          ))}
        </div>

        <div id="inst-panel" role="tabpanel" aria-labelledby={`itab-${inst.id}`} className={s.instPanel} key={inst.id}>
          <div>
            <Photo src={`/images/academy/${inst.id}.jpg`} alt={inst.alt} pos={inst.id === "vocals" ? "50% 22%" : undefined} ratio="4 / 3" sizes="(max-width: 960px) 92vw, 620px" />
            <p className={s.playHint}>{inst.play}</p>
            <div className={s.pads} role="group" aria-label={`${inst.name} sounds`}>
              {PADS[inst.id].map(([label, play]) => (
                <button key={label} type="button" className={s.pad} onClick={() => {
                    pauseRadio();
                    if (audio()) play();
                  }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className={s.instText}>
            <p className={s.instAbout}>{inst.about}</p>
            <ol className={s.levels}>
              {inst.levels.map((l) => (
                <li key={l.name}>
                  <b>{l.name}</b>
                  <span>{l.text}</span>
                </li>
              ))}
            </ol>
            <p className={s.taughtBy}>
              Taught by{" "}
              {teachers.map((t, i) => (
                <span key={t.name}>
                  <em>{t.name}</em>
                  {i < teachers.length - 2 ? ", " : i === teachers.length - 2 ? " and " : ""}
                </span>
              ))}
            </p>
            <button type="button" className="btn btn-gold" onClick={() => presetEnquiry({ topic: inst.name })}>
              Book a {inst.name.toLowerCase()} trial class
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
