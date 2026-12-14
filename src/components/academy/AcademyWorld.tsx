"use client";

import WorldNav from "@/components/WorldNav";
import Footer from "@/components/Footer";
import EnquiryForm, { presetEnquiry } from "@/components/EnquiryForm";
import PageHero from "@/components/PageHero";
import Branches from "@/components/Branches";
import { branchesFor } from "@/lib/config";
import Photo from "@/components/Photo";
import StaffPiano from "./StaffPiano";
import InstrumentRooms from "./InstrumentRooms";
import { INSTRUMENTS, TEACHERS } from "@/lib/academy-data";
import m from "@/components/media.module.css";
import s from "./academy.module.css";

function Teachers() {
  return (
    <section id="teachers" className="sec sec-alt">
      <div className="wrap">
        <div className={m.head}>
          <h2 className="title">
            Meet your <span className="gold">teachers.</span>
          </h2>
          <p className="lead">Five teachers across piano, drums, guitar and vocals. Pick the one you want to learn with.</p>
        </div>
        <ul className={m.tiles}>
          {TEACHERS.map((t) => (
            <li key={t.name} className={m.tile}>
              <Photo src={`/images/teachers/${t.img}.jpg`} alt={t.alt} pos={t.pos} ratio="4 / 5" sizes="(max-width: 560px) 92vw, (max-width: 980px) 46vw, 390px" />
              <h3 className={s.teacherName}>{t.name}</h3>
              <p className={s.teacherRole}>{t.role}</p>
              <p>{t.bio}</p>
              <p className={s.focus}>
                <b>Focus</b> {t.focus}
              </p>
              <button
                type="button"
                className={m.link}
                onClick={() => presetEnquiry({ topic: INSTRUMENTS.find((x) => x.id === t.teaches[0])!.name, detail: t.name })}
              >
                Book a trial with {t.name}
              </button>
            </li>
          ))}
          <li className={s.unsure}>
            <h3>Not sure who to pick?</h3>
            <p>Tell us the instrument, the student&apos;s age and what they want to play. We will match them with a teacher for the trial class.</p>
            <a href="#book" className="btn btn-ghost">
              Ask us
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}

export default function AcademyWorld() {
  return (
    <div className={s.world}>
      <WorldNav
        world="academy"
        links={[
          { href: "#instruments", label: "Instruments" },
          { href: "#teachers", label: "Teachers" },
          { href: "#piano", label: "Try the piano" },
        ]}
        cta={{ href: "#book", label: "Book a trial class" }}
      />
      <main id="main">
        <PageHero
          img="/images/academy/hero.jpg"
          title={
            <>
              Learn music from <span className="gold">people who play.</span>
            </>
          }
          lead="Piano, drums, guitar and vocals, one-on-one or in small batches, for all ages. Classes run at Suvarna Nagara and Sidedahalli in Bengaluru."
        >
          <a href="#book" className="btn btn-gold">
            Book a trial class
          </a>
          <a href="#teachers" className="btn btn-ghost">
            Meet the teachers
          </a>
        </PageHero>

        <InstrumentRooms />
        <Teachers />

        <section id="piano" className="sec">
          <div className="wrap">
            <div className={m.head}>
              <h2 className="title">
                Play your <span className="gold">first notes.</span>
              </h2>
              <p className="lead">Use the keys below. Every note you play is written onto the staff, so you can see what you are hearing.</p>
            </div>
            <StaffPiano />
          </div>
        </section>

        <section id="book" className={`sec sec-alt ${s.bookSection}`}>
          <div className={`wrap ${s.bookGrid}`}>
            <div>
              <h2 className="title">
                Book a <span className="gold">trial class.</span>
              </h2>
              <p className="lead">
                Choose an instrument and, if you like, a teacher. We will call to fix a time that suits you. Trial classes are for all ages, at either branch.
              </p>
              <Branches world="academy" />
            </div>
            <div className={`shell ${s.formPanel}`}>
              <EnquiryForm
                world="academy"
                topicLabel="Instrument"
                topics={INSTRUMENTS.map((x) => x.name)}
                detailLabel="Teacher"
                details={TEACHERS.map((t) => t.name)}
                branches={branchesFor("academy").map((b) => b.name)}
                showDate
                messageLabel="Age of the student and any experience"
                submitLabel="Request a trial class"
                doneTitle="Trial class requested"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer line="Your first lesson starts with one note." cta={{ href: "#book", label: "Book a trial class" }} />
    </div>
  );
}
