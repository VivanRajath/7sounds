import { NextResponse, type NextRequest } from "next/server";

/*
 * Per-request Content-Security-Policy with a fresh nonce.
 * Next.js reads the nonce from the request CSP header and applies it to its own scripts.
 * style-src keeps 'unsafe-inline' because React style attributes are used for animation;
 * The only outside content allowed is the YouTube player frame used by the radio.
 * scripts stay strict (nonce + strict-dynamic, no unsafe-inline).
 */
const HOME = "7sounds.in";

export function proxy(request: NextRequest) {
  // one address for everyone: https://7sounds.in (www and plain http are sent there)
  const host = (request.headers.get("host") ?? "").toLowerCase();
  const scheme = request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");
  if (host === `www.${HOME}` || (host === HOME && scheme === "http")) {
    const url = new URL(request.nextUrl.pathname + request.nextUrl.search, `https://${HOME}`);
    return NextResponse.redirect(url, 301);
  }

  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const isDev = process.env.NODE_ENV === "development";

  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "media-src 'self' blob:",
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "frame-src https://www.youtube-nocookie.com",
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", csp);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", csp);
  return response;
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico|logo.webp).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
