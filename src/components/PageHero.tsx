import type { ReactNode } from "react";
import Image from "next/image";
import s from "./media.module.css";

export default function PageHero({
  img,
  pos,
  title,
  lead,
  children,
}: {
  img: string;
  pos?: string;
  title: ReactNode;
  lead: string;
  children: ReactNode;
}) {
  return (
    <section className={s.hero}>
      <Image src={img} alt="" fill preload sizes="100vw" style={{ objectPosition: pos }} />
      <div className={`wrap ${s.heroIn}`}>
        <h1 className={s.h1}>{title}</h1>
        <p className={s.heroLead}>{lead}</p>
        <div className={s.heroActs}>{children}</div>
      </div>
    </section>
  );
}
