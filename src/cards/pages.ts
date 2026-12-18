// HTML for cards.traviszane.com: gate, hub and zine card page. Plain HTML + CSS + a little JS,
// rendered by the Worker (src/cards/worker.ts). Its own colorful, earthy look (not the main site's),
// after the Entireworld palette: Gloock for headings, Figtree for text; warm paper grain, dusty
// sage, lavender, tomato, apricot, cobalt and sunflower. Private content only ever reaches these
// pages after the password check.
import {
  CARD_FROM,
  coverThumb,
  listedCards,
  ogTitle,
  printPdf,
  type Card,
  type CardLang,
  type ZineManifest,
} from "./cards";
import { VIEWER_JS } from "./viewer-client";

export const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const LANG_NAME: Record<CardLang, string> = { en: "English", es: "Español" };
const PRINT_NAME: Record<CardLang, string> = { en: "English", es: "Spanish" };

// Paper texture: a fine, warm grain (SVG turbulence), as a data URI.
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .3  0 0 0 0 .18  0 0 0 .6 0"/></filter><rect width="240" height="240" filter="url(#n)" opacity=".32"/></svg>',
)}")`;
const TEXTURE = GRAIN;

/** The six colors, in order, used for the stripe under the icons and the footer. */
const STRIPE = ["sage", "lavender", "tomato", "apricot", "cobalt", "sunflower"] as const;

const CSS = `
:root{--paper:#ece1cd;--paper-2:#e2d5be;--card:#fcf6eb;--ink:#2b2622;--ink-soft:#6d6257;--line:#d3cabb;--accent:#b5523b;--on-accent:#fbf8f2;--shadow:43,38,34;
--sage:#93a88c;--lavender:#b3a3cc;--tomato:#b5523b;--apricot:#cc8461;--cobalt:#6f8fae;--sunflower:#d1a646;--pink:#d29b95;--mint:#a7b48f;--holly:#4d7a55}
*{box-sizing:border-box}
html{background:var(--paper)}
body{margin:0;min-height:100vh;display:flex;flex-direction:column;color:var(--ink);font:400 17px/1.65 Figtree,system-ui,-apple-system,sans-serif;background:var(--paper);background-image:${TEXTURE};-webkit-font-smoothing:antialiased}
a{color:var(--ink);text-decoration-color:var(--accent);text-underline-offset:3px}
h1,h2,h3{font-family:Gloock,Georgia,serif;font-weight:400;letter-spacing:-.01em;line-height:1.05;margin:0}
.dot2{display:inline-block;width:.18em;height:.18em;margin-left:.05em;border-radius:50%;background:linear-gradient(135deg,var(--tomato) 50%,var(--holly) 50%);vertical-align:.01em}
.wrap{width:100%;max-width:1120px;margin:0 auto;padding:0 22px}
.top{display:flex;justify-content:space-between;align-items:center;padding:22px 0 8px;font-size:15px}
.top a{color:var(--ink-soft);text-decoration:none}.top a:hover{color:var(--ink)}
.top .nav-l{display:flex;gap:18px}
.top .nav-r{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end}
.langs{display:inline-flex;padding:3px;border-radius:999px;background:var(--paper-2);border:1px solid var(--line)}
.langs button{border:0;background:none;color:var(--ink-soft);font:600 13px/1 Figtree,sans-serif;padding:8px 0;min-width:42px;text-align:center;border-radius:999px;cursor:pointer}
.langs button[data-lang=ja]{padding-right:6px}
.langs button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(var(--shadow),.18)}
.top .close{font:600 12px/1 Figtree,sans-serif;letter-spacing:.14em;text-transform:uppercase;border:1.5px solid var(--line);border-radius:999px;padding:9px 14px}.top .close:hover{border-color:var(--ink)}
.brand{font-family:Gloock,Georgia,serif;color:var(--ink)!important;font-size:20px;line-height:1.2;white-space:nowrap}
.brand .morph{display:inline-grid;position:relative;vertical-align:bottom}.brand .w-hol,.brand .w-liv{grid-area:1/1;white-space:nowrap}
.brand .w-hol{visibility:hidden}.brand .lh,.brand .ll{display:inline-block;color:var(--k)}.brand .fz{display:none}
@media (prefers-reduced-motion:no-preference){.brand.play .w-hol{visibility:visible}.brand.play .lh{animation:foam-out .9s cubic-bezier(.4,0,.6,1) calc(.7s + var(--i) * 60ms) both}.brand.play .ll{animation:crystal-in .9s cubic-bezier(.2,.8,.2,1) calc(1.05s + var(--i) * 70ms) both}.brand.play .w-liv .dot2{animation:crystal-in .9s cubic-bezier(.2,.8,.2,1) 1.5s both}.brand.play .fz{display:block;position:absolute;left:var(--x);top:50%;width:var(--s);height:var(--s);border-radius:50%;background:var(--c);pointer-events:none;animation:fizz 1.1s ease-out var(--d) both}}
@keyframes foam-out{0%{opacity:1;transform:none;filter:none;color:var(--k)}100%{opacity:0;transform:translateY(-.35em) scale(.4);filter:blur(3px);color:var(--m)}}
@keyframes crystal-in{0%{opacity:0;transform:translateY(.25em) scale(1.4);filter:blur(5px);color:var(--m)}55%{opacity:1}100%{opacity:1;transform:none;filter:none;color:var(--k)}}
@keyframes fizz{0%{opacity:0;transform:translateY(.2em) scale(.3)}25%{opacity:.85}100%{opacity:0;transform:translate(var(--dx),-.9em) scale(1)}}
.eyebrow{font:600 12px/1.4 Figtree,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-soft)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;border-radius:999px;background:var(--ink);color:var(--card);font:600 15px/1 Figtree,sans-serif;padding:14px 24px;text-decoration:none;cursor:pointer}
.btn:hover{background:var(--accent);color:var(--on-accent)}
.ghost{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:999px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer;font-size:20px}
.ghost:hover:not(:disabled){border-color:var(--ink)}
.ghost:disabled{opacity:.3;cursor:default}
.sheet{background:var(--card);background-image:${TEXTURE};box-shadow:0 1px 2px rgba(var(--shadow),.08),0 14px 40px -18px rgba(var(--shadow),.25)}
.stripe{display:flex;height:10px}.stripe i{flex:1}
${STRIPE.map((c, i) => `.stripe i:nth-child(${i + 1}){background:var(--${c})}`).join("")}
.things{display:grid;grid-template-columns:repeat(6,1fr);align-items:end;position:relative;z-index:1}
.thing{display:flex;justify-content:center;position:relative;padding-bottom:8px}
.thing::after{content:"";position:absolute;left:0;right:0;bottom:0;height:12px;background:var(--c)}
.thing svg{display:block;position:relative;margin-bottom:-4px;width:clamp(40px,9vw,74px);height:auto;transform-origin:50% 100%}
@media (prefers-reduced-motion:no-preference){.thing svg{animation:bob 3.2s ease-in-out infinite}${[2, 3, 4, 5, 6].map((n) => `.thing:nth-child(${n}) svg{animation-delay:-${(n - 1) * 0.5}s}`).join("")}.thing:hover svg{animation:wiggle .5s ease-in-out}.lift{transition:transform .3s cubic-bezier(.2,1,.3,1)}}
@keyframes bob{50%{transform:translateY(-5px)}}
@keyframes wiggle{25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
footer.foot{position:relative;margin-top:auto;padding:56px 0 30px;text-align:center;color:var(--ink-soft);font-size:14px;line-height:23px}
/* © sits at the right end of the sign-off line, barely there; on phones it tucks right under the sign-off */
footer.foot .copy{position:absolute;right:max(22px,calc((100% - 1120px) / 2 + 22px));bottom:30px;font-size:10px;line-height:23px;letter-spacing:.04em;opacity:.22}
@media (max-width:700px){footer.foot .copy{position:static;display:block;line-height:14px;margin-top:2px}}
footer.foot .squiggle{display:block;margin:0 auto 12px;overflow:visible}
`;

