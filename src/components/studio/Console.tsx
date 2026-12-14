"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { audio, DRUMS, getAnalyser, keyNote, makeChannel, mtof, noise, tone, voice } from "@/lib/audio";
import { SERVICES } from "@/lib/studio-data";
import { presetEnquiry } from "@/components/EnquiryForm";
import { pauseRadio, RADIO_ON } from "@/lib/songs";
import s from "./studio.module.css";

const BPM = 96;
const STEPS = 64; // four bars of sixteenths
const CHORDS = [
  [57, 60, 64],
  [53, 57, 60],
  [48, 52, 55],
  [55, 59, 62],
]; // Am F C G
const SEGMENTS = 12;

type Part = (step: number, t: number, out: AudioNode) => void;

const at = (pat: string, step: number) => pat[step % pat.length] === "x";

const PARTS: Part[] = [
  // Recording: lead keys melody
  (step, t, out) => {
    const bar = Math.floor(step / 16) % 4,
      i = step % 16;
    const c = CHORDS[bar];
    const map: Record<number, number> = { 0: c[2] + 12, 3: c[1] + 12, 6: c[0] + 12, 8: c[1] + 12, 10: c[2] + 12, 14: c[0] + 24 };
    if (map[i] !== undefined) keyNote(mtof(map[i]), t, 0.6, 0.18, out);
  },
  // Jamming room: kick and snare
  (step, t, out) => {
    if (at("x.....x...x.....", step)) DRUMS.kick(t, out);
    if (at("....x.......x...", step)) DRUMS.snare(t, out);
  },
  // Production: synth bass
  (step, t, out) => {
    const bar = Math.floor(step / 16) % 4;
    if (at("x..x..x...x...x.", step)) tone(t, mtof(CHORDS[bar][0] - 24), 0.28, "sawtooth", 0.2, undefined, out);
  },
  // Mixing: hats and claps
  (step, t, out) => {
    if (at("x.x.x.x.x.x.x.x.", step)) noise(t, 0.04, "highpass", 8000, 0.22, out);
    if (at("..............x.", step)) noise(t, 0.25, "highpass", 6500, 0.16, out);
    if (at("....x.......x...", step)) DRUMS.clap(t, out);
  },
  // Dubbing: pad chords
  (step, t, out) => {
    if (step % 16 !== 0) return;
    const c = CHORDS[Math.floor(step / 16) % 4];
    c.forEach((m) => tone(t, mtof(m), 2.4, "triangle", 0.06, undefined, out, 0.4));
  },
  // Podcast and voice-over: a sung "ooh"
  (step, t, out) => {
    const bar = Math.floor(step / 16) % 4;
    if (step % 16 === 8 && bar % 2 === 1) voice(mtof(CHORDS[bar][1] + 12), t, 0.9, 0.12, out);
  },
];

