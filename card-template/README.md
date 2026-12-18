# Make your own holiday card

This is a template for a one-page holiday letter you can send to friends and
family as a link. It has a big greeting, a letter where words light up and open
little pop-ups with photos, videos, looping clips, drawings and animations, a
photo gallery, an English / Spanish / Japanese switch, a font picker, an optional
playlist button and a colourful squiggle at the end.

Everything in it right now is sample content ("Sam & Alex", lorem ipsum text, placeholder photos)
so you can see how each part works before you make it yours.

You don't need to know how to code. You change one file, add your photos, and
upload one folder.

---

## What's in the folder

```
holiday-card/
  index.html      the page itself (you don't need to touch it)
  my-card.js      ← EVERYTHING YOU CHANGE IS IN HERE
  photos/         your photos and videos go here
  engine/         the code that makes it work (leave it alone)
```

---

## Step 1: See the sample card

1. Unzip the download.
2. Open the `holiday-card` folder and double-click `index.html`.
   It opens in your web browser.
3. Click the underlined words in the letter to see what each kind of pop-up does.
   The sample text is placeholder "lorem ipsum". The notes in `my-card.js`
   explain each feature.

You need an internet connection for the fonts to load. Without one the card
still works, just in a plainer font.

---

## Step 2: Write your card

Open `holiday-card/my-card.js` in a plain text editor:

- **Mac:** TextEdit works, but first choose Format → Make Plain Text.
  The free app [VS Code](https://code.visualstudio.com) is nicer.
- **Windows:** Notepad, or VS Code.
- Don't use Word or Pages. They add hidden formatting that breaks the file.

The file is split into numbered sections, and every setting has a note above it
saying what it does:

1. **The basics:** your names, the year, the greeting, the sign-off.
2. **The letter:** your paragraphs, in each language.
3. **Highlights:** the words in the letter that open a pop-up, and what each
   pop-up shows (photos with their own captions, a video, a looping clip, a
   drawing, confetti, raining emoji, a link or two, a slide of buttons…).
4. **Photos at the end** of the letter.
5. **Ornaments** at the top, **fonts** and **colours**.
6. **Button words**, if you want a language other than English, Spanish or Japanese.

Save the file, then refresh the card in your browser to see the change.

**Only want English?** Set `languages: ["en"]` and you can skip every `es:` line.

**Sending it in one language?** Add `?lang=es` (or `en`, `ja`) to the end of the
card's link, and it opens in that language.

### If something goes wrong

The card checks itself. If a photo is missing, a highlight name is misspelled,
or there's a typo in `my-card.js`, a red note appears at the top of the card
saying what to fix. The most common mistakes:

- A missing comma at the end of a line (or the line above the one it names).
- A missing or extra `"` quote mark. If your words contain a `"`, use curly
  quotes “like this” instead.
- A photo name that doesn't match the file exactly. `Beach.JPG` and
  `beach.jpg` are different names once the card is online.

---

## Step 3: Add your photos and videos

1. Put them in the `holiday-card/photos/` folder.
2. Use the exact file name in `my-card.js`, for example `files: ["beach-01.jpg"]`.
3. Delete the sample photos you're not using, so the folder stays small.

Tips:

- **Make photos smaller first.** Phone photos are often 3–5 MB each, which makes
  the card slow on phones. About 1600 pixels on the long side is plenty.
  On a Mac, Preview → Tools → Adjust Size does it. On Windows, the Photos app
  has Resize image.
- **Videos** should be `.mp4` and short (under about 15 seconds is best).
  Each video needs a still picture with the **same name** ending in `.jpg`, which
  shows while the video loads. `summer-04.mp4` goes with `summer-04.jpg`.
- **Looping clips** (like a GIF) work best as a short silent `.mp4` with
  `gif: true` on the highlight. Real `.gif` files work too but are much bigger.
- Stick to lowercase names with no spaces, like `trip-01.jpg`.

---

## Step 4: Put it online for free

Pick one. Netlify Drop is the easiest. GitHub Pages takes a few more clicks.

### Option A: Netlify Drop (drag and drop)

1. Go to [app.netlify.com/drop](https://app.netlify.com/drop).
2. Drag your whole `holiday-card` folder onto the page.
3. Netlify gives you a web address ending in `netlify.app`.
4. **Sign up for a free account when it asks you to "claim" the site.** Until
   you claim it, Netlify puts a temporary password on it, so friends can't open
   it yet.
5. In your new account, under the site's settings, you can change the
   address to something nicer, like `sam-and-alex-2026.netlify.app`.

To update the card later: open the site in your Netlify account, go to
**Deploys**, and drag the folder onto the drop area there again.

### Option B: GitHub Pages

1. Make a free account at [github.com](https://github.com).
2. Click **+** (top right) → **New repository**. Name it something like
   `holiday-card`. Leave it **Public** (free GitHub Pages needs a public
   repository, see the note below). Click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Open your `holiday-card` folder, select **everything inside it**
   (`index.html`, `my-card.js`, `engine`, `photos`), and drag it onto the page.
   Click **Commit changes**.
5. Go to **Settings → Pages**. Under "Branch", pick **main** and **/ (root)**,
   then **Save**.
6. After a minute or two, refresh that page. Your address appears at the top,
   like `https://yourname.github.io/holiday-card/`.

To update the card later: open the file in your repository, click the pencil
to edit it (or **Add file → Upload files** for new photos), then **Commit changes**.

**Note:** a public repository means anyone who finds it can see the files,
photos included. Netlify doesn't have this issue.

---

## About passwords

The card this template came from sat behind a password, but that lock ran on
its owner's own web server, so it isn't included here. Out of the box, your
card has **no password**. What it does have:

- **It's unlisted.** Nobody finds it unless you send them the link.
- **Search engines are asked not to list it** (a "noindex" line in
  `index.html`). Delete that line if you *want* it to show up in search.

That's enough for most holiday cards. If you'd like a real lock:

- **Netlify** has a password feature for whole sites. It may need a paid plan,
  so check [Netlify's password protection page](https://docs.netlify.com/visitor-access/password-protection/)
  for what's included today.
- **Cloudflare Pages + Cloudflare Access** can make visitors confirm their email
  address before the card opens. Cloudflare's free tier has covered small groups,
  but setting it up is more technical than everything above.
- A password typed into the page itself (without a server) can be read by
  anyone who looks at the page's code, so it isn't real protection. This
  template leaves that out on purpose.

---

## What was left out of the original card

- All personal content: names, photos, videos, drawings of real people,
  inside jokes and shout-outs.
- The password lock (see above).
- A few one-off effects built for specific jokes. Their ideas live on in
  general-purpose effects you can reuse: raining emoji, wiggly words and
  pop-up banners.
- The photo slideshow reel, the photo colour-grading tools and the automatic
  small copies of each photo, which all needed extra setup on a computer.
  Shrinking your photos yourself (Step 3) does the same job.

Have fun, and happy holidays!