// Six little drawings on their color bars (also on the 2026 card).
const THINGS = `<div class="things" role="img" aria-label="A stuffed bunny, a book, a glass of wine, a musubi, a plane and a disco ball"><span class="thing" style="--c:var(--sage)"><svg viewBox="0 0 80 80" role="img" aria-label="a green stuffed bunny" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M23 77c-3-22 37-22 34 0z" fill="#93a88c"/><rect x="28" y="3" width="10" height="30" rx="5" fill="#93a88c"/><rect x="42" y="3" width="10" height="30" rx="5" fill="#93a88c"/><path d="M33 9v18M47 9v18" stroke="#d29b95" stroke-width="3"/><ellipse cx="40" cy="38" rx="18" ry="15" fill="#93a88c"/><circle cx="33.5" cy="36" r="2" fill="#2b2622" stroke="none"/><circle cx="46.5" cy="36" r="2" fill="#2b2622" stroke="none"/><ellipse cx="40" cy="42" rx="2.6" ry="1.8" fill="#d29b95" stroke="none"/><path d="M29 61c-4 2-6 6-4 9M51 61c4 2 6 6 4 9"/></svg></span><span class="thing" style="--c:var(--lavender)"><svg viewBox="0 0 80 80" role="img" aria-label="a book" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M62 17h4v51h-4" fill="#fbf8f2"/><rect x="16" y="13" width="46" height="58" rx="3" fill="#b3a3cc"/><path d="M24 13v58"/><path d="M33 30h20M33 38h13"/><path d="M33 56l4 4 8-9" stroke="#b5523b"/></svg></span><span class="thing" style="--c:var(--tomato)"><svg viewBox="0 0 80 80" role="img" aria-label="a glass of wine" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M25.6 21h28.8c-1 14-6 21-14.4 21s-13.4-7-14.4-21z" fill="#b5523b" stroke="none"/><path d="M24 9h32c0 23-6 33-16 33S24 32 24 9z"/><path d="M40 42v25M28 70h24"/><path d="M47 13c1 5 1 9 0 13" stroke="#fbf8f2" stroke-width="2"/></svg></span><span class="thing" style="--c:var(--apricot)"><svg viewBox="0 0 80 80" role="img" aria-label="a musubi" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="13" y="38" width="54" height="30" rx="9" fill="#fbf8f2"/><rect x="15" y="24" width="50" height="17" rx="6" fill="#cc8461"/><path d="M22 31h6M36 29h8M50 32h6" stroke="#b5523b" stroke-width="2"/><rect x="32" y="20" width="16" height="50" rx="1.5" fill="#2f3a2c"/></svg></span><span class="thing" style="--c:var(--cobalt)"><svg viewBox="0 0 80 80" role="img" aria-label="a plane" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 37L9 22h8l10 14" fill="#6f8fae"/><path d="M8 44c0-6 10-8 20-8h34c8 0 12 4 10 8-2 3-8 4-12 4H17c-6 0-9-1-9-4z" fill="#6f8fae"/><path d="M33 43h15L36 62h-9z" fill="#6f8fae"/><g fill="#fbf8f2" stroke="none"><circle cx="40" cy="40.5" r="1.8"/><circle cx="47" cy="40.5" r="1.8"/><circle cx="54" cy="40.5" r="1.8"/><path d="M63 38h5c2 0 3 1 3 3h-8z"/></g></svg></span><span class="thing" style="--c:var(--sunflower)"><svg viewBox="0 0 80 80" role="img" aria-label="a disco ball" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M40 2v14"/><circle cx="40" cy="45" r="26" fill="#d1a646"/><ellipse cx="40" cy="45" rx="11" ry="26"/><ellipse cx="40" cy="45" rx="21" ry="26"/><path d="M15 36h50M14 45h52M15 54h50M20 27h40M20 63h40"/><path d="M30 31l4 4" stroke="#fbf8f2" stroke-width="3"/><path d="M70 14v8M66 18h8M10 66v6M7 69h6" stroke-width="2"/></svg></span></div>`;

interface ShellOpts {
  title: string;
  origin: string;
  path: string;
  description: string;
  ogImage?: string;
  body: string;
  extraCss?: string;
  script?: string;
}

