// The plushie cast for the peluche playground.
// To change what they say when a visitor arrives, edit `greeting` below.
// `hoverLines` are the random things each one says when hovered.
import tigerPiggy from "@/assets/peluche/tiger-piggy.png";
import crabPiggy from "@/assets/peluche/crab-piggy.png";
import penguin from "@/assets/peluche/penguin.png";
import miffy from "@/assets/peluche/miffy.png";
import capybara from "@/assets/peluche/capybara.png";
import seal from "@/assets/peluche/seal.png";
import capychu from "@/assets/peluche/capychu.png";
import bigPenpen from "@/assets/peluche/big-penpen.png";

export type PlushId = "tiger-piggy" | "crab-piggy" | "penguin" | "miffy" | "capybara" | "seal" | "big-penpen" | "capychu";

export type Plush = {
  id: PlushId;
  name: string;
  species: string;
  sprite: string;
  personality: string;
  greeting: string;
  hoverLines: string[];
  /** Size relative to the others (1 = normal, 2 = twice as big). */
  scale?: number;
};

export const plushies: Plush[] = [
  {
    id: "tiger-piggy",
    name: "Mr. Piggy",
    species: "Tiger Piggy",
    sprite: tigerPiggy,
    personality:
      "Extremely dramatic. A constant liar about being best friends with famous people and having millions of dollars.",
    greeting: "We're going to Japan!",
    hoverLines: [
      "Beyoncé texted me this morning. She says hi. To me. Not you.",
      "I have forty million dollars. In a different pocket.",
      "Leo DiCaprio begged me to come on his yacht. I said I'm BUSY, Leo!",
      "Do NOT touch me, I am being emotional right now!",
      "Taylor Swift wrote a song about me. It's unreleased. Because it's too powerful.",
      "I own a castle in France. Several, actually. I lose count.",
    ],
  },
  {
    id: "crab-piggy",
    name: "Mr. Piggy",
    species: "Crab Piggy",
    sprite: crabPiggy,
    personality:
      "Extremely confident and self-indulged. Thinks they're the prettiest, the cutest, and the smallest of them all.",
    greeting: "China, here we come!",
    hoverLines: [
      "Mirror mirror on the wall... oh, it's me. Obviously.",
      "Have you ever seen anything this small and this cute? No. You haven't.",
      "I'm basically pocket-sized perfection.",
      "Take my picture. My good side. Both sides are my good side.",
      "Tiny. Gorgeous. Iconic. That's the list.",
      "Everyone here is cute, but I'm the cutest. It's just science.",
    ],
  },
  {
    id: "penguin",
    name: "PenPen",
    species: "Penguin",
    sprite: penguin,
    personality: "LOVES THE COLOR GREEN and fish sticks above all else.",
    greeting: "Are there going to be fishsticks there?",
    hoverLines: [
      "GREEN! Did someone say GREEN?!",
      "Fish sticks for breakfast, fish sticks for lunch, fish sticks forever.",
      "My hoodie is green. My dreams are green. My fish sticks are... golden. Close enough.",
      "If you have fish sticks in your pocket, I will find them.",
      "Green is the best color. I will not be taking questions.",
      "Can we paint this whole place greener? It's not green ENOUGH.",
    ],
  },
  {
    id: "miffy",
    name: "Miffy",
    species: "Miffy",
    sprite: miffy,
    scale: 0.5,
    personality: 'Loves to slide down things and shout "Look at me: Wiiiiiii!!"',
    greeting: "I love Asia! That's where I'm from!",
    hoverLines: [
      "Look at me: Wiiiiiii!!",
      "Is that a slide? Everything is a slide if you believe!",
      "I slid down the stairs today. And the banister. And Davey.",
      "Look at me: Wiiiiiii!! ...again!",
      "Can we find a really tall hill? For science. And sliding.",
    ],
  },
  {
    id: "capybara",
    name: "Davey",
    species: "Capybara",
    sprite: capybara,
    personality:
      'The wisest and oldest of the stuffed animals. Claims he always went to the "clerb" back in the day and shook his ass.',
    greeting:
      "I guess it makes sense that we're doing one big trip before we move to San Francisco. We're rich, baby!",
    hoverLines: [
      "Back in my day, I was at the clerb every night. Shaking it. Respectfully.",
      "Patience, young plush. The river doesn't rush, and neither do I.",
      "The clerb taught me everything. Mostly how to dance. And some wisdom.",
      "I've seen many seasons. Most of them from a dance floor.",
      "A wise capybara once said: sit in the warm water and let it be.",
      "You kids don't know about the clerb. The clerb was LEGENDARY.",
    ],
  },
  {
    id: "capychu",
    name: "Capychu",
    species: "Capybara-electric-mouse",
    sprite: capychu,
    personality:
      'Half capybara, half yellow electric mouse. He thinks the only thing he knows how to say is "I pity the fool!" Most of the time he just says that (with lots of feeling). When he does say something else, he always catches himself at the end: "...oops, I meant: I pity the fool!" (or a variation like "wait, no, I pity the fool!").',
    greeting: "I pity the fool!",
    hoverLines: [
      "I pity the fool!",
      "I PITY the fool.",
      "I pity... the fool.",
      "I pity the fool!!!",
      "Mmm, these snacks are delicious... oops, I meant: I pity the fool!",
      "Travis is the best owner ever. Wait, no. I pity the fool!",
      "Is it nap time? ...Sorry. I pity the fool!",
      "This trip is so much fun! Uh, I mean: I pity the fool!",
      "I love you guys! ...Ahem. I pity the fool.",
    ],
  },
  {
    id: "seal",
    name: "Cloudy",
    species: "Seal",
    sprite: seal,
    personality: "Really kind, cute, and sweet. Everyone's emotional support seal.",
    greeting: "I gave Travis therapy already so he will not throw another hissy fit mid-travel.",
    hoverLines: [
      "You're doing great today, I'm proud of you!",
      "Do you need a hug? I have flippers for that.",
      "Remember to drink some water, okay?",
      "I think you're wonderful just the way you are.",
      "Every cloud has a soft side. That's me!",
    ],
  },
  {
    id: "big-penpen",
    name: "Big PenPen",
    species: "Big Blue Penguin",
    sprite: bigPenpen,
    scale: 2,
    personality:
      "PenPen's big blue cousin. Twice the size, always smiling with happy closed eyes, a gentle giant who gives the best squishy hugs and protects the little ones.",
    greeting: "Hi everyone! Big hugs for the whole trip!",
    hoverLines: [
      "Come here, I've got a big squishy hug for you!",
      "Don't worry, little ones. Big PenPen is here.",
      "I'm not fat, I'm extra huggable.",
      "Little PenPen, save me a fish stick!",
      "Hehe, I'm smiling so hard my eyes closed again.",
    ],
  },
];

