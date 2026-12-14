import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import NoteTrail from "@/components/NoteTrail";
import BrandCursor from "@/components/BrandCursor";
import Radio from "@/components/Radio";
import { brandSans, brandSerif } from "@/lib/fonts/brand";
import "./globals.css";

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  openGraph: { siteName: "7 Sounds Projects", type: "website", locale: "en_IN", images: ["/logo.webp"] },
  title: { default: "7 Sounds Projects", template: "%s | 7 Sounds Projects" },
  description:
    "7 Sounds Projects: a recording studio, a music academy and a music shop. Record, jam, learn piano, drums, guitar and vocals, and buy instruments.",
  icons: { icon: "/logo.webp" },
  referrer: "strict-origin-when-cross-origin",
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080706",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Render per request so every page gets a fresh CSP nonce (see src/proxy.ts).
  await connection();
  return (
    <html lang="en" className={`${brandSerif.variable} ${brandSans.variable}`}>
      <body suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to content
        </a>
        {children}
        <Radio />
        <NoteTrail />
        <BrandCursor />
      </body>
    </html>
  );
}