function shell(o: ShellOpts): string {
  const img = o.ogImage ? `${o.origin}${o.ogImage}` : "";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="color-scheme" content="light">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${esc(o.origin + o.path)}">
${
  img
    ? `<meta property="og:image" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(o.title)}">
<meta name="twitter:image" content="${esc(img)}">`
    : ""
}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(o.title)}">
<meta name="twitter:description" content="${esc(o.description)}">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><circle cx="16" cy="18" r="11" fill="#b5523b"/><rect x="13" y="4" width="6" height="5" rx="1.5" fill="#d1a646"/></svg>')}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gloock&family=Figtree:wght@400;500;600;700&display=swap">
<style>${CSS}${o.extraCss ?? ""}</style>
</head>
<body>
${o.body}
${o.script ? `<script>${o.script}</script>` : ""}
</body>
</html>`;
}

/** "happy holidays" foams into "happy living": plays on load, on hover, on a tap and when it scrolls back into view (BRAND_JS). Reduced motion: "happy living" still. */
/* Each word runs brick red to moss green, letter by letter (OKLCH steps, all at least 4.7:1 on the paper);
   --m is the mirrored colour, so while the words swap the colours flow across into each other. */
const BLEND: Record<number, string[]> = {
  8: ["#9e4330", "#964b18", "#8b5300", "#7d5a00", "#6e610f", "#5d6625", "#4d6937", "#3f6a47"],
  6: ["#9e4330", "#924e0c", "#805900", "#6b6214", "#546830", "#3f6a47"],
};
const letters = (w: string, cls: string) => {
  const c = BLEND[w.length];
  return [...w].map((ch, i) => `<span class="${cls}" style="--i:${i};--k:${c[i]};--m:${c[c.length - 1 - i]}">${ch}</span>`).join("");
};
const FIZZ = [
  ["4%", ".22em", "var(--tomato)", ".85s", "-.1em"], ["18%", ".16em", "var(--sunflower)", ".95s", ".15em"], ["32%", ".26em", "var(--lavender)", "1s", "-.05em"],
  ["48%", ".18em", "var(--apricot)", "1.08s", ".2em"], ["62%", ".24em", "var(--sage)", "1.15s", "-.15em"], ["78%", ".15em", "var(--cobalt)", "1.22s", ".1em"],
  ["90%", ".2em", "var(--pink)", "1.3s", "-.08em"],
].map(([x, sz, c, d, dx]) => `<i class="fz" style="--x:${x};--s:${sz};--c:${c};--d:${d};--dx:${dx}"></i>`).join("");
const BRAND = `<a class="brand play" href="/" aria-label="happy holidays, happy living"><span aria-hidden="true">happy <span class="morph"><span class="w-hol">${letters("holidays", "lh")}</span><span class="w-liv">${letters("living", "ll")}<span class="dot2"></span></span>${FIZZ}</span></span></a>`;
const BRAND_JS = `(function(){var b=document.querySelector(".brand");if(!b||!window.matchMedia||!matchMedia("(prefers-reduced-motion: no-preference)").matches)return;var busy=true,t=setTimeout(function(){busy=false},2700),seen=true;function play(){if(busy)return;busy=true;b.classList.remove("play");void b.offsetWidth;b.classList.add("play");clearTimeout(t);t=setTimeout(function(){busy=false},2700)}b.addEventListener("mouseenter",play);b.addEventListener("click",function(e){if(location.pathname==="/"){e.preventDefault();play()}});if("IntersectionObserver"in window)new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!seen)play();seen=e.isIntersecting})}).observe(b)})();`;

const topBar = (opts: { back?: boolean; authed?: boolean; langs?: boolean } = {}) => `<div class="wrap"><nav class="top">
  ${opts.back ? `<span class="nav-l"><a href="/">← All holiday cards</a><a href="/#about">About</a></span>` : `${BRAND}`}
  <span class="nav-r">${opts.langs ? LANG_PICKER : ""}${opts.authed === false ? "" : `<a class="close" href="/logout">${tr("Close cards", "Cerrar tarjetas", "カードを閉じる")}</a>`}</span>
