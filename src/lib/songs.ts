/* Songs on the 7 Sounds radio. New full songs on the YouTube channel are added by /api/songs. */
export type Song = { id: string; title: string; by: string };

export const SONGS: Song[] = [
  { id: "REITr_EUsPA", title: "Nanna Sitaare", by: "Yashas Mangalore, SriShaa" },
  { id: "JTPGZzUxdvU", title: "Namma Kannada", by: "Sri Shaa, Dev, Yashas" },
  { id: "i5LqMYcXkqs", title: "Padhe Padhe", by: "Nitheesh Shivakumar, Vikhyath M. Kaashyapa, SriShaa" },
  { id: "o9ULGbmFdq4", title: "RCB The Game (Kannada)", by: "SriShaa (Sharath)" },
  { id: "7cIZ0UM6ScE", title: "RCB The Game (Telugu)", by: "SriShaa (Sharath)" },
  { id: "5cud6QTlAMg", title: "RCB The Game (Hindi)", by: "SriShaa (Sharath)" },
  { id: "ucJMjSeC9FQ", title: "RCB The Game (2025 version)", by: "SriShaa (Sharath)" },
];

/* The radio and the site's own playable instruments take turns. */
export const PAUSE_RADIO = "7s:pause-radio";
export const RADIO_ON = "7s:radio-on";
export const pauseRadio = () => window.dispatchEvent(new Event(PAUSE_RADIO));
