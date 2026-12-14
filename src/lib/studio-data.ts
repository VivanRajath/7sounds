/* EDIT: studio services and gear. Replace generic gear names with your actual models. */

export type Service = {
  id: string;
  name: string;
  short: string;
  about: string;
  includes: string[];
  alt: string; // describes public/images/studio/<id>.jpg
  part: string; // what this channel plays on the desk
};

export const SERVICES: Service[] = [
  {
    id: "recording",
    name: "Recording",
    short: "Vocals, instruments, full bands",
    about:
      "Track vocals, a single instrument or a whole band in a treated room, with an engineer at the desk for the full session.",
    includes: ["Engineer for the whole session", "Vocal booth and live room", "Rough mix to take home the same day"],
    alt: "Vocalist wearing headphones at a studio microphone",
    part: "Lead keys",
  },
  {
    id: "jam",
    name: "Jamming room",
    short: "Hourly rehearsal with full backline",
    about:
      "A rehearsal room with a drum kit, guitar and bass amps, keys and a PA, all set up. Walk in, plug in and play by the hour.",
    includes: ["Drum kit with cymbals", "Guitar and bass amps", "Vocal PA with mics"],
    alt: "Jamming room with drums, guitars and amps set up",
    part: "Drums",
  },
  {
    id: "production",
    name: "Music production",
    short: "Beats, arrangements, full songs",
    about:
      "Bring a voice note, a lyric or a demo. We build the arrangement, program the beats and play the parts until it sounds like a record.",
    includes: ["Arrangement and beat programming", "Session players when needed", "Stems and project files"],
    alt: "Production desk with monitors and a keyboard",
    part: "Synth bass",
  },
  {
    id: "mixing",
    name: "Mixing and mastering",
    short: "Release-ready on every platform",
    about:
      "Send us your stems. We balance, shape and master the track so it holds up on earphones, car speakers and streaming platforms.",
    includes: ["Two rounds of revisions", "Streaming and club masters", "Instrumental and clean versions"],
    alt: "Mixing console with lit level meters",
    part: "Hats and claps",
  },
  {
    id: "dubbing",
    name: "Dubbing",
    short: "Films, series, ads and reels",
    about:
      "Dialogue replacement and voice dubbing to picture, with a director in the room and sync checked frame by frame.",
    includes: ["Recording to picture", "Lip-sync checking", "Clean dialogue stems for the editor"],
    alt: "Voice microphone and headphones in a dubbing booth",
    part: "Pad chords",
  },
  {
    id: "podcast",
    name: "Podcast and voice-over",
    short: "Broadcast-clean spoken word",
    about:
      "Record podcasts, audiobooks, ads and IVR prompts with up to four mics, cleaned and levelled before you leave.",
    includes: ["Up to four guests", "Noise cleanup and levelling", "Video-ready audio files"],
    alt: "Podcast microphone over a desk",
    part: "Voice",
  },
];

/* `img` is a file in public/images/studio. `pos` keeps the subject in view when the photo is cropped. */
export type Gear = { img: string; alt: string; name: string; use: string; pos?: string };

export const GEAR: { id: string; label: string; items: Gear[] }[] = [
  {
    id: "mics",
    label: "Microphones",
    items: [
      { img: "condenser", alt: "Condenser microphone in a shock mount", name: "Large-diaphragm condenser", use: "Lead vocals, acoustic guitar, voice-over" },
      { img: "dynamic", alt: "Dynamic microphone on a stand", name: "Dynamic stage mics", use: "Guitar cabinets, loud vocals, the jam room PA", pos: "60% 50%" },
      { img: "vintage", alt: "Vintage style chrome microphone", name: "Vintage vocal mic", use: "Live sessions and filmed performances", pos: "50% 70%" },
      { img: "drum-mics", alt: "Microphone placed over a wooden tom", name: "Drum mic set", use: "Kick, snare, toms and overheads", pos: "70% 50%" },
    ],
  },
  {
    id: "amps",
    label: "Amps",
    items: [
      { img: "stack", alt: "Guitar heads and speaker cabinets against a wall", name: "Guitar heads and cabinets", use: "Rock and metal tones at real volume" },
      { img: "combo", alt: "Control panel of a guitar combo amp", name: "Guitar combo amp", use: "Clean, crunch and blues tones" },
      { img: "bass-amp", alt: "Bass guitar leaning beside a bass amp", name: "Bass amp", use: "Deep, tight low end for rehearsals", pos: "50% 85%" },
      { img: "practice-amp", alt: "Gold control knobs on an amplifier", name: "Practice amp", use: "Warming up before a take" },
    ],
  },
  {
    id: "speakers",
    label: "Speakers",
    items: [
      { img: "monitor", alt: "Studio monitor speaker seen close up", name: "Nearfield studio monitors", use: "Accurate mixing in the control room" },
      { img: "sub", alt: "Close view of a speaker cone", name: "Subwoofer", use: "Checking kick and bass below 60 Hz" },
      { img: "headphones", alt: "Headphones beside a headphone amplifier", name: "Headphone mix stations", use: "Every player hears their own mix", pos: "30% 50%" },
      { img: "pa", alt: "Stage speaker with a performer behind it", name: "Jam room PA", use: "Vocals and keys over a loud band", pos: "50% 80%" },
    ],
  },
  {
    id: "electronic",
    label: "Electronic and EDM",
    items: [
      { img: "dj", alt: "Hands on a DJ controller", name: "DJ controller", use: "Mixing sets and practising transitions" },
      { img: "synth", alt: "Analog synthesizer keys and knobs", name: "Analog synthesizer", use: "Basses, leads and evolving pads" },
      { img: "drum-machine", alt: "Drum machine with pads", name: "Drum machine", use: "Programming grooves by hand" },
      { img: "midi-keys", alt: "Compact MIDI keyboard with pads", name: "MIDI keyboard controller", use: "Playing virtual instruments in the DAW" },
    ],
  },
  {
    id: "accessories",
    label: "Accessories",
    items: [
      { img: "interface", alt: "Audio interface with a cable plugged in", name: "Audio interface", use: "Clean preamps for tracking" },
      { img: "pop-filter", alt: "Pop filter in front of a studio microphone", name: "Pop filters and shock mounts", use: "Clear vocals without plosives" },
      { img: "cables", alt: "Patch cables plugged into a panel", name: "Cables and patching", use: "Direct bass, keys and acoustic guitars" },
      { img: "stand", alt: "Microphone on a boom stand under a spotlight", name: "Stands and booms", use: "Any mic, any angle", pos: "30% 50%" },
    ],
  },
];
