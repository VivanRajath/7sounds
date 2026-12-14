"use client";

/*
 * Small Web Audio engine shared by every world.
 * Everything is synthesised in the browser: no audio files, no network requests.
 */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
let noiseBuf: AudioBuffer | null = null;

type ACtor = typeof AudioContext;

export function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) {
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  }
  const AC: ACtor | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: ACtor }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  master = ctx.createGain();
  master.gain.value = 0.8;
  analyser = ctx.createAnalyser();
  analyser.fftSize = 1024;
  master.connect(comp);
  comp.connect(analyser);
  analyser.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

export const getAnalyser = () => analyser;
export const now = () => (ctx ? ctx.currentTime : 0);
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

function env(g: GainNode, t: number, a: number, peak: number, dec: number) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec);
}

function out(dest?: AudioNode) {
  return dest ?? (master as AudioNode);
}

export function noise(t: number, dur: number, type: BiquadFilterType, freq: number, peak: number, dest?: AudioNode) {
  if (!ctx || !noiseBuf) return;
  const s = ctx.createBufferSource();
  s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ctx.createGain();
  env(g, t, 0.001, peak, dur);
  s.connect(f);
  f.connect(g);
  g.connect(out(dest));
  s.start(t);
  s.stop(t + dur + 0.05);
}

export function tone(
  t: number,
  freq: number,
  dur: number,
  type: OscillatorType = "sine",
  peak = 0.5,
  endFreq?: number,
  dest?: AudioNode,
  attack = 0.003,
) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, t + dur);
  env(g, t, attack, peak, dur);
  o.connect(g);
  g.connect(out(dest));
  o.start(t);
  o.stop(t + dur + attack + 0.05);
}

/** Soft electric-piano style note. */
export function keyNote(freq: number, t = now(), dur = 1.2, peak = 0.22, dest?: AudioNode) {
  tone(t, freq, dur, "triangle", peak, undefined, dest);
  tone(t, freq * 2, dur * 0.6, "sine", peak * 0.3, undefined, dest);
}

/** Plucked string using Karplus-Strong synthesis. */
const pluckCache = new Map<string, AudioBuffer>();
export function pluck(freq: number, t = now(), peak = 0.5, bright = 0.5, dest?: AudioNode) {
  if (!ctx) return;
  const key = `${Math.round(freq * 10)}:${bright}`;
  let buf = pluckCache.get(key);
  if (!buf) {
    const sr = ctx.sampleRate;
    const len = Math.floor(sr * 2.2);
    buf = ctx.createBuffer(1, len, sr);
    const d = buf.getChannelData(0);
    const period = Math.max(2, Math.round(sr / freq));
    const ring = new Float32Array(period);
    for (let i = 0; i < period; i++) ring[i] = Math.random() * 2 - 1;
    let idx = 0;
    const damp = 0.494 + bright * 0.005;
    for (let i = 0; i < len; i++) {
      const next = (idx + 1) % period;
      const v = (ring[idx] + ring[next]) * damp;
      d[i] = ring[idx];
      ring[idx] = v;
      idx = next;
    }
    pluckCache.set(key, buf);
  }
  const s = ctx.createBufferSource();
  s.buffer = buf;
  const g = ctx.createGain();
  g.gain.value = peak;
  s.connect(g);
  g.connect(out(dest));
  s.start(t);
}

/** Sung vowel: sawtooth through two formant filters with vibrato. */
export function voice(freq: number, t = now(), dur = 1.2, peak = 0.25, dest?: AudioNode) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  o.type = "sawtooth";
  o.frequency.value = freq;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 5.2;
  const lfoG = ctx.createGain();
  lfoG.gain.value = freq * 0.012;
  lfo.connect(lfoG);
  lfoG.connect(o.frequency);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + 0.12);
  g.gain.setValueAtTime(peak, t + dur - 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  [
    [730, 8],
    [1090, 10],
  ].forEach(([f, q]) => {
    const bp = ctx!.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = f;
    bp.Q.value = q;
    o.connect(bp);
    bp.connect(g);
  });
  g.connect(out(dest));
  o.start(t);
  lfo.start(t);
  o.stop(t + dur + 0.05);
  lfo.stop(t + dur + 0.05);
}

export type DrumId = "kick" | "snare" | "hat" | "open" | "clap" | "tom" | "floor" | "crash" | "ride" | "bass" | "zap";

export const DRUMS: Record<DrumId, (t: number, dest?: AudioNode) => void> = {
  kick: (t, d) => tone(t, 150, 0.45, "sine", 1, 40, d),
  snare: (t, d) => {
    noise(t, 0.2, "highpass", 1200, 0.6, d);
    tone(t, 190, 0.12, "triangle", 0.35, 120, d);
  },
  hat: (t, d) => noise(t, 0.05, "highpass", 7000, 0.3, d),
  open: (t, d) => noise(t, 0.3, "highpass", 6500, 0.25, d),
  clap: (t, d) => [0, 0.012, 0.024].forEach((o) => noise(t + o, 0.12, "bandpass", 1500, 0.5, d)),
  tom: (t, d) => tone(t, 220, 0.3, "sine", 0.7, 110, d),
  floor: (t, d) => tone(t, 130, 0.45, "sine", 0.8, 70, d),
  crash: (t, d) => noise(t, 1.4, "highpass", 5000, 0.35, d),
  ride: (t, d) => {
    noise(t, 0.6, "bandpass", 8000, 0.18, d);
    tone(t, 2400, 0.4, "triangle", 0.04, undefined, d);
  },
  bass: (t, d) => tone(t, 55, 0.5, "sawtooth", 0.25, 52, d),
  zap: (t, d) => tone(t, 1200, 0.25, "square", 0.12, 80, d),
};

export function hit(id: DrumId, t?: number, dest?: AudioNode) {
  if (!audio()) return;
  DRUMS[id](t ?? now(), dest);
}

/** A per-channel gain bus that feeds the master bus. */
export function makeBus(level = 0.8): GainNode | null {
  if (!audio() || !ctx || !master) return null;
  const g = ctx.createGain();
  g.gain.value = level;
  g.connect(master);
  return g;
}

/** A mixer channel: input gain -> analyser (for the meter) -> master. */
export function makeChannel(level = 0.75): { input: GainNode; meter: AnalyserNode } | null {
  if (!audio() || !ctx || !master) return null;
  const input = ctx.createGain();
  input.gain.value = level;
  const meter = ctx.createAnalyser();
  meter.fftSize = 256;
  input.connect(meter);
  meter.connect(master);
  return { input, meter };
}

export function chord(midis: number[], kind: "keys" | "pluck" = "keys", spread = 0.06) {
  if (!audio()) return;
  const t = now() + 0.02;
  midis.forEach((m, i) =>
    kind === "pluck" ? pluck(mtof(m), t + i * spread, 0.35) : keyNote(mtof(m), t + i * spread, 2, 0.12),
  );
}
