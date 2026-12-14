"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import WorldNav from "@/components/WorldNav";
import Footer from "@/components/Footer";
import EnquiryForm, { presetEnquiry } from "@/components/EnquiryForm";
import Console from "./Console";
import PageHero from "@/components/PageHero";
import Photo from "@/components/Photo";
import { GEAR, SERVICES } from "@/lib/studio-data";
import Branches from "@/components/Branches";
import m from "@/components/media.module.css";
import s from "./studio.module.css";

function Gear() {
  const [tab, setTab] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (tab + d + GEAR.length) % GEAR.length;
    setTab(n);
    tabs.current[n]?.focus();
  };

  const group = GEAR[tab];
  return (
    <section id="gear" className="sec sec-alt">
      <div className="wrap">
        <div className={m.head}>
          <h2 className="title">
            The gear <span className="gold">in the room.</span>
          </h2>
          <p className="lead">Microphones, amps, speakers and electronic gear, set up and ready for every session.</p>
        </div>
        <div className={m.tabs} role="tablist" aria-label="Gear categories" onKeyDown={onKey}>
          {GEAR.map((g, i) => (
            <button
              key={g.id}
              ref={(el) => void (tabs.current[i] = el)}
              role="tab"
              type="button"
              id={`tab-${g.id}`}
              aria-selected={tab === i}
              aria-controls="gear-panel"
              tabIndex={tab === i ? 0 : -1}
              className="chip"
              onClick={() => setTab(i)}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div id="gear-panel" role="tabpanel" aria-labelledby={`tab-${group.id}`}>
          <ul className={`${m.tiles} ${m.pair}`} style={{ ["--cols" as string]: 4 }} key={group.id}>
            {group.items.map((g) => (
              <li key={g.img} className={`${m.tile} ${m.small}`}>
                <Photo src={`/images/studio/${g.img}.jpg`} alt={g.alt} pos={g.pos} ratio="4 / 5" sizes="(max-width: 980px) 46vw, 290px" />
                <h3>{g.name}</h3>
                <p>{g.use}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export default function StudioWorld() {
  return (
    <div className={s.world}>
      <WorldNav
        world="studio"
        links={[
          { href: "#services", label: "Services" },
          { href: "#gear", label: "Gear" },
          { href: "#desk", label: "Mixing desk" },
        ]}
        cta={{ href: "#book", label: "Book a room" }}
      />
      <main id="main">
        <PageHero
          img="/images/studio/hero.jpg"
          title={
            <>
              Where your song <span className="gold">gets made.</span>
            </>
          }
          lead="Recording, jamming, music production, mixing, dubbing and voice work, with an engineer beside you, at our Suvarna Nagara branch in Bengaluru."
        >
          <a href="#book" className="btn btn-gold">
            Book a room
          </a>
          <a href="#services" className="btn btn-ghost">
            See the services
          </a>
        </PageHero>

        <section id="services" className="sec">
          <div className="wrap">
            <div className={m.head}>
              <h2 className="title">
                Studio <span className="gold">services</span>
              </h2>
              <p className="lead">Book one for an hour, or bring a project in and take it all the way to a finished master.</p>
            </div>
            <ul className={m.tiles}>
              {SERVICES.map((x) => (
                <li key={x.id} className={m.tile}>
                  <Photo src={`/images/studio/${x.id}.jpg`} alt={x.alt} ratio="3 / 2" sizes="(max-width: 560px) 92vw, (max-width: 980px) 46vw, 390px" />
                  <h3>{x.name}</h3>
                  <p>{x.about}</p>
                  <button type="button" className={m.link} onClick={() => presetEnquiry({ topic: x.name })}>
                    Book {x.name.toLowerCase()}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Gear />

        <section id="desk" className="sec">
          <div className="wrap">
            <div className={m.head}>
              <h2 className="title">
                Try the <span className="gold">mixing desk.</span>
              </h2>
              <p className="lead">Press play, then move a fader, mute a part or solo it. This is what mixing a track feels like.</p>
            </div>
            <Console />
          </div>
        </section>

        <section id="book" className={`sec sec-alt ${s.bookSection}`}>
          <div className={`wrap ${s.bookGrid}`}>
            <div>
              <h2 className="title">
                Book your <span className="gold">session.</span>
              </h2>
              <p className="lead">
                Tell us what you want to do and when. We confirm every booking by call or WhatsApp, usually within a few hours.
              </p>
              <Branches world="studio" />
            </div>
            <div className={`shell ${s.formPanel}`}>
              <EnquiryForm
                world="studio"
                topicLabel="Service"
                topics={SERVICES.map((x) => x.name)}
                showDate
                messageLabel="What are you working on"
                submitLabel="Request this booking"
                doneTitle="Booking requested"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer line="Your next track starts with one session." cta={{ href: "#book", label: "Book a room" }} />
    </div>
  );
}
