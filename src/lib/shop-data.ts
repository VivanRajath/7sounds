/* EDIT: sample catalogue. Prices are placeholders in rupees; replace with your stock and prices. */

/* Each product photo is public/images/shop/<id>.jpg. `pos` keeps the product in view when it is cropped. */
export type Product = { id: string; cat: string; name: string; note: string; price: number; pos?: string };

export const CATEGORIES = [
  { id: "guitars", label: "Guitars" },
  { id: "keys", label: "Keys" },
  { id: "drums", label: "Drums" },
  { id: "studio", label: "Studio gear" },
  { id: "accessories", label: "Accessories" },
] as const;

export const PRODUCTS: Product[] = [
  { id: "acoustic-guitar", cat: "guitars", name: "Acoustic guitar", note: "Dreadnought, spruce top", price: 8500, pos: "75% 50%" },
  { id: "electric-guitar", cat: "guitars", name: "Electric guitar", note: "Two pickups, tremolo", price: 14900, pos: "50% 80%" },
  { id: "bass-guitar", cat: "guitars", name: "Bass guitar", note: "Four strings, active", price: 16500, pos: "50% 70%" },
  { id: "classical-guitar", cat: "guitars", name: "Classical guitar", note: "Nylon strings", price: 6500 },
  { id: "ukulele", cat: "guitars", name: "Ukulele", note: "Concert size", price: 2900 },

  { id: "digital-piano", cat: "keys", name: "Digital piano", note: "88 weighted keys", price: 42000 },
  { id: "portable-keyboard", cat: "keys", name: "Portable keyboard", note: "61 keys, speakers", price: 11500 },
  { id: "midi-controller", cat: "keys", name: "MIDI controller", note: "49 keys, pads", price: 7900 },

  { id: "drum-kit", cat: "drums", name: "Acoustic drum kit", note: "Five pieces with cymbals", price: 38000, pos: "50% 80%" },
  { id: "electronic-kit", cat: "drums", name: "Electronic drum kit", note: "Mesh heads, quiet", price: 49000 },
  { id: "snare-drum", cat: "drums", name: "Snare drum", note: "Wood shell, 14 inch", price: 9500 },
  { id: "drumsticks", cat: "drums", name: "Drumsticks", note: "Hickory, 5A pair", price: 450, pos: "60% 50%" },

  { id: "condenser-mic", cat: "studio", name: "Condenser microphone", note: "For vocals and acoustic", price: 8900, pos: "50% 55%" },
  { id: "audio-interface", cat: "studio", name: "Audio interface", note: "Two inputs, USB", price: 11900 },
  { id: "studio-monitors", cat: "studio", name: "Studio monitors", note: "Pair, 5 inch", price: 24000 },
  { id: "headphones", cat: "studio", name: "Studio headphones", note: "Closed back", price: 6900 },

  { id: "guitar-amp", cat: "accessories", name: "Guitar amp", note: "20 watt practice combo", price: 7500 },
  { id: "strings", cat: "accessories", name: "Guitar strings", note: "Acoustic and electric sets", price: 450 },
  { id: "capo", cat: "accessories", name: "Capo", note: "Quick release", price: 350, pos: "65% 50%" },
  { id: "tuner", cat: "accessories", name: "Clip-on tuner", note: "Guitar, bass, uke", price: 600 },
  { id: "cables", cat: "accessories", name: "Instrument cable", note: "3 metres", price: 550 },
  { id: "stand", cat: "accessories", name: "Guitar stand", note: "Folding", price: 1200 },
];

export const WORKSHOP = [
  { title: "Restringing", text: "Bring your guitar in and we restring it while you wait." },
  { title: "Setups", text: "Action, intonation and neck adjustment so it plays easily." },
  { title: "Repairs", text: "Electronics, jacks, pickups and broken parts fixed." },
  { title: "Rentals", text: "Rent an instrument for a month before you buy one." },
];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