</nav></div>`;

/** Text in English, with its Spanish and Japanese for the hub's language picker (HUB_LANG_JS swaps it). */
const tr = (en: string, es: string, ja: string) =>
  `<span data-en="${esc(en)}" data-es="${esc(es)}" data-ja="${esc(ja)}">${esc(en)}</span>`;
const LANG_PICKER = `<span class="langs" role="group" aria-label="Language / Idioma / 言語"><button type="button" data-lang="en" aria-pressed="true">EN</button><button type="button" data-lang="es" aria-pressed="false">ES</button><button type="button" data-lang="ja" aria-pressed="false" lang="ja">JA</button></span>`;
/** Same storage key as the 2026 card, so a language picked here carries into the card. */
/** Lines the hub footnote's right edge up with the end of the subtitle's last line: on load, when fonts arrive, on resize and when the language changes. */
const FINE_JS = `(function(){var p=document.querySelector(".intro .sub");if(!p)return;var s=p.querySelector("span[data-en]"),f=p.querySelector(".fine");if(!s||!f)return;function w(n){var r=document.createRange();r.selectNodeContents(n);return r}var h=document.querySelector(".intro h1"),by=h&&h.querySelector(".by"),dot=h&&h.querySelector(".dot2");function byFit(){if(!by||!dot)return;by.classList.remove("alone");if(by.getBoundingClientRect().top>dot.getBoundingClientRect().bottom-2)by.classList.add("alone")}function fit(){byFit();var rs=w(s).getClientRects();if(!rs.length)return;var last=rs[rs.length-1],pr=f.getBoundingClientRect(),fw=w(f).getBoundingClientRect().width;f.style.paddingRight=Math.max(0,Math.min(pr.right-last.right,pr.width-fw))+"px"}fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);addEventListener("resize",fit);new MutationObserver(fit).observe(s,{childList:true,characterData:true,subtree:true});if(h)new MutationObserver(fit).observe(h,{childList:true,characterData:true,subtree:true})})();`;
const HUB_LANG_JS = `(function(){var K="card2026-lang",L="en";try{L=localStorage.getItem(K)||(navigator.language||"").slice(0,2).toLowerCase()}catch(e){}var q=/[?&]lang=(en|es|ja)\\b/i.exec(location.search);if(q)L=q[1].toLowerCase();if(!/^(en|es|ja)$/.test(L))L="en";function set(l,save){L=l;document.documentElement.lang=l;document.querySelectorAll("[data-en]").forEach(function(e){e.textContent=e.getAttribute("data-"+l)});document.querySelectorAll(".langs button").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-lang")===l))});if(save)try{localStorage.setItem(K,l)}catch(e){}}document.querySelectorAll(".langs button").forEach(function(b){b.addEventListener("click",function(){set(b.getAttribute("data-lang"),true)})});if(L!=="en")set(L,false)})();`;

/** A hand-drawn wave in the six card colours, so the sign-off doesn't repeat the colour bars above it. */
const SQUIGGLE_STOPS = STRIPE.map((c, i) =>
  [i, i + 1].map((n) => `<stop offset="${(n / STRIPE.length).toFixed(3)}" style="stop-color:var(--${c})"/>`).join(""),
).join("");
const SQUIGGLE = `<svg class="squiggle" viewBox="0 0 132 12" width="132" height="12" aria-hidden="true" focusable="false"><defs><linearGradient id="sq-c" gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="126" y2="0">${SQUIGGLE_STOPS}</linearGradient></defs><path d="M6 6q5 -5 10 0${"t10 0".repeat(11)}" fill="none" stroke="url(#sq-c)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const footer = `<footer class="foot">${SQUIGGLE}${tr("with love, Travis (& Mijael)", "con amor, Travis (y Mijael)", "愛をこめて、Travis（& Mijael）")}<small class="copy">© 2026 Travis Zane</small></footer>`;

// ── Gate ──────────────────────────────────────────────────────────────────────

export interface GateOptions {
  origin: string;
  path: string;
  next: string;
  card?: Card;
  ogCard?: Card;
  error?: "wrong" | "locked" | "setup";
  lockedMinutes?: number;
}

const GATE_CSS = `
main.gate{flex:1;display:flex;align-items:center;justify-content:center;padding:40px 18px 20px}
.gate .back{position:absolute;top:18px;left:22px;display:flex;gap:18px}.gate .back a{color:var(--ink-soft);text-decoration:none;font-weight:600;font-size:15px}.gate .back a:hover{color:var(--ink);text-decoration:underline}
main.gate{position:relative;padding-top:64px}
.door{width:100%;max-width:460px}
.door .sheet{padding:38px 34px 32px;text-align:center}
.hello{margin:0 0 12px;font-weight:600;font-size:15px;color:var(--ink-soft);letter-spacing:.01em}
.door h1{font-size:clamp(34px,8vw,44px);margin:0}
.door p.lede{margin:14px 0 24px;color:var(--ink-soft)}
.door label{display:block;text-align:left;font-weight:600;font-size:14px;margin-bottom:6px}
.door input{width:100%;padding:13px 16px;font:inherit;color:var(--ink);background:#fff;border:1.5px solid var(--line);border-radius:10px;outline:none}
.door input:focus{border-color:var(--ink);box-shadow:0 0 0 4px rgba(var(--shadow),.08)}
.door .btn{width:100%;margin-top:14px}
.door .btn:disabled,.door input:disabled{opacity:.5;cursor:not-allowed}
.err{margin:14px 0 0;color:var(--accent);font-weight:600;font-size:15px}
`;

export function renderGatePage(o: GateOptions): string {
  const og = o.card ?? o.ogCard;
  const title = ogTitle(o.card);
  const desc =
    o.card?.description ??
    `Every year ${CARD_FROM} make a holiday card. This is where they all live.`;
  const locked = o.error === "locked";
  const msg =
    o.error === "wrong"
      ? "Hmm, that's not it. Try again?"
      : locked
        ? `Too many tries. Take a breather and try again in ${o.lockedMinutes ?? 10} minute${o.lockedMinutes === 1 ? "" : "s"}.`
        : o.error === "setup"
          ? "The cards aren't open yet. Check back soon."
          : "";
  return shell({
    title,
    origin: o.origin,
    path: o.path,
    description: desc,
    ogImage: og?.ogImage,
    extraCss: GATE_CSS,
    body: `<main class="gate">
  <span class="back"><a href="/">← All holiday cards</a><a href="/#about">About</a></span>
  <div class="door">
    ${THINGS}
    <form class="sheet" method="post" action="/login">
      <p class="hello">hi there! <span lang="es">hola!</span> <span lang="ja">やっほー!</span> <span lang="zh">你好呀!</span></p>
      <h1>Travis &amp; Mijael’s Holiday Cards</h1>
      <p class="lede">These cards are for friends and family. Please enter the password.</p>
      <input type="hidden" name="next" value="${esc(o.next)}">
      <label for="pw">Password</label>
      <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus maxlength="200"${locked ? " disabled" : ""}>
      <button class="btn" type="submit"${locked ? " disabled" : ""}>Open the card!</button>
      ${msg ? `<p class="err" role="alert">${esc(msg)}</p>` : ""}
    </form>
  </div>
</main>
${footer}`,
  });
}

// ── Hub ───────────────────────────────────────────────────────────────────────

const HUB_CSS = `
.intro{padding:34px 0 34px;max-width:680px}
.intro h1{font-size:clamp(44px,8vw,76px)}
.by{font:500 12px/1 Figtree,sans-serif;letter-spacing:.02em;color:var(--ink-soft);text-decoration:none;margin-left:10px;white-space:nowrap;vertical-align:.35em}.by:hover{color:var(--ink);text-decoration:underline}
.intro{max-width:none}
.intro h1{max-width:680px}
/* when "by Travis Zane" doesn't fit after the title, it sits flush left right under it (FINE_JS adds .alone) */
.intro .by.alone{display:block;width:max-content;margin:12px 0 0;vertical-align:0;line-height:1.2}
/* the subtitle uses the full width (one line on desktop and tablets) and balances its lines when it has to wrap, so no word sits alone */
.intro p{margin:14px 0 0;font-size:19px;color:var(--ink-soft);text-wrap:balance}
/* the footnote goes under the subtitle and ends where the subtitle's last line ends (FINE_JS measures it) */
.intro .fine{display:block;text-align:right;margin-top:2px;font-size:12px;line-height:1.4;letter-spacing:.01em;opacity:.85;white-space:nowrap}
.hub-things{max-width:560px;margin:0 0 40px}
.grid{list-style:none;margin:0;padding:0;display:grid;gap:36px 28px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.grid a{display:block;color:inherit;text-decoration:none}
.photo{padding:14px 14px 0}
.photo .img{aspect-ratio:4/5;background:var(--paper-2);display:flex;align-items:center;justify-content:center;overflow:hidden}
.photo img{max-width:100%;max-height:100%;display:block}
.photo .stripe{margin:14px -14px 0;height:8px}
.grid a:hover .photo{transform:translateY(-4px) rotate(-.6deg)}
.year{margin:16px 0 0;font-family:Gloock,Georgia,serif;font-size:36px;line-height:1}
.note{margin:6px 0 0;color:var(--ink-soft)}
.photo.og .img{aspect-ratio:1200/630}
.lock{display:flex;align-items:center;gap:6px;margin:8px 0 0;font-size:14px;font-weight:600;color:var(--ink-soft)}
.about-glow{position:relative;margin:72px 0 0}
.about-glow::before{content:"";position:absolute;inset:-26px;z-index:0;border-radius:44px;pointer-events:none;opacity:.85;filter:blur(30px);
background:radial-gradient(40% 55% at 6% 18%,var(--sage),transparent 70%),radial-gradient(38% 60% at 32% 100%,var(--apricot),transparent 70%),radial-gradient(42% 55% at 62% 0%,var(--lavender),transparent 70%),radial-gradient(36% 60% at 96% 30%,var(--sunflower),transparent 70%),radial-gradient(40% 60% at 88% 100%,var(--pink),transparent 70%),radial-gradient(34% 50% at 0% 92%,var(--cobalt),transparent 70%);
background-size:140% 140%;animation:haze 26s ease-in-out infinite alternate}
@keyframes haze{0%{background-position:0% 0%;transform:scale(1)}50%{background-position:60% 40%;transform:scale(1.015)}100%{background-position:100% 100%;transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.about-glow::before{animation:none}}
html,body{overflow-x:clip}
.about{position:relative;z-index:1;margin:0;padding:28px 30px 30px}
.about h2{font-size:clamp(32px,5vw,44px);margin:0 0 12px}
.about p{margin:0 0 14px;font-size:18px;line-height:1.6}
.about .ps{margin:0;color:var(--ink-soft);font-size:16px}
@media (max-width:600px){.about{padding:22px 20px 24px}.about-glow{margin-top:56px}.about-glow::before{inset:-16px;filter:blur(18px)}.about p{font-size:17px}}
.make{margin:56px 0 0;padding:28px 30px 30px}
.make h2{font-size:clamp(32px,5vw,44px);margin:0 0 10px}
.make .credit{max-width:620px;margin:0 0 24px;color:var(--ink-soft)}
.kits{display:grid;gap:22px}
@media (min-width:760px){.kits{grid-template-columns:repeat(2,minmax(0,1fr))}}
.kit{position:relative;border-radius:24px;padding:1.5px;background:linear-gradient(135deg,var(--c1),var(--c2) 50%,var(--c3));box-shadow:0 18px 40px -22px color-mix(in srgb,var(--c2) 85%,transparent),0 6px 18px -10px color-mix(in srgb,var(--c1) 70%,transparent)}
.kit-in{position:relative;overflow:hidden;border-radius:22.5px;padding:22px 24px 24px;background:radial-gradient(70% 90% at 0% 0%,color-mix(in srgb,var(--c1) 30%,transparent),transparent 70%),radial-gradient(60% 90% at 100% 100%,color-mix(in srgb,var(--c3) 30%,transparent),transparent 70%),linear-gradient(135deg,color-mix(in srgb,var(--card) 78%,transparent),color-mix(in srgb,var(--c2) 16%,var(--card)));-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),inset 0 -1px 0 rgba(255,255,255,.25)}
.kit-in::after{content:"";position:absolute;inset:0 0 auto;height:46%;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.45),rgba(255,255,255,0))}
.kit-in>*{position:relative;z-index:1}
.kit-year{display:inline-block;margin:0 0 10px;padding:5px 12px 4px;border-radius:999px;background:rgba(255,255,255,.6);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c2) 55%,transparent);font:400 18px/1 Gloock,serif;color:var(--ink)}
.kit .which{max-width:620px;margin:0 0 18px;font-weight:600}
.kit .dl{display:flex;flex-wrap:wrap;gap:12px}
@media (max-width:600px){.kit-in{padding:18px 18px 20px}}
@media (max-width:600px){.make{margin-top:44px;padding:22px 20px 24px}}
`;

/** About the cards, in Travis's words (shown on the hub, which is public). */
const ABOUT = [
  "Holiday cards are a tradition that I saw my mom, her friends, and our family exchange ever since I was a kid. I loved getting to peek into the lives of the relatives we saw every now and then, placing the faces of my cousins and aunts in little collages, and watching the inside of our front door become a tapestry of letters from people around the country (and sometimes the globe!). In a world where everything is fast, shared on social media, and updated on the daily, there is something precious and lasting about creating a card meant solely for the people in your life, and doing so once a year. So...This is me carrying on the torch! However, since I am obsessive over the things I create, I wanted to make each holiday card a little art project for myself, combining the things I love most: sometimes print, sometimes design, sometimes video, sometimes code, sometimes (insert a new passion or hobby). Every year will be different!",
];
const ABOUT_PS = "P.S. The password is global for all cards, so feel free to view the ones from previous years as well.";
const ABOUT_ES = [
  "Las tarjetas navideñas son una tradición que vi a mi mamá, a sus amigas y a nuestra familia intercambiar desde que era niño. Me encantaba asomarme a la vida de los parientes que veíamos de vez en cuando, acomodar las caras de mis primos y tías en pequeños collages, y ver cómo el interior de nuestra puerta se convertía en un tapiz de cartas de gente de todo el país (¡y a veces del mundo!). En un mundo donde todo es rápido, se comparte en redes sociales y se actualiza a diario, hay algo precioso y duradero en crear una tarjeta pensada solo para las personas de tu vida, y hacerlo una vez al año. Así que... ¡aquí estoy, llevando la antorcha! Pero como me obsesiono con las cosas que creo, quise que cada tarjeta navideña fuera un pequeño proyecto de arte para mí, combinando lo que más me gusta: a veces impresión, a veces diseño, a veces video, a veces código, a veces (inserta aquí una nueva pasión o pasatiempo). ¡Cada año será distinto!",
];
const ABOUT_PS_ES = "P.D. La contraseña es la misma para todas las tarjetas, así que siéntanse libres de ver también las de años anteriores.";
const ABOUT_JA = [
  "ホリデーカードは、子どものころから母や母の友だち、そして家族が送り合っているのを見てきた伝統です。ときどきしか会えない親戚の暮らしをのぞいたり、いとこやおばさんたちの顔を小さなコラージュにしたり、玄関のドアの内側が国じゅう（ときには世界じゅう！）から届いた手紙でタペストリーのようになっていくのを眺めたりするのが大好きでした。なんでも速くて、SNSでシェアされて、毎日更新される世の中で、自分の大切な人たちのためだけに年に一度カードを作ることには、かけがえのない、長く残るものがあると思います。というわけで……これは、僕がそのバトンを受け継ぐ試みです！ ただ、作るものにはとことんこだわってしまうので、毎年のホリデーカードを自分のための小さなアートプロジェクトにすることにしました。好きなものを組み合わせて、あるときは印刷、あるときはデザイン、あるときは映像、あるときはコード、あるときは（新しい情熱や趣味をここに）。毎年ちがうものになります！",
];
const ABOUT_PS_JA = "P.S. パスワードはすべてのカード共通なので、過去のカードもぜひ見てみてね。";
type Palette = (typeof STRIPE)[number] | "pink" | "mint" | "holly";
/**
 * One downloadable card template per year, newest first; each shows as its own glass "kit" under
 * "Make your own", two to a row on wide screens. To add a year (2027, 2028…): put its template in
 * card-templates/<year>/ (README.md + holiday-card/), add an entry here and pick three rim colours.
 * Its sample card is served at /template/<year>/ and its zip at templateZipPath(year).
 */
export type TemplateKit = { year: number; what: [en: string, es: string, ja: string]; colors: [Palette, Palette, Palette] };
export const TEMPLATES: TemplateKit[] = [
  {
    year: 2026,
    what: [
      "A digital letter with interactive highlights and a full media gallery.",
      "Una carta digital con destacados interactivos y una galería multimedia completa.",
      "インタラクティブなハイライトと、写真や動画のギャラリー付きのデジタルレター。",
    ],
    colors: ["sage", "lavender", "apricot"],
  },
];
/** File name of a year's template download (also its R2 key under template/<year>/). */
export const templateZipName = (year: number | string) => `holiday-card-template-${year}.zip`;
export const templateSamplePath = (year: number | string) => `/template/${year}/`;
export const templateZipPath = (year: number | string) => `/template/${year}/${templateZipName(year)}`;
const kitHtml = (k: TemplateKit) => `<article class="kit" style="--c1:var(--${k.colors[0]});--c2:var(--${k.colors[1]});--c3:var(--${k.colors[2]})" aria-label="${k.year} card template"><div class="kit-in">
      <p class="kit-year">${k.year}</p>
      <p class="which">${tr(...k.what)}</p>
      <div class="dl"><a class="btn" href="${templateSamplePath(k.year)}">${tr("Sample Card", "Tarjeta de ejemplo", "サンプルカード")}</a><a class="btn" href="${templateZipPath(k.year)}" download>${tr(`↓ Download the ${k.year} template`, `↓ Descargar la plantilla ${k.year}`, `↓ ${k.year}年のテンプレートをダウンロード`)}</a></div>
    </div></article>`;
/**
 * Make your own: one glass kit per year's public template (sample card at /template/<year>/, zip
 * download), served by serveTemplate in worker.ts from R2 template/<year>/. Needs no password.
 */
const MAKE_YOUR_OWN = `<section class="make sheet" id="make" aria-labelledby="make-h">
    <h2 id="make-h">${tr("Make your own", "Haz la tuya", "自分で作ろう")}<span class="dot2" role="img" aria-label="."></span></h2>
    <p class="credit">${tr("I design each card myself and publish the process and/or code behind every one so that anyone can create their own version to send to their family and friends. Feel free to create your own holiday cards based on my templates, evolve them into something of your own, and implement them into your own website. It's all free and open-source! ☺", "Diseño cada tarjeta yo mismo y publico el proceso o el código detrás de cada una para que cualquiera pueda crear su propia versión y enviarla a su familia y amigos. Siéntete libre de crear tus propias tarjetas navideñas a partir de mis plantillas, transformarlas en algo tuyo e integrarlas en tu propio sitio web. ¡Todo es gratis y de código abierto! ☺", "カードは毎年ぜんぶ自分でデザインしていて、だれでも自分のバージョンを作って家族や友だちに送れるように、それぞれの作り方やコードを公開しています。僕のテンプレートをもとに自分のホリデーカードを作ったり、自分らしくアレンジしたり、自分のサイトに組みこんだりしてください。すべて無料のオープンソースです！☺")}</p>
    <div class="kits">${TEMPLATES.map(kitHtml).join("")}</div>
  </section>`;
/** Spanish and Japanese for each card's one-line description (cards.json holds the English). */
const DESC_I18N: Record<string, [string, string]> = {
  "2026": ["Una carta probablemente demasiado larga, con texto interactivo y contenido multimedia dinámico.", "たぶん長すぎる手紙。インタラクティブなテキストと、動く写真や動画付き。"],
  "2025": ["Un pequeño zine impreso que enviamos por correo a familia y amigos (con la opción, siempre vigente, de reimprimirlo y doblarlo tú mismo).", "家族や友達に郵送した小さなプリントZINE（いつでも印刷し直して自分で折れるオプション付き）。"],
};
const desc = (c: Card) => {
  const t = DESC_I18N[String(c.year)];
  return t ? tr(c.description, t[0], t[1]) : esc(c.description);
};

/**
 * The hub is public: anyone can see which cards exist and read the About section.
 * Opening a card asks for the password (one password and one sign-in for every card).
 * Logged out, the tiles show each card's public social image, never the gated cover.
 */
export function renderHubPage(o: { origin: string; cards: Card[]; authed: boolean; v?: string }): string {
  // public pictures carry the deployed version, so a new social image shows right after `card-deploy` instead of an hour later from browser caches
  const ogSrc = (src?: string) => (src && o.v ? `${src}?v=${encodeURIComponent(o.v.slice(0, 8))}` : src);
  const items = o.cards
    .map(
      (c) => `<li><a href="/${c.year}">
    <div class="photo sheet lift${o.authed ? "" : " og"}"><div class="img"><img src="${o.authed ? coverThumb(c.year) : esc(ogSrc(c.ogImage) ?? "")}" alt="Cover of our ${c.year} card" loading="lazy"></div><div class="stripe" aria-hidden="true">${STRIPE.map(() => "<i></i>").join("")}</div></div>
    <p class="year">${c.year}<span class="dot2" role="img" aria-label="."></span></p>
    <p class="note">${desc(c)}</p>${o.authed ? "" : `
    <p class="lock">${LOCK}${tr("Password required", "Requiere contraseña", "パスワード必須")}</p>`}
  </a></li>`,
    )
    .join("\n");
  return shell({
    title: ogTitle(),
    origin: o.origin,
    path: "/",
    description: `Every year ${CARD_FROM} make a holiday card.`,
    ogImage: o.cards[0]?.ogImage,
    extraCss: HUB_CSS,
    script: HUB_LANG_JS + BRAND_JS + FINE_JS,
    body: `${topBar({ authed: o.authed, langs: true })}
<main class="wrap">
  <header class="intro">
    <h1>${tr("Travis & Mijael’s", "Las tarjetas navideñas", "TravisとMijaelの")}<br>${tr("Holiday Cards", "de Travis y Mijael", "ホリデーカード")}<span class="dot2" role="img" aria-label="."></span><a class="by" href="https://traviszane.com" target="_blank" rel="noopener">${tr("by Travis Zane", "por Travis Zane", "Travis Zane作")}</a></h1>
    <p class="sub">${tr("Every year Travis (& Mijael...)* create a custom holiday card. Read them at your leisure!", "Cada año, Travis (y Mijael...)* crea una tarjeta navideña hecha a mano. ¡Léanlas con calma!", "毎年Travis（& Mijael…）*がオリジナルのホリデーカードを作っています。ゆっくり読んでね！")} <small class="fine">${tr("*If any physical labor is involved", "*Si hay que hacer algún trabajo físico", "*体を動かす作業があるときだけ")}</small></p>
  </header>
  <div class="hub-things">${THINGS}</div>
  <ul class="grid">${items}</ul>
  <div class="about-glow"><section class="about sheet" id="about" aria-labelledby="about-h">
    <h2 id="about-h">${tr("About", "Acerca de", "このサイトについて")}<span class="dot2" role="img" aria-label="."></span></h2>
    ${ABOUT.map((p, i) => `<p>${tr(p, ABOUT_ES[i]!, ABOUT_JA[i]!)}</p>`).join("\n    ")}
    <p class="ps">${tr(ABOUT_PS, ABOUT_PS_ES, ABOUT_PS_JA)}</p>
  </section></div>
  ${MAKE_YOUR_OWN}
</main>
${footer}`,
  });
}

const LOCK = `<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><rect x="3" y="7" width="10" height="7.5" rx="1.6" fill="currentColor" stroke="none"/><path d="M5.2 7V5.2a2.8 2.8 0 0 1 5.6 0V7"/></svg>`;

// ── Zine card page ────────────────────────────────────────────────────────────

const CARD_CSS = `
.head{padding:22px 0 26px}
.head h1{font-size:clamp(36px,6vw,58px)}
.head p{margin:8px 0 0;color:var(--ink-soft);font-size:18px}
.viewer{--h:min(calc(100vh - 290px),calc((100vw - 190px) / var(--n,1) / var(--r)));user-select:none}
.bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-bottom:16px}
.where{margin:0;font-weight:700}.where span{font-weight:400;color:var(--ink-soft)}
.tools{display:flex;gap:10px;align-items:center}
.langs{display:inline-flex;padding:3px;border-radius:999px;background:var(--paper-2);border:1px solid var(--line)}
.langs button{border:0;background:none;color:var(--ink-soft);font:600 14px/1 Figtree,sans-serif;padding:9px 0;min-width:48px;text-align:center;border-radius:999px;cursor:pointer}
.langs button[data-lang=ja]{padding-right:6px}
.langs button[aria-pressed=true]{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(var(--shadow),.18)}
.stage{display:flex;align-items:center;justify-content:center;gap:18px}
.book{display:flex;filter:drop-shadow(0 22px 26px rgba(var(--shadow),.28))}
.book.spread{--n:2}
.page{position:relative;margin:0;height:var(--h);aspect-ratio:var(--r);background:var(--paper-2);overflow:hidden}
.viewer{--n:1}.viewer:has(.spread){--n:2}
.page img{display:block;width:100%;height:100%;object-fit:contain}
.page.left::after,.page.right::after{content:"";position:absolute;top:0;bottom:0;width:26px;pointer-events:none}
.page.left::after{right:0;background:linear-gradient(to left,rgba(0,0,0,.16),transparent)}
.page.right::after{left:0;background:linear-gradient(to right,rgba(0,0,0,.16),transparent)}
.under{display:none;margin-top:16px;justify-content:center;align-items:center;gap:18px;color:var(--ink-soft)}
.hint{text-align:center;margin:14px 0 0;color:var(--ink-soft)}
.viewer:fullscreen{background:var(--paper);display:flex;flex-direction:column;justify-content:center;padding:20px;--h:min(calc(100vh - 110px),calc((100vw - 190px) / var(--n,1) / var(--r)))}
@media (max-width:767px){
  .viewer{--h:min(66vh,calc((100vw - 44px) / var(--r)))}
  .viewer:fullscreen{--h:min(calc(100vh - 150px),calc((100vw - 44px) / var(--r)))}
  .stage .side{display:none}.under{display:flex}.hint{display:none}
}
.print{margin-top:84px}
.print h2{font-size:clamp(30px,5vw,44px)}
.print .lede{max-width:620px;color:var(--ink-soft);margin:10px 0 22px}
.dl{display:flex;flex-wrap:wrap;gap:12px}
.steps{list-style:none;margin:40px 0 0;padding:0;display:grid;gap:22px;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));counter-reset:s}
.steps li{background:var(--card);background-image:${TEXTURE};border-radius:6px;padding:18px 20px 22px;box-shadow:0 1px 2px rgba(var(--shadow),.08)}
.steps .art{background:var(--paper-2);border-radius:4px;padding:10px;margin-bottom:14px;color:var(--ink)}
.steps .n{margin:0}
.steps h3{font-size:24px;margin:4px 0 6px}
.steps p{margin:0;color:var(--ink-soft);font-size:16px}
noscript .pages{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}
noscript img{width:100%}
`;

// Fold-guide drawings (120×80). Lines use currentColor; accents use the accent red.
const sheet = (x = 10, y = 10, w = 100, h = 60) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>`;
const dash = (x1: number, y1: number, x2: number, y2: number, accent = false) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="1.3" stroke-dasharray="3 3" ${accent ? 'stroke="var(--accent)"' : 'stroke="currentColor" opacity=".45"'}/>`;
const arrow = (d: string) =>
  `<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="1.6" stroke-linecap="round" marker-end="url(#fa)"/>`;
const svg = (label: string, inner: string) =>
  `<svg viewBox="0 0 120 80" role="img" aria-label="${esc(label)}" width="100%"><defs><marker id="fa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="var(--accent)"/></marker></defs>${inner}</svg>`;

