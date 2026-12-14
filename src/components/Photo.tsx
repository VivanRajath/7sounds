import Image from "next/image";
import s from "./media.module.css";

/* A cropped photo in a fixed-ratio frame. `pos` is the CSS object-position, for keeping the subject in view. */
export default function Photo({
  src,
  alt,
  sizes,
  ratio = "4 / 3",
  pos,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  ratio?: string;
  pos?: string;
  className?: string;
}) {
  return (
    <div className={`${s.frame} ${className}`} style={{ aspectRatio: ratio }}>
      <Image src={src} alt={alt} fill sizes={sizes} style={{ objectPosition: pos }} />
    </div>
  );
}
