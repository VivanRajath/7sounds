"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import WorldNav from "@/components/WorldNav";
import Footer from "@/components/Footer";
import EnquiryForm from "@/components/EnquiryForm";
import Image from "next/image";
import PageHero from "@/components/PageHero";
import Photo from "@/components/Photo";
import m from "@/components/media.module.css";
import { CATEGORIES, PRODUCTS, WORKSHOP, inr } from "@/lib/shop-data";
import Branches from "@/components/Branches";
import s from "./shop.module.css";

type List = Record<string, number>;
const KEY = "7s-shop-list";

function loadList(): List {
  try {
    const raw = JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as unknown;
    if (!raw || typeof raw !== "object") return {};
    const out: List = {};
    for (const [id, q] of Object.entries(raw as Record<string, unknown>)) {
      if (PRODUCTS.some((p) => p.id === id) && Number.isInteger(q) && (q as number) >= 1 && (q as number) <= 20) out[id] = q as number;
    }
    return out;
  } catch {
    return {};
  }
}

/* sessionStorage-backed list, read through useSyncExternalStore so SSR and hydration agree */
const EMPTY: List = {};
const listeners = new Set<() => void>();
let cache: List | null = null;
const readList = () => (cache ??= loadList());
const writeList = (l: List) => {
  cache = l;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(l));
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((f) => f());
};
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};

