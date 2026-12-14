"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { audio, keyNote, mtof, now } from "@/lib/audio";
import { pauseRadio } from "@/lib/songs";
import s from "./academy.module.css";

/*
 * A two-octave piano (C4 to C6). Each note you play is written on the
 * treble staff above and drifts left like a line of sheet music.
 */

const BASE = 60; // C4
const SEMIS = 25; // C4..C6
const NAMES = ["C", "C sharp", "D", "D sharp", "E", "F", "F sharp", "G", "G sharp", "A", "A sharp", "B"];
const DIA = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
const SHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
const KEYMAP = "AWSEDFTGYHUJKOLP;".split(""); // semitones 0..16

const LINE_GAP = 14;
const BOTTOM = 106; // E4 line
const yOf = (d: number) => BOTTOM - (d - 2) * (LINE_GAP / 2);

type Written = { id: number; d: number; sharp: boolean };

const WHITE: number[] = [];
const BLACK: { semi: number; after: number }[] = [];
for (let i = 0; i < SEMIS; i++) {
  if (SHARP[i % 12]) BLACK.push({ semi: i, after: WHITE.length - 1 });
  else WHITE.push(i);
}

const ODE = [4, 4, 5, 7, 7, 5, 4, 2, 0, 0, 2, 4, 4, 2, 2];
const ODE_LEN = [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5, 2];

export default function StaffPiano() {
  const [written, setWritten] = useState<Written[]>([]);
  const [down, setDown] = useState<Set<number>>(new Set());
  const nextId = useRef(0);
  const dragging = useRef(false);
  const demoTimers = useRef<number[]>([]);
  const staffRef = useRef<SVGSVGElement>(null);
  const [vbW, setVbW] = useState(1000);

  // keep the staff at a fixed height and stretch its viewBox to the full width
  useEffect(() => {
    const el = staffRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      if (width && height) setVbW(Math.round((width / height) * 150));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const play = useCallback((semi: number) => {
    if (semi < 0 || semi >= SEMIS || !audio()) return;
    pauseRadio();
    keyNote(mtof(BASE + semi), now(), 1.4, 0.24);
    const oct = Math.floor(semi / 12);
    const d = DIA[semi % 12] + oct * 7;
    const id = nextId.current++;
    setWritten((w) => [...w.slice(-22), { id, d, sharp: !!SHARP[semi % 12] }]);
    setDown((s0) => new Set(s0).add(semi));
    window.setTimeout(
      () =>
        setDown((s0) => {
          const n = new Set(s0);
          n.delete(semi);
          return n;
        }),
      200,
    );
  }, []);

  // computer keyboard
  useEffect(() => {
    const held = new Set<string>();
    const kd = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = e.key.toUpperCase();
      const i = KEYMAP.indexOf(k);
      if (i < 0 || held.has(k)) return;
      held.add(k);
      play(i);
    };
    const ku = (e: KeyboardEvent) => held.delete(e.key.toUpperCase());
    const up = () => (dragging.current = false);
    addEventListener("keydown", kd);
    addEventListener("keyup", ku);
    addEventListener("pointerup", up);
    return () => {
      removeEventListener("keydown", kd);
      removeEventListener("keyup", ku);
      removeEventListener("pointerup", up);
      demoTimers.current.forEach(clearTimeout);
    };
  }, [play]);

  const demo = () => {
    demoTimers.current.forEach(clearTimeout);
    demoTimers.current = [];
    let t = 0;
    // phones show only the first octave, so play it there
    const octave = matchMedia("(max-width: 560px)").matches ? 0 : 12;
    ODE.forEach((semi, i) => {
      demoTimers.current.push(window.setTimeout(() => play(semi + octave), t));
      t += ODE_LEN[i] * 380;
    });
  };

  const keyProps = (semi: number) => ({
    "aria-label": `${NAMES[semi % 12]} ${4 + Math.floor(semi / 12)}`,
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      dragging.current = true;
      play(semi);
    },
    onPointerEnter: () => dragging.current && play(semi),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        play(semi);
      }
    },
  });

  return (
    <div className={s.staffPiano}>
      <svg
        ref={staffRef}
        className={s.staff}
        viewBox={`0 0 ${vbW} 150`}
        style={{ ["--from" as string]: `${vbW - 30}px` }}
        aria-hidden="true"
      >
        {[0, 1, 2, 3, 4].map((l) => (
          <line key={l} x1="0" x2={vbW} y1={BOTTOM - l * LINE_GAP} y2={BOTTOM - l * LINE_GAP} />
        ))}
        <path
          className={s.clef}
          transform="translate(0 -10)"
          d="M52 136c-9 2-14-6-8-11 6-4 12 2 8 8M50 134 61 26c2-15 20-12 14 4-6 15-34 28-33 52 1 18 17 27 31 24 13-3 16-19 5-25-11-7-25 1-22 13 2 9 11 10 15 4"
        />
        {written.map((n) => {
          const y = yOf(n.d);
          const ledgers: number[] = [];
          if (n.d <= 0) ledgers.push(yOf(0));
          for (let d = 12; d <= n.d; d += 2) ledgers.push(yOf(d));
          const up = n.d < 6;
          return (
            <g key={n.id} className={s.written}>
              {ledgers.map((ly) => (
                <line key={ly} className={s.ledger} x1="-13" x2="13" y1={ly} y2={ly} />
              ))}
              {n.sharp && <path className={s.sharpSign} d={`M-26 ${y - 9}v16M-20 ${y - 11}v16M-30 ${y - 2}l14 -4M-30 ${y + 5}l14 -4`} />}
              <ellipse cx="0" cy={y} rx="8.5" ry="6" transform={`rotate(-20 0 ${y})`} />
              <line className={s.stem} x1={up ? 7.6 : -7.6} x2={up ? 7.6 : -7.6} y1={y} y2={up ? y - 42 : y + 42} />
            </g>
          );
        })}
      </svg>

      <div className={s.keysBox}>
      <div className={s.keys} role="group" aria-label="Piano keyboard, two octaves from middle C">
        {WHITE.map((semi) => (
          <button key={semi} type="button" className={`${s.white} ${down.has(semi) ? s.keyDown : ""}`} {...keyProps(semi)}>
            {semi < KEYMAP.length && !SHARP[semi % 12] ? <kbd>{KEYMAP[semi]}</kbd> : null}
          </button>
        ))}
        {BLACK.map(({ semi, after }) => (
          <button
            key={semi}
            type="button"
            className={`${s.black} ${down.has(semi) ? s.keyDown : ""}`}
            style={{ left: `calc(${((after + 1) / WHITE.length) * 100}% - var(--bw) / 2)` }}
            {...keyProps(semi)}
          />
        ))}
      </div>
      </div>
      <div className={s.pianoFoot}>
        <button type="button" className={s.textBtn} onClick={demo}>
          Play a melody for me
        </button>
        <span className={s.keyHint}>Use your keyboard: A to K plays the white and black keys from middle C.</span>
      </div>
    </div>
  );
}