/** Spanish words for the "Print & fold your own" section, shown when the viewer is set to ES. */
const STEPS_ES: { title: string; body: string }[] = [
  { title: "Imprímelo", body: "Imprime por un solo lado al 100 % / tamaño real, en horizontal. Verás 8 paneles: 4 a lo ancho y 2 a lo alto, con la fila de arriba de cabeza." },
  { title: "Dóblalo a lo largo", body: "Dóblalo a la mitad a lo largo (el borde de arriba con el de abajo), marca bien el doblez y desdóblalo." },
  { title: "Dóblalo a lo ancho, dos veces", body: "Dóblalo a la mitad a lo ancho y luego otra vez a la mitad. Marca bien los dos dobleces y desdóblalo por completo." },
  { title: "Corta el centro", body: "Vuelve a doblarlo a la mitad a lo ancho. Desde el borde doblado, corta por el doblez del centro y detente en la siguiente línea de doblez (un panel hacia adentro)." },
  { title: "Empuja hasta formar una cruz", body: "Ábrelo, dóblalo otra vez a lo largo y empuja los dos extremos hacia el centro para que la abertura forme una cruz (+)." },
  { title: "Aplánalo en un librito", body: "Dobla las páginas hasta formar un librito con la portada al frente. Marca bien el lomo y listo." },
];
const PRINT_NAME_ES: Record<CardLang, string> = { en: "Inglés", es: "Español" };

