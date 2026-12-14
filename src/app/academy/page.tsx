import type { Metadata } from "next";
import AcademyWorld from "@/components/academy/AcademyWorld";

export const metadata: Metadata = {
  title: "Academy",
  description: "Piano, drums, guitar and vocals classes at 7 Sounds Academy with Srisha, Gowtham, Nandan, Vivan and Barrister.",
};

export default function AcademyPage() {
  return <AcademyWorld />;
}
