// Head tags for Peluche Park (peluche.traviszane.com and /peluche): Mr. Piggy's icon and share card.
const OG = "https://peluche.traviszane.com/peluche/og.jpg";
const TITLE = "Peluche Park";
const DESC = "Eight plushies wander, splash, slide and dance through 54 places from our travels. Say hi to Mr. Piggy!";

export const pelucheHead = () => ({
  meta: [
    { title: `${TITLE} · Travis Zane` },
    { name: "description", content: DESC },
    { property: "og:site_name", content: TITLE },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: DESC },
    { property: "og:url", content: "https://peluche.traviszane.com/" },
    { property: "og:image", content: OG },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: "Peluche Park: Mr. Piggy, half crab and half tiger, on a rainbow" },
    { name: "twitter:title", content: TITLE },
    { name: "twitter:description", content: DESC },
    { name: "twitter:image", content: OG },
    { name: "theme-color", content: "#ffb37a" },
  ],
  links: [
    { rel: "icon", href: "/peluche/favicon.ico", sizes: "any" },
    { rel: "icon", type: "image/png", sizes: "192x192", href: "/peluche/icon-192.png" },
    { rel: "apple-touch-icon", href: "/peluche/apple-touch-icon.png" },
    { rel: "canonical", href: "https://peluche.traviszane.com/" },
  ],
});