const STEPS: { title: string; body: string; art: string }[] = [
  {
    title: "Print it",
    body: "Print single-sided at 100% / Actual size, landscape. You'll get 8 panels: 4 across, 2 down, with the top row upside down.",
    art: svg(
      "A landscape sheet with 4 by 2 panels; the cover is bottom right",
      `${sheet()}${dash(35, 10, 35, 70)}${dash(60, 10, 60, 70)}${dash(85, 10, 85, 70)}${dash(10, 40, 110, 40)}<rect x="86.5" y="41.5" width="22" height="27" fill="var(--sunflower)" opacity=".35"/><text x="97.5" y="58" text-anchor="middle" font-size="7" fill="var(--accent)">★</text><text x="60" y="78" text-anchor="middle" font-size="6.5" fill="currentColor" font-family="Figtree,sans-serif">100%</text>`,
    ),
  },
  {
    title: "Fold the long way",
    body: "Fold it in half the long way (top edge to bottom edge), crease well, then unfold.",
    art: svg(
      "Fold the sheet in half along its long middle",
      `${sheet()}${dash(10, 40, 110, 40, true)}${arrow("M 60 14 C 72 20, 72 30, 60 36")}`,
    ),
  },
  {
    title: "Fold the short way, twice",
    body: "Fold it in half the short way, then in half again. Crease both folds, then unfold flat.",
    art: svg(
      "Fold left to right, then in half again",
      `${sheet()}${dash(60, 10, 60, 70, true)}${dash(35, 10, 35, 70, true)}${dash(85, 10, 85, 70, true)}${arrow("M 20 25 C 30 12, 48 12, 56 22")}${arrow("M 96 25 C 92 16, 82 16, 76 22")}`,
    ),
  },
  {
    title: "Snip the middle",
    body: "Fold it in half the short way again. Starting at the folded edge, cut along the center crease, stopping at the next fold line (one panel in).",
    art: svg(
      "Folded in half; cut from the fold along the center crease for one panel",
      `${sheet(35, 10, 50, 60)}${dash(60, 10, 60, 70)}${dash(35, 40, 85, 40)}<line x1="35" y1="10" x2="35" y2="70" stroke="currentColor" stroke-width="3"/><line x1="35" y1="40" x2="60" y2="40" stroke="var(--accent)" stroke-width="2.2"/><text x="47" y="36" text-anchor="middle" font-size="8" fill="currentColor">✂</text><text x="29" y="44" text-anchor="end" font-size="6" fill="currentColor" font-family="Figtree,sans-serif">fold</text>`,
    ),
  },
  {
    title: "Push into a cross",
    body: "Open it up, fold it the long way again, then push the two ends toward the center so the slit opens into a cross (+).",
    art: svg(
      "Folded long way, ends pushed to the center so the slit opens into a cross",
      `<rect x="10" y="32" width="100" height="16" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/><path d="M 48 32 L 60 18 L 72 32 M 48 48 L 60 62 L 72 48" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/>${arrow("M 4 40 L 28 40")}${arrow("M 116 40 L 92 40")}`,
    ),
  },
  {
    title: "Flatten into a booklet",
    body: "Fold the pages around into a little booklet with “happy holidays” on the front. Crease the spine and you're done.",
    art: svg(
      "A finished little booklet",
      `<rect x="45" y="12" width="34" height="54" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/><rect x="41" y="14" width="34" height="54" rx="2" fill="var(--card)" stroke="currentColor" stroke-width="1.5"/><text x="58" y="37" text-anchor="middle" font-size="7" fill="var(--accent)" font-family="Gloock,serif">happy</text><text x="58" y="46" text-anchor="middle" font-size="7" fill="var(--accent)" font-family="Gloock,serif">holidays</text><circle cx="58" cy="56" r="3" fill="var(--sage)" opacity=".7"/>`,
    ),
  },
];

