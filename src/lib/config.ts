/*
 * EDIT: business details used across the site.
 * WhatsApp number in international format, digits only (for example 919876543210).
 * Set NEXT_PUBLIC_WHATSAPP in .env.local.
 */
export type World = "studio" | "academy" | "shop";

export type Branch = {
  name: string;
  area: string;
  address: string;
  phone: string;
  hours: [days: string, time: string][];
  map: string;
  has: World[];
};

const mapLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/* Address, phone and hours come from each branch's Google listing. */
const BRANCHES: Branch[] = [
  {
    name: "Suvarna Nagara",
    area: "HMT Layout",
    address: "Site no 19, Suvarna Hights, near Bus Stop, Suvarna Nagara, Doddabidarakallu, Bengaluru, Karnataka 560073",
    phone: "+91 96861 31625",
    hours: [
      ["Monday to Saturday", "4 PM to 8 PM"],
      ["Sunday", "9 AM to 1 PM"],
    ],
    map: mapLink("7 Sounds Music Academy Suvarna Nagara HMT Layout Bengaluru 560073"),
    has: ["studio", "academy", "shop"],
  },
  {
    name: "Sidedahalli",
    area: "MEI Layout",
    address: "BHS Complex, near Aralikatte Sidedahalli Circle, Bonemill Cross, Hesarghatta Road, Soundarya Layout, Bengaluru, Karnataka 560073",
    phone: "+91 81474 22081",
    hours: [
      ["Mon, Wed, Thu, Sat", "4 PM to 8 PM"],
      ["Tue, Fri", "5 PM to 8 PM"],
      ["Sunday", "Closed"],
    ],
    map: mapLink("7 Sounds Music Academy Sidedahalli MEI Layout Bengaluru 560073"),
    has: ["academy"],
  },
];

export const SITE = {
  name: "7 Sounds Projects",
  whatsapp: (process.env.NEXT_PUBLIC_WHATSAPP ?? "").replace(/\D/g, ""),
  phone: BRANCHES[0].phone,
  instagram: "https://www.instagram.com/7soundsprojects",
  youtube: "https://www.youtube.com/@7SoundsProjects",
  youtubeChannelId: "UCKeGsdSaBlT4t7O3fneNXlQ",
  branches: BRANCHES,
};

export const WORLD_LABEL: Record<World, string> = { studio: "Studio", academy: "Academy", shop: "Shop" };
export const branchesFor = (w: World) => BRANCHES.filter((b) => b.has.includes(w));
export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

export function whatsappLink(text: string) {
  const base = SITE.whatsapp ? `https://wa.me/${SITE.whatsapp}` : "https://wa.me/";
  return `${base}?text=${encodeURIComponent(text)}`;
}
