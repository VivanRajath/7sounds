import { NextResponse } from "next/server";
import { SITE } from "@/lib/config";
import { SONGS, type Song } from "@/lib/songs";

const FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${SITE.youtubeChannelId}`;
/* Uploads that are not full songs. Shorts are skipped by their /shorts/ link. */
const NOT_A_SONG =
  /\b(promo|teaser|trailer|poster|coming soon|making of|behind the scenes|announcement|welcome|recording studio|jam room|music academy|admissions?|classes)\b/i;

const decode = (s: string) =>
  s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

/* "ನಮ್ಮ ಕನ್ನಡ | Namma Kannada | Official ..." becomes "Namma Kannada" */
function tidy(raw: string) {
  const parts = raw
    .replace(/#\S+/g, "")
    .split("|")
    .map((x) => x.replace(/\((?:official|lyrical|audio|video)[^)]*\)/gi, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  return (parts.find((x) => /[a-z]{2}/i.test(x)) ?? parts[0] ?? "7 Sounds Projects").slice(0, 80);
}

function parseFeed(xml: string): Song[] {
  const out: Song[] = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const title = decode(entry.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "");
    if (!id || !title || entry.includes("/shorts/") || NOT_A_SONG.test(title)) continue;
    out.push(SONGS.find((s) => s.id === id) ?? { id, title: tidy(title), by: "7 Sounds Projects" });
  }
  return out;
}

export async function GET() {
  let latest: Song[] = [];
  try {
    const res = await fetch(FEED, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(6000) });
    if (res.ok) latest = parseFeed(await res.text());
  } catch {
    /* YouTube is unreachable: the built-in list still plays */
  }
  const songs = [...latest, ...SONGS.filter((s) => !latest.some((l) => l.id === s.id))];
  return NextResponse.json({ songs });
}