const pagePath = (year: number, lang: CardLang, n: number, v: string) =>
  `/files/${year}/pages/${lang}/${String(n).padStart(2, "0")}.webp?v=${encodeURIComponent(v)}`;

/**
 * Year links at the end of every card page, from the listed cards in src/data/cards.json:
 * the newer card on the left ("← 2027"), the older one on the right ("2025 →"). Zine pages get it
 * here; the Worker adds the same block to a site card's HTML (worker.ts), so a new year needs no
 * change to older cards.
 */
const YEAR_NAV_CSS = `.yr-nav{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;max-width:680px;margin:44px auto 6px;padding:0 20px;box-sizing:border-box;font:600 14px/1 Figtree,system-ui,-apple-system,sans-serif}.yr-nav a{display:inline-flex;align-items:center;gap:8px;padding:9px 16px;border-radius:999px;border:1.5px solid rgba(43,38,34,.16);background:rgba(252,246,235,.72);color:#2b2622;text-decoration:none;letter-spacing:.02em;transition:background-color .2s,border-color .2s}.yr-nav a:hover,.yr-nav a:focus-visible{background:#fcf6eb;border-color:rgba(43,38,34,.4);outline:none}.yr-nav .ar{color:#b5523b}`;
export function yearNav(year: number, all: Card[] = listedCards): string {
  const ys = all.map((c) => c.year);
  const newer = ys.filter((y) => y > year).sort((a, b) => a - b)[0];
  const older = ys.filter((y) => y < year).sort((a, b) => b - a)[0];
  if (newer === undefined && older === undefined) return "";
  const link = (y: number, inner: string) => `<a href="/${y}" aria-label="Holiday card ${y}">${inner}</a>`;
  const ar = (c: string) => `<span class="ar" aria-hidden="true">${c}</span>`;
  return `<nav class="yr-nav" aria-label="Other years">${newer !== undefined ? link(newer, `${ar("←")}${newer}`) : "<span></span>"}${older !== undefined ? link(older, `${older}${ar("→")}`) : "<span></span>"}</nav>`;
}
/** The nav with its own styles, for pages whose CSS we don't write (site cards). */
export const yearNavBlock = (year: number, all: Card[] = listedCards) => {
  const n = yearNav(year, all);
  return n ? `<style>${YEAR_NAV_CSS}</style>${n}` : "";
};