// Said every so often on their own.
export const loveLines: Partial<Record<PlushId, string[]>> = {
  "tiger-piggy": [
    "I love Mijael!",
    "Mijael is the kindest person in the whole universe. Fact.",
    "Mijael gives the BEST hugs. Better than Beyoncé's, and I would know.",
    "If Mijael were a snack, he'd be the sweetest one.",
    "Mijael, if you're reading this: you're my favorite!",
  ],
  "crab-piggy": [
    "Travis is my best friend... ICON! LEGEND! DIVA!",
    "Travis is the coolest. Almost as cute as me. Almost.",
    "Nobody tells stories like Travis. ICON!",
    "Travis carried me across the world. LEGEND behavior.",
    "Travis is a DIVA and I mean that with my whole tiny heart.",
  ],
};

// Reactions to places in a scene.
/** What each plushie shouts when the house music starts. */
export const danceLines: Partial<Record<PlushId, string>> & { default: string } = {
  default: "Dance party!",
  "tiger-piggy": "Beyoncé taught me this move. Personally. At her house.",
  "crab-piggy": "Everyone look at me dancing. Prettiest dancer here. Smallest too.",
  penguin: "Is this song about fish sticks? It should be.",
  miffy: "Look at me dance: Wiiiiiii!!",
  capybara: "Now THIS is the clerb. Back in my day I shook it till sunrise.",
  capychu: "I pity the fool who doesn't dance! Oops, I meant: I pity the fool!",
  seal: "You're all such good dancers! I'm so proud of us!",
  "big-penpen": "Group hug... but make it dancing!",
};

export const reactionLines: Record<"splash" | "soak" | "slide" | "cold" | "swing" | "tunnel", Partial<Record<PlushId, string>> & { default: string }> = {
  splash: {
    default: "Splash! I'm soaked!",
    penguin: "Splash! Swimming is my thing! Any fish sticks down there?",
    seal: "Splish splash! I'm a seal, this is my happy place!",
    "crab-piggy": "My hair! Well... I still look cute wet.",
    "tiger-piggy": "AAAH! This costume was a gift from Leonardo DiCaprio!",
    capybara: "Back in my day I swam across rivers. Now I just float.",
    capychu: "Glub glub! I pity the fish! ...Oops, I meant: I pity the fool!",
  },
  soak: {
    default: "Ahhh, so warm and cozy...",
    capybara: "Hot water. Tangerines. Wisdom. This is peak capybara.",
    seal: "So toasty! Thank you for this little bath!",
    "tiger-piggy": "I own seven onsens in Japan. This one is cute though.",
    capychu: "Ahhh, so warm. Oops: I pity the fool!",
  },
  slide: {
    default: "Wheee!",
    miffy: "Look at me: Wiiiiiii!!",
    penguin: "Belly sliiiide! Like on the ice!",
    capybara: "At my age? ...Okay, wheee.",
    capychu: "I pity the fooOOOOOL!",
  },
  cold: {
    default: "Brrr! It's so cold out here! Put me back!",
    capybara: "Brrr... a capybara's place is in the hot water. Put me back, young one.",
    seal: "Brr, a little chilly! But I'm okay, don't worry about me.",
    "tiger-piggy": "I'm FREEZING! Shakira lends me her heated towels, you know!",
    "crab-piggy": "Cold?! My pores! My perfect little face!",
    penguin: "Cold is fine for a penguin... but the hot tub was nicer!",
    miffy: "Brrr! Let me slide back in! Wiiiiiii!!",
    "big-penpen": "Brrr! Somebody give me a big warm hug!",
    capychu: "Brrr, my tail is frozen! I mean: I pity the fool!",
  },
  swing: {
    default: "Swing, swing, higher!",
    miffy: "Higher! Higher! Look at me: Wiiiiiii!!",
    "tiger-piggy": "I swung like this on Beyoncé's yacht. Twice.",
    "crab-piggy": "Swinging AND gorgeous. Multitasking.",
    capybara: "Ah, the swing. I did this at the clerb in '81.",
    capychu: "I pity the fool... who doesn't swing!",
  },
  tunnel: {
    default: "Whoooa! It's dark in here!",
    miffy: "Into the tube! Look at me: Wiiiiiii!!",
    penguin: "It's like a green... no, a yellow ice tunnel!",
    capychu: "I pity the fool in the dark tunnel! (that's me)",
  },
};