export default function Console() {
  const [playing, setPlaying] = useState(false);
  const [levels, setLevels] = useState<number[]>(() => SERVICES.map(() => 75));
  const [mute, setMute] = useState<boolean[]>(() => SERVICES.map(() => false));
  const [solo, setSolo] = useState<boolean[]>(() => SERVICES.map(() => false));
  const [sel, setSel] = useState(0);

  const chans = useRef<({ input: GainNode; meter: AnalyserNode } | null)[]>([]);
  const meterEls = useRef<(HTMLSpanElement | null)[]>([]);
  const masterEl = useRef<HTMLSpanElement | null>(null);
  const stepEl = useRef<HTMLSpanElement | null>(null);
  const timer = useRef<number | null>(null);
  const raf = useRef(0);

  const ensureChannels = useCallback(() => {
    if (chans.current.length) return true;
    if (!audio()) return false;
    chans.current = SERVICES.map(() => makeChannel(0.75));
    return true;
  }, []);

  // apply fader / mute / solo to the audio graph
  useEffect(() => {
    const anySolo = solo.some(Boolean);
    chans.current.forEach((c, i) => {
      if (!c) return;
      const on = !mute[i] && (!anySolo || solo[i]);
      c.input.gain.setTargetAtTime(on ? (levels[i] / 100) * 0.95 : 0, c.input.context.currentTime, 0.03);
    });
  }, [levels, mute, solo, playing]);

  const stop = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
  }, []);

  const start = useCallback(() => {
    const ctx = audio();
    if (!ctx || !ensureChannels()) return;
    pauseRadio();
    let step = 0;
    let next = ctx.currentTime + 0.08;
    const sixteenth = 60 / BPM / 4;
    timer.current = window.setInterval(() => {
      while (next < ctx.currentTime + 0.12) {
        chans.current.forEach((c, i) => c && PARTS[i](step, next, c.input));
        if (stepEl.current && step % 4 === 0) {
          const bar = Math.floor(step / 16) + 1,
            beat = (step % 16) / 4 + 1;
          stepEl.current.textContent = `${bar}.${beat}`;
        }
        next += sixteenth;
        step = (step + 1) % STEPS;
      }
    }, 25);
    setPlaying(true);
  }, [ensureChannels]);

  const toggle = useCallback(() => (timer.current ? stop() : start()), [start, stop]);

  // meters
  useEffect(() => {
    const buf = new Uint8Array(256);
    const rms = (a: AnalyserNode) => {
      a.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      return Math.min(1, Math.sqrt(sum / buf.length) * 4);
    };
    const peaks = SERVICES.map(() => 0);
    let mPeak = 0;
    const frame = () => {
      raf.current = requestAnimationFrame(frame);
      chans.current.forEach((c, i) => {
        const el = meterEls.current[i];
        if (!c || !el) return;
        peaks[i] = Math.max(rms(c.meter), peaks[i] * 0.9);
        el.style.setProperty("--lvl", String(Math.round(peaks[i] * SEGMENTS)));
      });
      const m = getAnalyser();
      if (m && masterEl.current) {
        mPeak = Math.max(rms(m), mPeak * 0.9);
        masterEl.current.style.setProperty("--lvl", String(Math.round(mPeak * SEGMENTS)));
      }
    };
    raf.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  // the radio and the desk take turns
  useEffect(() => {
    addEventListener(RADIO_ON, stop);
    return () => removeEventListener(RADIO_ON, stop);
  }, [stop]);

  // stop when the tab is hidden or the component leaves
  useEffect(() => {
    const vis = () => document.hidden && stop();
    document.addEventListener("visibilitychange", vis);
    return () => {
      document.removeEventListener("visibilitychange", vis);
      if (timer.current) clearInterval(timer.current);
    };
  }, [stop]);

  // space bar toggles the transport
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const tgt = e.target as HTMLElement;
      if (e.code !== "Space" || /INPUT|TEXTAREA|SELECT|BUTTON|A/.test(tgt.tagName)) return;
      e.preventDefault();
      toggle();
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [toggle]);

  const svc = SERVICES[sel];
  const flip = (arr: boolean[], i: number) => arr.map((v, k) => (k === i ? !v : v));

  return (
    <div className={s.console}>
      <div className={s.transport}>
        <button type="button" className={`${s.play} ${playing ? s.playOn : ""}`} onClick={toggle} aria-pressed={playing}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 5v14l12-7z" />}
          </svg>
          {playing ? "Stop the groove" : "Play the groove"}
        </button>
        <div className={s.readout} aria-hidden="true">
          <span>{BPM} BPM</span>
          <span ref={stepEl}>1.1</span>
          <span>A minor</span>
        </div>
        <p className={s.transportHint}>Space bar plays and stops. Faders mix the parts.</p>
      </div>

      <div className={s.deck}>
        <div className={s.strips} role="group" aria-label="Mixer channels, one per studio service">
          {SERVICES.map((c, i) => (
            <div key={c.id} className={`${s.strip} ${sel === i ? s.stripSel : ""}`}>
              <span className={s.chNum} aria-hidden="true">
                {i + 1}
              </span>
              <div className={s.msRow}>
                <button
                  type="button"
                  className={`${s.ms} ${mute[i] ? s.muteOn : ""}`}
                  aria-pressed={mute[i]}
                  aria-label={`Mute ${c.name}`}
                  onClick={() => setMute((m) => flip(m, i))}
                >
                  M
                </button>
                <button
                  type="button"
                  className={`${s.ms} ${solo[i] ? s.soloOn : ""}`}
                  aria-pressed={solo[i]}
                  aria-label={`Solo ${c.name}`}
                  onClick={() => {
                    setSolo((m) => flip(m, i));
                    setSel(i);
                    if (!timer.current) start();
                  }}
                >
                  S
                </button>
              </div>
              <div className={s.faderWell}>
                <span className={s.meter} ref={(el) => void (meterEls.current[i] = el)} aria-hidden="true">
                  {Array.from({ length: SEGMENTS }).map((_, k) => (
                    <i key={k} style={{ ["--k" as string]: k }} />
                  ))}
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={levels[i]}
                  className={s.fader}
                  aria-label={`${c.name} level, plays ${c.part.toLowerCase()}`}
                  onChange={(e) => {
                    const v = +e.target.value;
                    setLevels((l) => l.map((x, k) => (k === i ? v : x)));
                    setSel(i);
                  }}
                />
              </div>
              <button type="button" className={s.scribble} onClick={() => setSel(i)} aria-pressed={sel === i}>
                {c.name}
              </button>
            </div>
          ))}
          <div className={`${s.strip} ${s.masterStrip}`} aria-hidden="true">
            <span className={s.chNum}>Mix</span>
            <div className={s.faderWell}>
              <span className={`${s.meter} ${s.meterWide}`} ref={masterEl}>
                {Array.from({ length: SEGMENTS }).map((_, k) => (
                  <i key={k} style={{ ["--k" as string]: k }} />
                ))}
              </span>
            </div>
            <span className={s.scribbleStatic}>Master</span>
          </div>
        </div>

        <div className={s.screen} aria-live="polite">
          <p className={s.screenTop}>
            Channel {sel + 1}, playing {svc.part.toLowerCase()}
          </p>
          <h3 className={s.screenTitle}>{svc.name}</h3>
          <p className={s.screenAbout}>{svc.about}</p>
          <ul className={s.screenList}>
            {svc.includes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <button type="button" className={s.screenBtn} onClick={() => presetEnquiry({ topic: svc.name })}>
            Book {svc.name.toLowerCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
