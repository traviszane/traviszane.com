/*
  ╔══════════════════════════════════════════════════════════════════╗
  ║  YOUR HOLIDAY CARD                                               ║
  ║  This is the only file you need to change.                       ║
  ╚══════════════════════════════════════════════════════════════════╝

  Open it in any plain text editor (TextEdit on a Mac in plain-text mode,
  Notepad on Windows, or VS Code), change the words, save, and refresh the
  card in your browser to see the change.

  A few rules that keep the card working:
    • Words go between "double quotes". If your words have a " in them, use “curly quotes” instead.
    • Most lines end with a comma. If the card shows a red note about a mistake on a line,
      a missing comma on that line or the one above is the usual cause.
    • Lines that start with // are notes for you. The card ignores them.

  More than one language:
    A field can be the same in every language:     names: "(Your Name)",
    or have one version per language:              greeting: { en: "Happy|Holidays!", es: "¡Felices|Fiestas!" },
    If you only want English, set  languages: ["en"]  and you can ignore every  es:  line.
    For a third language, add it the same way:     greeting: { en: "...", es: "...", ja: "ハッピー|ホリデー!" },
    Any field without a version in the current language falls back to the first language.
*/

window.CARD = {

  // ─────────────────────────────────────────────────────────────
  // 1. THE BASICS
  // ─────────────────────────────────────────────────────────────

  // Which languages the card has. The first one is shown first (unless the visitor's
  // browser is set to another of them). With two or more, a small EN / ES switch appears
  // at the top. With one, it's hidden.
  // English (en), Spanish (es) and Japanese (ja) have all their button words built in,
  // and Japanese gets Japanese fonts automatically. For any other language, see
  // "buttonWords" at the very bottom.
  // To send someone the card in one language, add ?lang= to the link:
  // https://your-card-address/?lang=es opens it in Spanish (and remembers it).
  languages: ["en", "es"],

  // Who the card is from. Used in the sign-off, the browser tab and the footer.
  names: { en: "(Your Name)", es: "(Tu nombre)" },

  // The small number above the greeting. Use "" for none.
  year: "2026",

  // The big greeting. A | starts a new line.
  greeting: { en: "Happy|Holidays!", es: "¡Felices|Fiestas!" },

  // The line under the greeting.
  from: { en: "Lorem ipsum dolor sit amet", es: "Sed ut perspiciatis unde omnis" },

  // How the letter is signed. Your names (above) go on the next line.
  signoff: { en: "With love,", es: "Con amor," },

  // The small line under the squiggle at the very bottom. Leave it as "" to show your names and the year.
  footer: "",

  // An optional link in the top left corner, for example back to your own website.
  // To use it:  backLink: { href: "https://example.com", text: { en: "Our website", es: "Nuestro sitio" } },
  // Two links side by side:  backLink: [{ href: "...", text: "Our website" }, { href: "...", text: "About" }],
  // On phones, the top bar folds into two small tabs at the screen edges once the letter scrolls up to it.
  backLink: null,

  // An optional button under the greeting for a playlist (or anything else), with little
  // notes, stars and snowflakes drifting past it. Use null for none.
  playlist: { href: "https://example.com", text: { en: "Lorem ipsum playlist (dolor sit amet)", es: "Lista de lorem ipsum (dolor sit amet)" } },

  // The faint line at the bottom right. Leave it out to show "© year names", or use "" for none.
  // copyright: "© 2026 (Your Name)",


  // ─────────────────────────────────────────────────────────────
  // 2. THE LETTER
  // ─────────────────────────────────────────────────────────────
  //
  // One "..." per paragraph. The first paragraph is printed a little bigger.
  //
  //   [these words](trip)               highlights the words. Tapping them opens the
  //                                     highlight called "trip" (set in part 3).
  //   [a link](https://example.com)     a plain link to a website.
  //   *these words*                     italic.
  //   **these words**                   bold.
  //
  // If your text needs a " use “curly quotes” or \" instead.

  letter: {
    en: [
      "Lorem ipsum dolor sit amet, [consectetur adipiscing](calendar) elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",

      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint [occaecat cupidatat](trip) non proident, sunt in culpa qui officia [deserunt mollit anim](summer) id est laborum, sed ut [perspiciatis unde](cozy) omnis iste natus.",

      "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit: [sed quia consequuntur](news), [magni dolores](sparkle), [eos qui ratione](plane), [voluptatem sequi](fish), [nesciunt neque porro](snack), quisquam est qui [dolorem ipsum quia](kidding) dolor sit amet.",

      "Ut enim ad minima veniam, quis nostrum [exercitationem ullam corporis](project) suscipit laboriosam, nisi ut aliquid ex ea commodi [consequatur](https://example.com). Quis autem vel eum iure [reprehenderit qui in ea](song) voluptate velit esse quam nihil *molestiae* consequatur, vel illum qui dolorem eum **fugiat** quo voluptas nulla pariatur.",

      "At vero eos et [accusamus et iusto](clip) odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque [corrupti quos](sunny) dolores.",

      "[LOREM IPSUM](holidays)! Dolor sit amet."
    ],
    es: [
      "Sed ut perspiciatis unde omnis iste natus error sit voluptatem [accusantium doloremque](calendar) laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",

      "Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit. Sed quia non [numquam eius modi](trip) tempora incidunt ut [labore et dolore magnam](summer) aliquam quaerat [voluptatem](cozy).",

      "Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus: [saepe eveniet](news), [ut et voluptates](sparkle), [repudiandae sint](plane), [et molestiae](fish), [non recusandae](snack), itaque earum rerum hic [tenetur a sapiente](kidding) delectus.",

      "Nam libero tempore, cum soluta nobis est [eligendi optio cumque](project) nihil impedit quo minus id quod [maxime placeat](https://example.com) facere possimus. Omnis voluptas [assumenda est](song), omnis dolor *repellendus*, ut aut reiciendis voluptatibus **maiores** alias consequatur.",

      "Et harum quidem rerum [facilis est](clip) et expedita distinctio, nam libero tempore cum [soluta nobis](sunny).",

      "¡[DOLOR SIT](holidays)! Amet consectetur."
    ]
  },


  // ─────────────────────────────────────────────────────────────
  // 3. THE HIGHLIGHTS
  // ─────────────────────────────────────────────────────────────
  //
  // One entry for each name you used in the letter, like (trip) above.
  // Names are one word, no spaces. Everything inside an entry is optional except color.
  //
  //   color:    the underline colour. One of: sage, cobalt, lavender, apricot, tomato,
  //             sunflower, pink, hill, mint, moss, bark
  //             (change what they look like in part 4),
  //             or any colour code like "#ff7f50".
  //             Tip: give highlights that sit next to each other different colours.
  //   title:    the name shown in the gallery and at the top of the big photo viewer.
  //   caption:  a line under the photo. Leave it out for none.
  //   photos:   photo and video files from the photos folder, in the order they show:
  //             photos: ["trip-01.jpg", "trip-02.jpg", "trip-03.mp4"]
  //             Each video needs a still picture with the same name next to it
  //             (trip-03.mp4 needs trip-03.jpg). It shows before the video plays.
  //   captions: one caption per photo instead of one for all, in the same order as photos.
  //             The line under the picture changes as people swipe:
  //             captions: ["Day one", "Day two", "*The* best day"]
  //             or one list per language:  captions: { en: ["Day one", ...], es: ["Día uno", ...] }
  //             (In any caption, *these words* show in italics.)
  //   gif:      true plays the highlight's video like a GIF: on its own, quiet, looping, no buttons.
  //   fadeInOver: a picture that shows first, with the first photo fading in over it.
  //             Use two pictures the same size:  fadeInOver: "trip-base.jpg"
  //   protect:  photos that show only inside the popup, as a background that can't be
  //             right-clicked or long-pressed to save (never in the gallery or big viewer):
  //             protect: ["print-01.jpg"]   (each one must also be in photos)
  //             Upload only a web-size copy: this makes saving harder, not impossible.
  //   graphic:  true lists the highlight under "Graphics" in the gallery instead of "Photos"
  //             (for a made picture, a poster or an animation).
  //   drawing:  a little drawing instead of a photo (or after the photos, if you have both).
  //             Choose from: gift, sun, books, page, fish, bowl, zine, route, plane, heart,
  //             calendar, snow, loading, balloons, sunny (a sun that winks and sips a drink),
  //             lazy (a little person naps, does yoga, has a glass of wine),
  //             big words:  drawing: { words: "JUST|KIDDING!" }
  //             or a shiba that jumps out of a present with up to three lines in a balloon:
  //             drawing: { shiba: "WE LOVE YOU!|SEE YOU|NEXT YEAR!" }
  //   drawingFirst: true shows the drawing before the photos instead of after them.
  //   drawingSize: "small" (the usual), "medium", "large" or "round" (a circle that sits
  //             to the right of its words; made for the "sunny" drawing).
  //   effects:  a surprise when it opens. One or more of:
  //               "confetti", "sparkles", "plane", "fish", "presents", "snow",
  //               { rain: ["🌮", "🥑", "🌶️"] }          anything you like falling from the top,
  //               { words: ["yay!", "woo!"] }           words that wiggle around the page,
  //               { banners: ["finally!", "at last"] }  banners that float across.
  //             Several at once:  effects: ["confetti", { banners: ["we did it!"] }]
  //   color can also be "moss" or "bark" (two darker earthy tones).
  //   link:     a link after the caption:  link: { href: "https://...", text: "Read more" }
  //   listen:   a button under the photo for a song, podcast, video or page:
  //             listen: { href: "https://...", text: "Listen to our song", label: "Spotify", icon: "note" }
  //             icon is "note" (music), "play" (video), "mic" (podcast), "instagram" or "web".
  //             Two buttons:  listen: [{ href: ..., text: ... }, { href: ..., text: ... }]
  //   linksSlide: a last slide after the photos with a line and link buttons:
  //             linksSlide: { text: "Hear more", buttons: [{ href: "https://...", text: "Our band", label: "Website", icon: "web" }] }
  //   website:  shows a website's preview card instead of a photo:
  //             website: { href: "https://...", image: "preview.jpg", title: "Our shop" }
  //             (image is a picture in the photos folder, ideally 1200 × 630.)
  //   shape:    "heart" crops the photo into a heart.
  //   position: which part of a photo to keep when it's cropped, like "50% 20%" (left-right, top-bottom).

  highlights: {

    calendar: {
      color: "lavender",
      title: { en: "Lorem ipsum", es: "Lorem ipsum" },
      caption: { en: "Dolor sit amet, consectetur.", es: "Dolor sit amet, consectetur." },
      drawing: "calendar"
    },

    trip: {
      color: "cobalt",
      title: { en: "Dolor sit", es: "Dolor sit" },
      caption: { en: "Ut enim ad minim veniam, quis nostrud.", es: "Ut enim ad minim veniam, quis nostrud." },
      photos: ["trip-01.jpg"],
      fadeInOver: "trip-base.jpg"
    },

    summer: {
      color: "sunflower",
      title: { en: "Amet", es: "Amet" },
      caption: { en: "Duis aute irure dolor in reprehenderit in voluptate.", es: "Duis aute irure dolor in reprehenderit in voluptate." },
      photos: ["summer-01.jpg", "summer-02.jpg", "summer-03.jpg", "summer-04.mp4"],
      captions: {
        en: ["Lorem ipsum dolor", "Sit amet, *consectetur*", "Adipiscing elit", "Sed do eiusmod"],
        es: ["Lorem ipsum dolor", "Sit amet, *consectetur*", "Adipiscing elit", "Sed do eiusmod"]
      }
    },

    cozy: {
      color: "sage",
      title: { en: "Consectetur", es: "Consectetur" },
      caption: { en: "Excepteur sint occaecat cupidatat.", es: "Excepteur sint occaecat cupidatat." },
      drawing: "lazy"
    },

    news: {
      color: "tomato",
      title: { en: "Adipiscing elit", es: "Adipiscing elit" },
      caption: { en: "Sed do eiusmod tempor incididunt.", es: "Sed do eiusmod tempor incididunt." },
      photos: ["news-01.jpg"],
      effects: ["confetti", { banners: { en: ["lorem ipsum!", "dolor sit!"], es: ["¡lorem ipsum!", "¡dolor sit!"] } }]
    },

    sparkle: {
      color: "pink",
      title: { en: "Sed do", es: "Sed do" },
      caption: { en: "Labore et dolore magna aliqua.", es: "Labore et dolore magna aliqua." },
      photos: ["sparkle-01.jpg"],
      protect: ["sparkle-01.jpg"],
      effects: "sparkles"
    },

    plane: {
      color: "mint",
      title: { en: "Eiusmod", es: "Eiusmod" },
      caption: { en: "Lorem → ipsum → dolor.", es: "Lorem → ipsum → dolor." },
      drawing: "route",
      drawingSize: "large",
      effects: "plane"
    },

    fish: {
      color: "cobalt",
      title: { en: "Tempor", es: "Tempor" },
      caption: { en: "Nulla pariatur?", es: "¿Nulla pariatur?" },
      drawing: "fish",
      effects: "fish"
    },

    snack: {
      color: "apricot",
      title: { en: "Incididunt", es: "Incididunt" },
      caption: { en: "Quis nostrud exercitation.", es: "Quis nostrud exercitation." },
      drawing: "bowl",
      effects: { rain: ["🌮", "🌮", "🥑", "🍩", "🍪", "🌶️", "🍕"] }
    },

    kidding: {
      color: "lavender",
      title: { en: "Lorem ipsum!", es: "¡Lorem ipsum!" },
      drawing: { words: { en: "LOREM|IPSUM!", es: "¡DOLOR|SIT!" } },
      effects: { words: { en: ["lorem!", "ipsum!"], es: ["¡dolor!", "¡amet!"] } }
    },

    project: {
      color: "sage",
      title: { en: "Ut labore", es: "Ut labore" },
      website: { href: "https://example.com", image: "project-preview.jpg", title: { en: "Ut labore", es: "Ut labore" } }
    },

    song: {
      color: "sunflower",
      title: { en: "Magna aliqua", es: "Magna aliqua" },
      caption: { en: "Ullamco laboris nisi ut aliquip.", es: "Ullamco laboris nisi ut aliquip." },
      photos: ["song-01.jpg"],
      listen: [
        { href: "https://example.com", text: { en: "Lorem ipsum", es: "Lorem ipsum" }, label: "Spotify", icon: "note" },
        { href: "https://example.com", text: { en: "Dolor sit amet", es: "Dolor sit amet" }, label: "Instagram", icon: "instagram" }
      ],
      linksSlide: {
        text: { en: "Consectetur adipiscing!", es: "¡Consectetur adipiscing!" },
        buttons: [
          { href: "https://example.com", text: "Lorem ipsum", label: "Website", icon: "web" },
          { href: "https://example.com", text: "Dolor sit", label: "Spotify", icon: "note" }
        ]
      }
    },

    clip: {
      color: "moss",
      title: { en: "Ullamco", es: "Ullamco" },
      caption: { en: "Lorem ipsum, on repeat.", es: "Lorem ipsum, en bucle." },
      photos: ["clip-01.mp4"],
      gif: true,
      graphic: true
    },

    sunny: {
      color: "pink",
      title: { en: "Laboris", es: "Laboris" },
      drawing: "sunny",
      drawingSize: "round"
    },

    holidays: {
      color: "tomato",
      title: { en: "Dolor sit!", es: "¡Dolor sit!" },
      drawing: { shiba: { en: "LOREM IPSUM!|DOLOR SIT AMET|CONSECTETUR!", es: "¡LOREM IPSUM!|DOLOR SIT AMET|¡CONSECTETUR!" } },
      effects: "presents"
    }
  },


  // ─────────────────────────────────────────────────────────────
  // 4. THE LOOK
  // ─────────────────────────────────────────────────────────────

  // Up to four photos in a row under the sign-off. Tapping one opens it big.
  // width and height are just the shape (4 and 3 for a landscape photo, 3 and 4 for a portrait one).
  // alt describes the photo for people who can't see it. caption is a small line under it (optional).
  // For none:  endPhotos: [],
  endPhotos: [
    { file: "end-01.jpg", width: 4, height: 3, alt: { en: "Lorem ipsum", es: "Lorem ipsum" }, caption: "Lorem, Ipsum" },
    { file: "end-02.jpg", width: 3, height: 4, alt: { en: "Dolor sit amet", es: "Dolor sit amet" }, caption: "Dolor, Sit Amet" },
    { file: "end-03.jpg", width: 4, height: 3, alt: { en: "Consectetur adipiscing", es: "Consectetur adipiscing" }, caption: "Consectetur" }
  ],

  // The glass ornaments under the greeting, in order. Leave any out, or use [] for none.
  // Choose from: bunny, book, wine, musubi, plane, disco, tree, gift, star, snowman
  ornaments: ["tree", "book", "wine", "gift", "plane", "disco"],

  // Fonts: any font name from fonts.google.com works, written exactly as it is there.
  // headings: the greeting, the sign-off and titles.
  // letter:   the letter itself. List several and people get an "Aa" button to switch
  //           between them. The first one is shown first. List one to hide the button.
  fonts: {
    headings: "Gloock",
    letter: ["Figtree", "Manrope", "Inter"]
  },

  // Colours, as colour codes. Change any of them, or delete a line to keep the original.
  // Find colour codes at https://htmlcolorcodes.com
  colors: {
    background:  "#ece1cd",   // behind the letter
    letterPaper: "#fcf6eb",   // the letter's paper
    ink:         "#2b2622",   // the words
    softInk:     "#6d6257",   // small grey words
    red:         "#b5523b",   // the "!" in the greeting, and the "tomato" highlights
    green:       "#4d7a55",   // half of the dot after your names

    // the highlight colours
    sage:      "#93a88c",
    cobalt:    "#6f8fae",
    lavender:  "#b3a3cc",
    apricot:   "#cc8461",
    sunflower: "#d1a646",
    pink:      "#d29b95",
    hill:      "#c7a46c",
    mint:      "#a7b48f",
    moss:      "#6f7d4f",
    bark:      "#8f6c4a"
  },


  // ─────────────────────────────────────────────────────────────
  // 5. ANOTHER LANGUAGE (optional)
  // ─────────────────────────────────────────────────────────────
  // English, Spanish and Japanese button words are built in. For another language, add it to
  // "languages" at the top (for example ["en", "fr"]), give every field an fr: version,
  // and fill in the button words here. Any you leave out show in English.
  buttonWords: {
    // fr: {
    //   hint: "Survolez les mots surlignés ou ouvrez la galerie",
    //   hintTouch: "Touchez les mots surlignés ou ouvrez la galerie",
    //   gallery: "Galerie", back: "Retour à la lettre", photos: "Photos", all: "Tout",
    //   seeAll: "Voir les {n} →", look: "Regarder →", findIt: "Le trouver dans la lettre →",
    //   close: "Fermer", prev: "Précédent", next: "Suivant",
    //   photo: "photo", photosN: "photos", video: "vidéo", videos: "vidéos", font: "Police",
    //   graphics: "Graphiques", play: "Lecture", pause: "Pause", soundOn: "Activer le son", soundOff: "Couper le son"
    // }
  }
};
