import type { Metadata } from "next";
import StudioWorld from "@/components/studio/StudioWorld";

export const metadata: Metadata = {
  title: "Studio",
  description: "Recording, jamming room, music production, mixing and mastering, dubbing and podcast recording at 7 Sounds Projects.",
};

export default function StudioPage() {
  return <StudioWorld />;
}
