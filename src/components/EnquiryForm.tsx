"use client";

import { useEffect, useId, useMemo, useState, type FormEvent } from "react";
import { enquirySchema } from "@/lib/enquiry";
import { SITE, telLink, whatsappLink } from "@/lib/config";
import s from "./shared.module.css";

export type PresetDetail = { topic?: string; detail?: string };

/** Let other parts of a page prefill the form (for example a teacher's "Book a trial" button). */
export function presetEnquiry(p: PresetDetail, anchor = "#book") {
  window.dispatchEvent(new CustomEvent<PresetDetail>("7s:preset", { detail: p }));
  document.querySelector(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type Props = {
  world: "studio" | "academy" | "shop";
  topicLabel: string;
  topics: string[];
  detailLabel?: string;
  details?: string[];
  branches?: string[];
  showDate?: boolean;
  messageLabel?: string;
  submitLabel: string;
  doneTitle: string;
  items?: { id: string; name: string; qty: number }[];
  onDone?: () => void;
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

export default function EnquiryForm(p: Props) {
  const id = useId();
  const [topic, setTopic] = useState("");
  const [detail, setDetail] = useState("");
  const [branch, setBranch] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [ref, setRef] = useState("");
  const [sentText, setSentText] = useState("");

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<PresetDetail>).detail;
      if (d.topic && p.topics.includes(d.topic)) setTopic(d.topic);
      if (d.detail && p.details?.includes(d.detail)) setDetail(d.detail);
      setRef("");
    };
    addEventListener("7s:preset", on);
    return () => removeEventListener("7s:preset", on);
  }, [p.topics, p.details]);

  const payload = useMemo(
    () => ({
      world: p.world,
      topic: p.items ? topic || "Shop enquiry" : topic,
      detail,
      branch,
      name,
      phone,
      email,
      date,
      message,
      items: (p.items ?? []).map((i) => ({ id: i.id, qty: i.qty })),
      website,
    }),
    [p.world, p.items, topic, detail, branch, name, phone, email, date, message, website],
  );

  const waText = useMemo(() => {
    const lines = [
      `Hi 7 Sounds, this is ${name || "a visitor"}.`,
      `${p.topicLabel}: ${payload.topic || "not chosen"}`,
      detail ? `${p.detailLabel}: ${detail}` : "",
      branch ? `Branch: ${branch}` : "",
      date ? `Preferred date: ${date}` : "",
      ...(p.items ?? []).map((i) => `${i.qty} x ${i.name}`),
      message ? `Note: ${message}` : "",
    ];
    return lines.filter(Boolean).join("\n");
  }, [name, p.topicLabel, p.detailLabel, p.items, payload.topic, detail, branch, date, message]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const check = enquirySchema.safeParse(payload);
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? "Check the form and try again.");
      return;
    }
    if (p.items && p.items.length === 0 && !message.trim()) {
      setError("Add an instrument to your list or write your question.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "same-origin",
      });
      const out = (await res.json()) as { ok: boolean; ref?: string; error?: string };
      if (!out.ok) throw new Error(out.error || "The enquiry was not sent.");
      setSentText(waText + (out.ref ? `\nReference: ${out.ref}` : ""));
      setRef(out.ref ?? "");
      p.onDone?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The enquiry was not sent. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (ref) {
    return (
      <div className={s.done} role="status">
        <p className={s.doneTitle}>{p.doneTitle}</p>
        <p>
          Your reference is <strong>{ref}</strong>. We will call or message {phone} to confirm.
        </p>
        <div className={s.doneActs}>
          <a className="btn btn-gold" href={whatsappLink(sentText)} target="_blank" rel="noopener noreferrer">
            Confirm on WhatsApp
          </a>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setRef("");
              setMessage("");
            }}
          >
            Send another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form className={s.form} onSubmit={submit} noValidate>
      <div className={s.grid}>
        {!p.items && (
          <label className={s.field}>
            <span>{p.topicLabel}</span>
            <select value={topic} onChange={(e) => setTopic(e.target.value)} required>
              <option value="">Choose one</option>
              {p.topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
        {p.details && (
          <label className={s.field}>
            <span>{p.detailLabel}</span>
            <select value={detail} onChange={(e) => setDetail(e.target.value)}>
              <option value="">No preference</option>
              {p.details.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
        {p.branches && (
          <label className={`${s.field} ${s.full}`}>
            <span>Branch</span>
            <select value={branch} onChange={(e) => setBranch(e.target.value)}>
              <option value="">Either branch</option>
              {p.branches.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
        <label className={s.field}>
          <span>Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={80} required />
        </label>
        <label className={s.field}>
          <span>Phone or WhatsApp</span>
          <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="tel" maxLength={20} required />
        </label>
        <label className={s.field}>
          <span>Email, if you prefer it</span>
          <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" autoComplete="email" maxLength={120} />
        </label>
        {p.showDate && (
          <label className={s.field}>
            <span>Preferred date</span>
            <input value={date} onChange={(e) => setDate(e.target.value)} type="date" min={today()} />
          </label>
        )}
        <label className={`${s.field} ${s.full}`}>
          <span>{p.messageLabel ?? "Anything we should know"}</span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={1000} />
        </label>
        <label className={s.hp} aria-hidden="true">
          Leave this empty
          <input id={`${id}-w`} tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>
      </div>
      <p className={s.err} role="alert">
        {error}
      </p>
      <div className={s.formFoot}>
        <button type="submit" className="btn btn-gold" disabled={busy}>
          {busy ? "Sending" : p.submitLabel}
        </button>
        <span className={s.fine}>
          We only use your details to reply. Or call <a href={telLink(SITE.phone)}>{SITE.phone}</a>.
        </span>
      </div>
    </form>
  );
}
