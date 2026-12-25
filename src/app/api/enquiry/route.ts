import { NextResponse, type NextRequest } from "next/server";
import { randomBytes } from "node:crypto";
import { SITE } from "@/lib/config";
import { enquirySchema } from "@/lib/enquiry";

/*
 * Receives booking / trial / shop enquiries.
 * Hardening: same-origin check (CSRF), JSON-only, body size cap, strict schema,
 * honeypot, per-IP rate limit, generic error messages, no-store responses.
 *
 * Delivery: set ENQUIRY_WEBHOOK_URL and each enquiry is posted there as JSON (Make, Zapier,
 * a Google Sheet script and similar). Without it the live site never claims an enquiry was sent.
 */

const MAX_BODY = 8 * 1024;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const t = Date.now();
  const list = (hits.get(ip) ?? []).filter((x) => t - x < WINDOW_MS);
  list.push(t);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((x) => t - x < WINDOW_MS)) hits.delete(k);
  }
  return list.length > MAX_PER_WINDOW;
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  // CSRF: only accept requests sent from this site
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let originHost = "";
  try {
    originHost = origin ? new URL(origin).host : "";
  } catch {
    originHost = "";
  }
  if (!originHost || !host || originHost !== host) {
    return json({ ok: false, error: "This request was blocked." }, 403);
  }
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return json({ ok: false, error: "Send the form as JSON." }, 415);
  }

  // Cloudflare sets cf-connecting-ip itself, so visitors cannot fake it
  const ip = req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "local";
  if (rateLimited(ip)) {
    return json({ ok: false, error: "Too many enquiries from this connection. Try again in a few minutes." }, 429);
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return json({ ok: false, error: "The form is too large." }, 413);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: "The form could not be read." }, 400);
  }

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return json({ ok: false, error: first?.message ?? "Check the form and try again." }, 422);
  }

  const ref = "7S-" + randomBytes(4).toString("hex").toUpperCase();

  // Honeypot filled: pretend success, store nothing.
  if (parsed.data.website) return json({ ok: true, ref });

  const callUs = `Your enquiry could not be sent. Please call us on ${SITE.phone}.`;
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;
  if (webhook) {
    const { website: _honeypot, ...enquiry } = parsed.data;
    void _honeypot;
    try {
      const res = await fetch(webhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ref, receivedAt: new Date().toISOString(), ...enquiry }),
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`status ${res.status}`);
    } catch (err) {
      // no personal data in logs
      console.error("[enquiry] delivery failed", ref, err instanceof Error ? err.message : "");
      return json({ ok: false, error: callUs }, 502);
    }
  } else if (process.env.NODE_ENV === "production") {
    console.error("[enquiry] ENQUIRY_WEBHOOK_URL is not set, enquiry not delivered", ref);
    return json({ ok: false, error: callUs }, 503);
  } else {
    console.info("[enquiry]", ref, parsed.data.world, parsed.data.topic);
  }

  return json({ ok: true, ref });
}

export function GET() {
  return json({ ok: false, error: "Method not allowed." }, 405);
}
