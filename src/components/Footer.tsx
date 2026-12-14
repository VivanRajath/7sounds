import Image from "next/image";
import Link from "next/link";
import { SITE, telLink, WORLD_LABEL } from "@/lib/config";
import s from "./shared.module.css";

export default function Footer({ line, cta }: { line: string; cta: { href: string; label: string } }) {
  return (
    <section className={s.footSec}>
      <div className="wrap">
        <div className={s.ctaBand}>
          <h2>{line}</h2>
          <a href={cta.href} className="btn btn-dark">
            {cta.label}
          </a>
          <svg className={s.wave} viewBox="0 0 400 100" fill="none" stroke="#1a1204" strokeWidth="3" aria-hidden="true">
            <path d="M0 50 Q 25 0 50 50 T 100 50 T 150 50 T 200 50 T 250 50 T 300 50 T 350 50 T 400 50" />
            <path d="M0 60 Q 25 20 50 60 T 100 60 T 150 60 T 200 60 T 250 60 T 300 60 T 350 60 T 400 60" />
          </svg>
        </div>
      </div>
      <footer className={s.footer}>
        <div className="wrap">
          <div className={s.footGrid}>
            <div>
              <Image src="/logo.webp" alt="7 Sounds Projects" width={90} height={120} className={s.footLogo} />
              <p className={s.footNote}>A recording studio, a music academy and a music shop under one name.</p>
            </div>
            <div>
              <h5>Explore</h5>
              <ul>
                <li><Link href="/studio">Studio</Link></li>
                <li><Link href="/academy">Academy</Link></li>
                <li><Link href="/shop">Shop</Link></li>
              </ul>
            </div>
            <div>
              <h5>Branches</h5>
              <ul>
                {SITE.branches.map((b) => (
                  <li key={b.name}>
                    {b.name}, {b.area}
                    <small>{b.has.length > 1 ? b.has.map((w) => WORLD_LABEL[w]).join(", ") : `${WORLD_LABEL[b.has[0]]} only`}</small>
                    <small>{b.address}</small>
                    <a className={s.footLink} href={telLink(b.phone)}>
                      {b.phone}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h5>Follow</h5>
              <ul>
                <li>
                  <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
                    Instagram
                  </a>
                </li>
                <li>
                  <a href={SITE.youtube} target="_blank" rel="noopener noreferrer">
                    YouTube
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className={s.copy}>
            <span>
              {"©"} {new Date().getFullYear()} {SITE.name}. All rights reserved.
            </span>
            <span>Record, jam, learn, play</span>
          </div>
        </div>
      </footer>
    </section>
  );
}
