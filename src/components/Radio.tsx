"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/config";
import { PAUSE_RADIO, RADIO_ON, SONGS, type Song } from "@/lib/songs";
import s from "./radio.module.css";

const PLAYER = "https://www.youtube-nocookie.com";
const ENDED = 0;
const PLAYING = 1;
const BUFFERING = 3;

type PlayerInfo = { playerState?: number; currentTime?: number; duration?: number };

/*
 * The player is YouTube's own embed, controlled with messages, so no YouTube script runs on this site.
 * YouTube's terms need the video to stay visible while it plays, so the radio has no hidden mode:
 * it is either open with the video showing, or off.
 */
export default function Radio() {
  const path = usePathname();
  const [songs, setSongs] = useState<Song[]>(SONGS);
  const [at, setAt] = useState(0);
  const [first, setFirst] = useState<string | null>(null); // video the embed opens with; null means the radio is off
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [note, setNote] = useState("");

  const frame = useRef<HTMLIFrameElement>(null);
  const power = useRef<HTMLButtonElement>(null);
  const offBtn = useRef<HTMLButtonElement>(null);
  const hello = useRef<ReturnType<typeof setInterval> | null>(null);
  const last = useRef(-1);
  const length = useRef(0);
  const fails = useRef(0);
  const on = first !== null;

  useEffect(() => {
    const ac = new AbortController();
    fetch("/api/songs", { signal: ac.signal })
      .then((r) => r.json())
      .then((d: { songs?: Song[] }) => {
        // keep the order people already see, add new uploads at the front only while nothing has been picked
        if (d.songs?.length) setSongs((cur) => (power.current ? d.songs! : cur));
      })
      .catch(() => {});
    return () => ac.abort();
  }, []);

  const send = useCallback((func: string, args: unknown[] = []) => {
    frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), PLAYER);
  }, []);

  const go = useCallback(
    (step: number) => {
      const n = (at + step + songs.length) % songs.length;
      setAt(n);
      setProgress(0);
      setNote("");
      last.current = -1;
      length.current = 0;
      send("loadVideoById", [songs[n].id]);
    },
    [at, songs, send],
  );

  // player state, coming back from the embed
  useEffect(() => {
    if (!on) return;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== PLAYER || e.source !== frame.current?.contentWindow || typeof e.data !== "string") return;
      let msg: { event?: string; info?: PlayerInfo | number };
      try {
        msg = JSON.parse(e.data);
      } catch {
        return;
      }
      if (hello.current) {
        clearInterval(hello.current);
        hello.current = null;
      }
      if (msg.event === "onError") {
        // video removed or not playable here: move on, but stop after a full round
        fails.current += 1;
        if (fails.current < songs.length) go(1);
        else setNote("The songs are not loading. Open the channel to listen.");
        return;
      }
      const info: PlayerInfo = typeof msg.info === "object" && msg.info ? msg.info : msg.event === "onStateChange" ? { playerState: msg.info as number } : {};
      if (info.duration) length.current = info.duration;
      if (info.currentTime !== undefined && length.current) setProgress(Math.min(1, info.currentTime / length.current));
      if (info.playerState !== undefined && info.playerState !== last.current) {
        last.current = info.playerState;
        setPlaying(info.playerState === PLAYING || info.playerState === BUFFERING);
        if (info.playerState === PLAYING) {
          fails.current = 0;
          window.dispatchEvent(new Event(RADIO_ON));
        }
        if (info.playerState === ENDED) go(1);
      }
    };
    addEventListener("message", onMessage);
    return () => removeEventListener("message", onMessage);
  }, [on, go, songs.length]);

  useEffect(() => {
    const pause = () => send("pauseVideo");
    addEventListener(PAUSE_RADIO, pause);
    return () => removeEventListener(PAUSE_RADIO, pause);
  }, [send]);

  useEffect(() => () => void (hello.current && clearInterval(hello.current)), []);

  const turnOn = () => {
    last.current = -1;
    fails.current = 0;
    setNote("");
    setProgress(0);
    setFirst(songs[at].id);
    requestAnimationFrame(() => offBtn.current?.focus({ preventScroll: true }));
  };
  const turnOff = () => {
    if (hello.current) clearInterval(hello.current);
    hello.current = null;
    setFirst(null);
    setPlaying(false);
    requestAnimationFrame(() => power.current?.focus({ preventScroll: true }));
  };

  // tell the embed we are listening, until it answers
  const onLoad = () => {
    if (hello.current) clearInterval(hello.current);
    let tries = 0;
    const ping = () => {
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), PLAYER);
      send("addEventListener", ["onStateChange"]);
      send("addEventListener", ["onError"]);
      if (++tries > 20 && hello.current) clearInterval(hello.current);
    };
    hello.current = setInterval(ping, 250);
    ping();
  };

  const song = songs[at];
  const place = path === "/shop" ? s.raised : "";

  if (!on) {
    return (
      <button ref={power} type="button" className={`${s.power} ${place}`} onClick={turnOn} aria-label="Turn on the 7 Sounds radio">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9.5h16a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-8.500a1 1 0 0 1 1-1zM6 9.500L17 4M13.5 13H18M13.5 16.500H18" />
          <circle cx="8.2" cy="14.8" r="2.6" />
        </svg>
        <span>Radio</span>
      </button>
    );
  }

  return (
    <section className={`${s.radio} ${place}`} aria-label="7 Sounds radio">
      <div className={s.top}>
        <span className={`${s.lamp} ${playing ? s.lampOn : ""}`} aria-hidden="true" />
        <span className={s.name}>7 Sounds Radio</span>
        <button ref={offBtn} type="button" className={s.off} onClick={turnOff} aria-label="Turn the radio off">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 4v8M7 7a7 7 0 1 0 10 0" />
          </svg>
          Off
        </button>
      </div>
      <iframe
        ref={frame}
        className={s.video}
        title="7 Sounds Projects song player"
        src={`${PLAYER}/embed/${first}?autoplay=1&playsinline=1&controls=0&rel=0&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        onLoad={onLoad}
      />
      <div className={s.bar} aria-hidden="true">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
      <div className={s.info} aria-live="polite">
        <b>{song.title}</b>
        <span>{note || song.by}</span>
      </div>
      <div className={s.controls}>
        <button type="button" onClick={() => go(-1)} aria-label="Previous song">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 5h2.500v14H6zM19 5v14L9.5 12z" />
          </svg>
        </button>
        <button type="button" className={s.play} onClick={() => send(playing ? "pauseVideo" : "playVideo")} aria-label={playing ? "Pause" : "Play"}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? "M6.5 5h4v14h-4zM13.5 5h4v14h-4z" : "M8 5v14l11-7z"} />
          </svg>
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next song">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15.5 5H18v14h-2.500zM5 5l9.5 7L5 19z" />
          </svg>
        </button>
        <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">
          YouTube
        </a>
      </div>
    </section>
  );
}