export default function ShopWorld() {
  const [cat, setCat] = useState<string>("all");
  const list = useSyncExternalStore(subscribe, readList, () => EMPTY);
  const setList = (fn: List | ((l: List) => List)) => writeList(typeof fn === "function" ? fn(readList()) : fn);
  const [open, setOpen] = useState(false);
  const [bump, setBump] = useState(0);
  const drawer = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement>(null);


  const count = Object.values(list).reduce((a, b) => a + b, 0);
  const items = useMemo(
    () =>
      Object.entries(list)
        .map(([id, qty]) => ({ p: PRODUCTS.find((x) => x.id === id)!, qty }))
        .filter((x) => x.p),
    [list],
  );
  const total = items.reduce((a, { p, qty }) => a + p.price * qty, 0);

  const add = (id: string) => {
    setList((l) => ({ ...l, [id]: Math.min(20, (l[id] ?? 0) + 1) }));
    setBump((b) => b + 1);
  };
  const setQty = (id: string, q: number) =>
    setList((l) => {
      const n = { ...l };
      if (q <= 0) delete n[id];
      else n[id] = Math.min(20, q);
      return n;
    });

  const close = useCallback(() => {
    setOpen(false);
    opener.current?.focus();
  }, []);

  // drawer: Escape closes, focus moves in, Tab stays inside
  useEffect(() => {
    if (!open) return;
    const el = drawer.current;
    el?.querySelector<HTMLElement>("button, input, select, textarea")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>("button, input, select, textarea, a[href]")].filter((x) => !x.hasAttribute("disabled"));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1].focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0].focus();
      }
    };
    addEventListener("keydown", key);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", key);
      document.body.style.overflow = "";
    };
  }, [open, close]);

  const shown = PRODUCTS.filter((p) => cat === "all" || p.cat === cat);

  return (
    <div className={s.world}>
      <WorldNav
        world="shop"
        links={[
          { href: "#instruments", label: "Instruments" },
          { href: "#workshop", label: "Repairs and rentals" },
          { href: "#visit", label: "Visit" },
        ]}
        cta={{ href: "#instruments", label: "Browse instruments" }}
      />
      <main id="main">
        <PageHero
          img="/images/shop/hero.jpg"
          pos="60% 50%"
          title={
            <>
              Find the one <span className="gold">you will keep.</span>
            </>
          }
          lead="Guitars, keys, drums and studio gear, with players behind the counter. Try anything before you buy it, at our Suvarna Nagara branch in Bengaluru."
        >
          <a href="#instruments" className="btn btn-gold">
            Browse instruments
          </a>
          <a href="#visit" className="btn btn-ghost">
            Visit the store
          </a>
        </PageHero>

        <section id="instruments" className="sec">
          <div className="wrap">
            <div className={m.head}>
              <h2 className="title">
                Instruments <span className="gold">and gear</span>
              </h2>
              <p className="lead">Prices are starting prices. Add what you like to your list and we will reply with stock and the best price.</p>
            </div>
            <div className={m.tabs} role="group" aria-label="Filter by category">
              {[{ id: "all", label: "Everything" }, ...CATEGORIES].map((c) => (
                <button key={c.id} type="button" aria-pressed={cat === c.id} className="chip" onClick={() => setCat(c.id)}>
                  {c.label}
                </button>
              ))}
            </div>
            <ul className={`${m.tiles} ${m.pair}`} style={{ ["--cols" as string]: 4 }}>
              {shown.map((p) => (
                <li key={p.id} className={`${m.tile} ${m.small} ${s.product}`}>
                  <Photo src={`/images/shop/${p.id}.jpg`} alt={p.name} pos={p.pos} ratio="1 / 1" sizes="(max-width: 980px) 46vw, 290px" />
                  <h3>{p.name}</h3>
                  <p>{p.note}</p>
                  <p className={s.price}>{inr(p.price)}</p>
                  <button type="button" className={s.add} onClick={() => add(p.id)} aria-label={`Add ${p.name} to your enquiry list`}>
                    {list[p.id] ? `On your list (${list[p.id]})` : "Add to list"}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="workshop" className="sec sec-alt">
          <div className={`wrap ${s.split}`}>
            <Photo src="/images/shop/workshop.jpg" alt="Instrument repair workshop with guitars and tools" ratio="4 / 3" sizes="(max-width: 900px) 92vw, 580px" />
            <div>
              <h2 className="title">
                Repairs, setups <span className="gold">and rentals</span>
              </h2>
              <dl className={s.counter}>
                {WORKSHOP.map((w) => (
                  <div key={w.title}>
                    <dt>{w.title}</dt>
                    <dd>{w.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="visit" className="sec">
          <div className={`wrap ${s.split}`}>
            <div>
              <h2 className="title">
                Come in <span className="gold">and play.</span>
              </h2>
              <p className="lead">Any instrument on the wall can come down for you to try. Ask at the counter, plug in and take your time.</p>
              <Branches world="shop" />
              <button type="button" className="btn btn-gold" onClick={() => setOpen(true)}>
                Send an enquiry
              </button>
            </div>
            <Photo src="/images/shop/store.jpg" alt="Wall of electric guitars in a music shop" ratio="4 / 3" pos="50% 40%" sizes="(max-width: 900px) 92vw, 580px" />
          </div>
        </section>
      </main>

      <button
        ref={opener}
        type="button"
        className={s.listBtn}
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        Your list
        <span key={bump} className={s.badge}>
          {count}
        </span>
      </button>

      {open && (
        <div className={s.scrim} onClick={close}>
          <div
            ref={drawer}
            className={s.drawer}
            role="dialog"
            aria-modal="true"
            aria-labelledby="list-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={s.drawerHead}>
              <h2 id="list-title">Your enquiry list</h2>
              <button type="button" className={s.close} onClick={close} aria-label="Close the list">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            {items.length === 0 ? (
              <p className={s.empty}>Nothing here yet. Add instruments from the shop, or just send a question below.</p>
            ) : (
              <ul className={s.lines}>
                {items.map(({ p, qty }) => (
                  <li key={p.id}>
                    <span className={s.lineArt}>
                      <Image src={`/images/shop/${p.id}.jpg`} alt="" width={56} height={56} style={{ objectPosition: p.pos }} />
                    </span>
                    <span className={s.lineName}>
                      {p.name}
                      <small>{inr(p.price)} each</small>
                    </span>
                    <span className={s.qty}>
                      <button type="button" onClick={() => setQty(p.id, qty - 1)} aria-label={`One less ${p.name}`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 12h12" />
                        </svg>
                      </button>
                      <output aria-live="polite">{qty}</output>
                      <button type="button" onClick={() => setQty(p.id, qty + 1)} aria-label={`One more ${p.name}`}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M6 12h12M12 6v12" />
                        </svg>
                      </button>
                    </span>
                  </li>
                ))}
                <li className={s.total}>
                  <span>Estimate</span>
                  <b>{inr(total)}</b>
                </li>
              </ul>
            )}
            <EnquiryForm
              world="shop"
              topicLabel="Enquiry"
              topics={["Shop enquiry"]}
              messageLabel="Questions about stock, models or delivery"
              submitLabel="Send my list"
              doneTitle="List sent"
              items={items.map(({ p, qty }) => ({ id: p.id, name: p.name, qty }))}
              onDone={() => setList({})}
            />
          </div>
        </div>
      )}
      <Footer line="Find your next instrument." cta={{ href: "#instruments", label: "Browse instruments" }} />
    </div>
  );
}