export function renderCardPage(o: { origin: string; card: Card; manifest: ZineManifest }): string {
  const { card, manifest: m } = o;
  const langs = card.languages.filter((l) => m.languages.includes(l));
  const data = {
    year: card.year,
    v: m.version,
    pageCount: m.pageCount,
    langs,
    names: Object.fromEntries(langs.map((l) => [l, LANG_NAME[l]])),
    text: m.text,
  };
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  const ratio = (m.width / m.height).toFixed(4);
  const prints = langs.filter((l) => card.print?.[l]);
  // English and Spanish side by side; the viewer shows the one that matches its EN/ES switch.
  const hasEs = langs.includes("es");
  const bi = (en: string, es: string) =>
    hasEs ? `<span data-l="en">${en}</span><span data-l="es" lang="es" hidden>${es}</span>` : en;
  return shell({
    title: ogTitle(card),
    origin: o.origin,
    path: `/${card.year}`,
    description: card.description,
    ogImage: card.ogImage,
    extraCss: CARD_CSS + YEAR_NAV_CSS,
    script: VIEWER_JS,
    body: `${topBar({ back: true })}
<main class="wrap">
  <header class="head">
    <h1>${esc(card.title)}<span class="dot2" role="img" aria-label="."></span></h1>
    <p>${esc(card.description)}</p>
  </header>

  <section class="viewer" data-zine style="--r:${ratio}" aria-label="${esc(card.title)}">
    <div class="bar">
      <p class="where" aria-live="polite">Front cover <span>· ${m.pageCount} pages</span></p>
      <div class="tools">
        ${langs.length > 1 ? `<div class="langs" role="group" aria-label="Language">${langs.map((l) => `<button type="button" data-lang="${l}" lang="${l}" aria-pressed="${l === langs[0]}">${l.toUpperCase()}</button>`).join("")}</div>` : ""}
        <button type="button" class="ghost" data-full aria-label="Full screen" title="Full screen">⤢</button>
      </div>
    </div>
    <div class="stage">
      <button type="button" class="ghost side" data-prev aria-label="Previous page" disabled>‹</button>
      <div class="book"><figure class="page"><img src="${pagePath(card.year, langs[0]!, 1, m.version)}" alt="${LANG_NAME[langs[0]!]}, page 1 of ${m.pageCount}"></figure></div>
      <button type="button" class="ghost side" data-next aria-label="Next page">›</button>
    </div>
    <div class="under"><button type="button" class="ghost" data-prev aria-label="Previous page" disabled>‹</button><span data-count>1 / ${m.pageCount}</span><button type="button" class="ghost" data-next aria-label="Next page">›</button></div>
    <p class="hint">${bi("Use ← → to turn the pages", "Usa ← → para pasar las páginas")}</p>
    <noscript><div class="pages">${Array.from({ length: m.pageCount }, (_, i) => `<img src="${pagePath(card.year, langs[0]!, i + 1, m.version)}" alt="Page ${i + 1}">`).join("")}</div></noscript>
  </section>
  <script type="application/json" id="zine-data">${json}</script>

  ${
    prints.length
      ? `<section class="print" aria-labelledby="pf">
    <p class="eyebrow" style="margin:0">${bi("Make your own", "Hazlo tú")}</p>
    <h2 id="pf">${bi("Print &amp; fold your own", "Imprime y dobla el tuyo")}</h2>
    <p class="lede">${bi("One sheet of paper, one snip, and you've got a pocket-sized copy. Download the print file, then follow the steps.", "Una hoja de papel, un corte y tendrás una copia de bolsillo. Descarga el archivo para imprimir y sigue los pasos.")}</p>
    <div class="dl">${prints.map((l) => `<a class="btn" href="${printPdf(card.year, l)}" download><span>↓ ${bi(PRINT_NAME[l], PRINT_NAME_ES[l])} · ${esc(card.print![l]!)}</span></a>`).join("")}</div>
    <ol class="steps">${STEPS.map((s, i) => `<li><div class="art">${s.art}</div><p class="n eyebrow">${bi(`Step ${i + 1}`, `Paso ${i + 1}`)}</p><h3>${bi(esc(s.title), esc(STEPS_ES[i]!.title))}</h3><p>${bi(esc(s.body), esc(STEPS_ES[i]!.body))}</p></li>`).join("")}</ol>
  </section>`
      : ""
  }
</main>
${yearNav(card.year)}
${footer}`,
  });
}
