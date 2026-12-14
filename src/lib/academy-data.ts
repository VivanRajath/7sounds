/* EDIT: teacher bios are placeholders written around each teacher's instruments. Replace with real details. */

export type InstrumentId = "piano" | "drums" | "guitar" | "vocals";

export type Teacher = {
  name: string;
  img: string; // file in public/images/teachers
  alt: string;
  pos?: string; // keeps the subject in view when the photo is cropped
  role: string;
  teaches: InstrumentId[];
  bio: string;
  focus: string;
};

/* EDIT: photos are stock placeholders, save each teacher's portrait over the file with their name. */
export const TEACHERS: Teacher[] = [
  {
    name: "Srisha",
    img: "srisha",
    alt: "Hand playing an upright piano",
    pos: "70% 50%",
    role: "Piano and guitar",
    teaches: ["piano", "guitar"],
    bio: "Srisha teaches piano from the first scales to grade exams, and guitar for students who want to learn both instruments side by side.",
    focus: "Reading music, hand independence, exam pieces",
  },
  {
    name: "Gowtham",
    img: "gowtham",
    alt: "Drummer's hand playing a drum kit",
    pos: "75% 50%",
    role: "Drums",
    teaches: ["drums"],
    bio: "Gowtham starts every student on rudiments and timing, then moves on to grooves, fills and playing with a full band.",
    focus: "Timing, grooves, playing with others",
  },
  {
    name: "Nandan",
    img: "nandan",
    alt: "Singer at a microphone in low light",
    pos: "52% 50%",
    role: "Vocals",
    teaches: ["vocals"],
    bio: "Nandan works on breath, pitch and range, in Western and Indian styles, so students can sing with confidence on stage.",
    focus: "Breath control, sargam, stage singing",
  },
  {
    name: "Vivan",
    img: "vivan",
    alt: "Guitarist playing a red electric guitar",
    pos: "45% 50%",
    role: "Guitar",
    teaches: ["guitar"],
    bio: "Vivan teaches acoustic and electric guitar, covering chords, rhythm, lead playing and the songs each student wants to learn.",
    focus: "Chords, rhythm, lead guitar",
  },
  {
    name: "Barrister",
    img: "barrister",
    alt: "Fingers picking an acoustic guitar",
    pos: "45% 50%",
    role: "Guitar",
    teaches: ["guitar"],
    bio: "Barrister teaches technique, strumming and fingerstyle, with plenty of time spent playing along to real songs.",
    focus: "Fingerstyle, strumming, technique",
  },
];

export const INSTRUMENTS: {
  id: InstrumentId;
  name: string;
  about: string;
  levels: { name: string; text: string }[];
  play: string;
  alt: string; // describes public/images/academy/<id>.jpg
}[] = [
  {
    id: "piano",
    name: "Piano",
    about: "Learn to read music, play with both hands and build up to the pieces and songs you love. Exam preparation is available.",
    levels: [
      { name: "Foundation", text: "Posture, finger numbers, the first scales and simple tunes" },
      { name: "Reading", text: "Notation, rhythm and playing hands together" },
      { name: "Harmony", text: "Chords, voicings and accompanying a singer" },
      { name: "Performance", text: "Repertoire, grade exams and the student recital" },
    ],
    play: "Press a chord to hear it on the piano.",
    alt: "Sheet music open on a piano",
  },
  {
    id: "drums",
    name: "Drums",
    about: "Get your timing solid, learn grooves across styles and play fills that land. Lessons are on a full acoustic kit.",
    levels: [
      { name: "Foundation", text: "Grip, rudiments and keeping time with a click" },
      { name: "Grooves", text: "Rock, pop, funk and Indian rhythm patterns" },
      { name: "Fills and dynamics", text: "Moving around the kit and playing soft and loud" },
      { name: "Band ready", text: "Playing with other musicians in the jamming room" },
    ],
    play: "Press a drum to hear it.",
    alt: "Drumsticks resting on a snare drum",
  },
  {
    id: "guitar",
    name: "Guitar",
    about: "Acoustic or electric, from your first chord to solos. Learn songs you choose alongside proper technique.",
    levels: [
      { name: "Foundation", text: "Tuning, first chords and steady strumming" },
      { name: "Rhythm", text: "Barre chords, strumming patterns and changing chords in time" },
      { name: "Lead", text: "Scales, bends and your first solos" },
      { name: "Performance", text: "Full songs, playing with a band and stage practice" },
    ],
    play: "Press a chord to hear it strummed.",
    alt: "Hands playing an acoustic guitar",
  },
  {
    id: "vocals",
    name: "Vocals",
    about: "Breathe better, sing in tune and extend your range, in Western and Indian styles. You do not need any experience.",
    levels: [
      { name: "Foundation", text: "Breathing, posture and finding your comfortable range" },
      { name: "Pitch", text: "Ear training, sargam and singing in tune" },
      { name: "Style", text: "Tone, expression and songs in the styles you love" },
      { name: "Stage", text: "Mic technique and performing in front of people" },
    ],
    play: "Press a note of the scale to hear it sung.",
    alt: "Singer leaning into a microphone",
  },
];
