/*
  The card's engine. You don't need to edit this file: everything you change is in my-card.js.
  It reads window.CARD (from my-card.js), builds the page, and runs the popups, gallery, viewer,
  language switch, font picker and little effects.
*/
(function () {
  "use strict";

  /* ---------- a mistake in my-card.js: say so on the page instead of showing a blank card ---------- */
  var CARD = window.CARD;
  if (!CARD || typeof CARD !== "object") {
    var e = window.__cardError;
    var box = document.createElement("div");
    box.className = "card-problem fatal";
    box.innerHTML = "<b>The card couldn't read my-card.js.</b> " +
      (e && e.line ? "There's a mistake on line " + e.line + " or just before it. " : "") +
      "It's usually a missing comma at the end of a line, or a quote mark that isn't closed. " +
      (e && e.msg ? '<span class="why">(' + String(e.msg).replace(/[<>&]/g, "") + ")</span>" : "");
    document.body.insertBefore(box, document.body.firstChild);
    return;
  }

  var problems = [];
  function problem(msg) { if (problems.indexOf(msg) < 0) problems.push(msg); showProblems(); }
  function showProblems() {
    var box = document.getElementById("card-problems");
    if (!box) { box = document.createElement("div"); box.id = "card-problems"; box.className = "card-problem"; document.body.insertBefore(box, document.body.firstChild); }
    box.innerHTML = "<b>Something on this card needs a look:</b><ul>" + problems.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>";
  }

  /* ---------- languages ---------- */
  var LANGS = (Array.isArray(CARD.languages) && CARD.languages.length ? CARD.languages : ["en"]).map(function (l) { return String(l).toLowerCase(); });
  var STR = {
    en: { hint: "Hover over the highlighted words or open the gallery", hintTouch: "Tap the highlighted words or open the gallery",
      gallery: "Gallery", back: "Back to the letter", photos: "Photos", all: "Everything", seeAll: "See all {n} →", look: "Take a look →",
      findIt: "Find it in the letter →", close: "Close", prev: "Previous", next: "Next", photo: "photo", photosN: "photos", video: "video", videos: "videos",
      photoN: "Photo {i} of {n}", videoN: "Video {i} of {n}", allMedia: "All photos and videos", show: "show picture", font: "Font", fontBtn: "Change the letter's font",
      language: "Language", ornaments: "Ornaments", graphics: "Graphics", play: "Play", pause: "Pause", soundOn: "Turn sound on", soundOff: "Turn sound off",
      showLinks: "Show links", showMenu: "Show language and gallery" },
    es: { hint: "Pasa el cursor sobre las palabras resaltadas o abre la galería", hintTouch: "Toca las palabras resaltadas o abre la galería",
      gallery: "Galería", back: "Volver a la carta", photos: "Fotos", all: "Todo", seeAll: "Ver las {n} →", look: "Echar un vistazo →",
      findIt: "Buscarlo en la carta →", close: "Cerrar", prev: "Anterior", next: "Siguiente", photo: "foto", photosN: "fotos", video: "video", videos: "videos",
      photoN: "Foto {i} de {n}", videoN: "Video {i} de {n}", allMedia: "Todas las fotos y videos", show: "ver foto", font: "Tipografía", fontBtn: "Cambiar la tipografía de la carta",
      language: "Idioma", ornaments: "Adornos", graphics: "Gráficos", play: "Reproducir", pause: "Pausar", soundOn: "Activar sonido", soundOff: "Silenciar",
      showLinks: "Mostrar enlaces", showMenu: "Mostrar idioma y galería" },
    ja: { hint: "ハイライトされた言葉にカーソルを合わせるか、ギャラリーを開いてね", hintTouch: "ハイライトされた言葉をタップするか、ギャラリーを開いてね",
      gallery: "ギャラリー", back: "手紙に戻る", photos: "写真", all: "すべて", seeAll: "{n}件すべて見る →", look: "見てみる →",
      findIt: "手紙の中で見る →", close: "閉じる", prev: "前へ", next: "次へ", photoCount: "写真{n}枚", photosCount: "写真{n}枚", videoCount: "動画{n}本", videosCount: "動画{n}本",
      photoN: "写真 {i} / {n}", videoN: "動画 {i} / {n}", allMedia: "すべての写真と動画", show: "写真を見る", font: "フォント", fontBtn: "手紙のフォントを変える",
      language: "言語", ornaments: "オーナメント", graphics: "イラスト", play: "再生", pause: "一時停止", soundOn: "音を出す", soundOff: "ミュート",
      showLinks: "リンクを表示", showMenu: "言語とギャラリーを表示" }
  };
  var BW = CARD.buttonWords || {};
  Object.keys(BW).forEach(function (l) { STR[l] = STR[l] || {}; Object.keys(BW[l] || {}).forEach(function (k) { STR[l][k] = BW[l][k]; }); });
  /* "3 photos", "1 video": languages that count differently (Japanese) set these four themselves */
  Object.keys(STR).forEach(function (l) {
    var x = STR[l], en = STR.en;
    if (!x.photoCount) x.photoCount = "{n} " + (x.photo || en.photo);
    if (!x.photosCount) x.photosCount = "{n} " + (x.photosN || en.photosN);
    if (!x.videoCount) x.videoCount = "{n} " + (x.video || en.video);
    if (!x.videosCount) x.videosCount = "{n} " + (x.videos || en.videos);
  });

  /* every card on the same website remembers its own choices */
  var KEY = "holidaycard:" + location.pathname + ":";
  function load(k) { try { return localStorage.getItem(KEY + k); } catch (err) { return null; } }
  function save(k, v) { try { localStorage.setItem(KEY + k, v); } catch (err) {} }

  var LANG = load("lang");
  if (LANGS.indexOf(LANG) < 0) {
    var nav = (navigator.language || "").toLowerCase();
    LANG = LANGS.filter(function (l) { return nav.indexOf(l) === 0; })[0] || LANGS[0];
  }
  /* a link that ends in ?lang=es (or #lang=es) opens the card in that language, and remembers it */
  var LINK_LANG = ((/[?&#]lang=([a-z]{2,3})\b/i.exec(location.search + location.hash) || [])[1] || "").toLowerCase();
  if (LANGS.indexOf(LINK_LANG) >= 0) { LANG = LINK_LANG; save("lang", LANG); }
  function t(k, v) { var x = (STR[LANG] && STR[LANG][k]) || STR.en[k] || ""; if (v) Object.keys(v).forEach(function (n) { x = x.replace("{" + n + "}", v[n]); }); return x; }
  /* a field can be the same in every language ("(Your Name)") or one per language ({ en: "Hi", es: "Hola" }) */
  function pick(v, lang) {
    if (v == null) return "";
    if (typeof v !== "object" || Array.isArray(v)) return v;
    lang = lang || LANG;
    if (v[lang] != null) return v[lang];
    if (v[LANGS[0]] != null) return v[LANGS[0]];
    for (var k in v) if (v[k] != null) return v[k];
    return "";
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]; }); }

  /* ---------- colours ---------- */
  var PALETTE = ["sage", "cobalt", "lavender", "apricot", "tomato", "sunflower", "pink", "hill", "mint", "moss", "bark"];
  var COL = CARD.colors || {};
  var VARS = { background: "--concrete", letterPaper: "--paper", ink: "--ink", softInk: "--soft", red: "--tomato", green: "--holly" };
  var rootStyle = document.documentElement.style;
  Object.keys(COL).forEach(function (k) {
    if (VARS[k]) rootStyle.setProperty(VARS[k], COL[k]);
    if (k === "red") rootStyle.setProperty("--tomato", COL[k]);
    if (PALETTE.indexOf(k) >= 0) rootStyle.setProperty("--" + k, COL[k]);
  });
  var INK = COL.ink || "#2b2622", PAPER = COL.letterPaper || "#fbf8f2";
  var DEFAULT_HEX = { sage: "#93a88c", cobalt: "#6f8fae", lavender: "#b3a3cc", apricot: "#cc8461", tomato: "#b5523b", sunflower: "#d1a646", pink: "#d29b95", hill: "#c7a46c", mint: "#a7b48f", moss: "#6f7d4f", bark: "#8f6c4a" };
  function hexOf(name) { return (name === "tomato" && COL.red) || COL[name] || DEFAULT_HEX[name] || (/^#|^rgb|^hsl/.test(name) ? name : ""); }
  /* a highlight colour can be a palette name ("cobalt") or any colour ("#ff7f50") */
  function colorVar(name) { name = name || "sunflower"; return DEFAULT_HEX[name] || COL[name] ? "var(--" + name + ")" : name; }
  /* dark highlight colours get white words when they fill in */
  function isDark(name) {
    var h = hexOf(name || "");
    var m = /^#([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(h); if (!m) return false;
    var x = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1];
    var r = parseInt(x.slice(0, 2), 16), g = parseInt(x.slice(2, 4), 16), b = parseInt(x.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.5;
  }

  /* ---------- fonts (any Google Fonts name works) ---------- */
  var FONTS = CARD.fonts || {};
  var HEAD = FONTS.headings || "Gloock";
  var LETTER_FONTS = (Array.isArray(FONTS.letter) ? FONTS.letter : [FONTS.letter || "Figtree"]).filter(Boolean);
  if (!LETTER_FONTS.length) LETTER_FONTS = ["Figtree"];
  function addFont(name, weights) {
    var fam = encodeURIComponent(name).replace(/%20/g, "+");
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=" + fam + (weights ? ":wght@" + (typeof weights === "string" ? weights : "400;500;600;700") : "") + "&display=swap";
    if (weights) link.onerror = function () { link.remove(); addFont(name, false); }; // a font with one weight only
    document.head.appendChild(link);
  }
  addFont(HEAD, false);
  LETTER_FONTS.forEach(function (f) { addFont(f, true); });
  function fontStack(f, fallback) { return '"' + String(f).replace(/["\\]/g, "") + '", ' + fallback; }
  /* Japanese: most Google fonts have no Japanese letters, so two Japanese fonts draw those */
  var JA = LANGS.indexOf("ja") >= 0;
  if (JA) { addFont("Zen Kaku Gothic New", "400;500;700"); addFont("Zen Old Mincho", "400;700"); }
  var SANS_FB = (JA ? '"Zen Kaku Gothic New", ' : "") + "system-ui, -apple-system, sans-serif";
  var SERIF_FB = (JA ? '"Zen Old Mincho", ' : "") + 'Georgia, "Times New Roman", serif';
  rootStyle.setProperty("--serif", fontStack(HEAD, SERIF_FB));
  var SANS = LETTER_FONTS[0];

  /* ---------- drawings ---------- */
  var S = function (body) { return '<svg viewBox="0 0 200 150" aria-hidden="true" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>"; };
  function drawings(words) { return window.DRAWINGS ? window.DRAWINGS({ ink: INK, paper: PAPER, serif: HEAD + (JA ? ', "Zen Old Mincho"' : "") + ", serif", sans: SANS + (JA ? ', "Zen Kaku Gothic New"' : "") + ", sans-serif", lang: LANG, words: words }) : {}; }
  // People who ask for less motion get the drawings standing still.
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches && window.MutationObserver) {
    new MutationObserver(function () { document.querySelectorAll("svg").forEach(function (s) { if (s.pauseAnimations) s.pauseAnimations(); }); })
      .observe(document.body, { childList: true, subtree: true });
  }

  /* ---------- the highlights, from my-card.js ---------- */
  var MEDIA = {}, TEXT = {};
  function asList(v) { return v == null ? [] : Array.isArray(v) ? v : [v]; }
  var EFFECTS = ["confetti", "sparkles", "plane", "fish", "presents", "snow"];
  var HL = CARD.highlights || {};
  Object.keys(HL).forEach(function (id) {
    var h = HL[id] || {};
    var m = { color: h.color || "sunflower", files: asList(h.photos).filter(Boolean) };
    var d = h.drawing;
    if (typeof d === "string") m.drawing = d;
    else if (d && d.words) { m.drawing = "words"; m.words = d.words; }
    else if (d && d.shiba) { m.drawing = "shiba"; m.words = d.shiba; }
    if (d && m.files.length) m.draw = h.drawingFirst ? "first" : true; // a drawing after the photos (or before them)
    if (h.graphic || m.draw === "first") m.graphic = true; // listed under Graphics in the gallery
    if (h.gif) m.gif = true;
    if (h.fadeInOver) m.under = h.fadeInOver;
    m.protect = asList(h.protect).filter(function (f) { return m.files.indexOf(f) >= 0; });
    asList(h.protect).forEach(function (f) { if (m.files.indexOf(f) < 0) problem('The highlight "' + id + '" protects "' + f + '", but that file isn\'t in its photos list.'); });
    if (m.drawing && m.drawing !== "lazy" && !drawings("")[m.drawing]) problem('The highlight "' + id + '" asks for a drawing called "' + m.drawing + '", and there isn\'t one with that name.');
    var size = h.drawingSize || (m.drawing === "lazy" || m.drawing === "words" || m.drawing === "shiba" ? "large" : m.drawing === "sunny" ? "round" : "small");
    if (size === "large") m.big = true; else if (size === "medium") m.mid = true; else if (size === "round") m.round = true;
    if (h.shape === "heart") m.shape = "heart";
    if (h.position) m.pos = h.position;
    if (h.shortPicture) m.slim = true;
    if (h.website && h.website.href) m.site = { href: h.website.href, img: h.website.image || "" };
    var listens = asList(h.listen).filter(function (p) { return p && p.href; });
    m.pods = listens.map(function (p) { return { href: p.href, icon: p.icon || "note" }; });
    var ls = h.linksSlide;
    if (ls && ls.buttons) m.links = { items: asList(ls.buttons).filter(function (a) { return a && a.href; }).map(function (a) { return { href: a.href, icon: a.icon || "web" }; }) };
    if (h.captions) m.capsAll = h.captions;
    if (h.link && h.link.href) m.link = { href: h.link.href };
    m.fx = asList(h.effects || h.effect);
    m.fx.forEach(function (f) {
      if (typeof f === "string" ? EFFECTS.indexOf(f) < 0 : !(f && (f.rain || f.words || f.banners)))
        problem('The highlight "' + id + '" has an effect ' + (typeof f === "string" ? 'called "' + f + '"' : "") + " that the card doesn't know. The ones you can use are: " + EFFECTS.join(", ") + ", { rain: [...] }, { words: [...] } and { banners: [...] }.");
    });
    if (!DEFAULT_HEX[m.color] && !COL[m.color] && !/^(#|rgb|hsl)/i.test(m.color)) problem('The highlight "' + id + '" has the colour "' + m.color + '". Use one of ' + PALETTE.join(", ") + ', or a colour code like "#ff7f50".');
    MEDIA[id] = m;
    TEXT[id] = function (lang) {
      return {
        title: pick(h.title, lang) || id,
        cap: pick(h.caption, lang),
        link: h.link ? pick(h.link.text, lang) || h.link.href : "",
        pods: listens.map(function (p) { return { text: pick(p.text, lang), label: pick(p.label, lang) }; }),
        caps: h.captions ? (Array.isArray(h.captions) ? h.captions : asList(pick(h.captions, lang))).map(function (c) { return pick(c, lang); }) : null,
        links: m.links ? { text: pick(ls.text, lang), items: asList(ls.buttons).filter(function (a) { return a && a.href; }).map(function (a) { return { text: pick(a.text, lang), label: pick(a.label, lang) }; }) } : null,
        site: h.website ? pick(h.website.title, lang) || h.website.href : "",
        words: m.words ? pick(m.words, lang) : ""
      };
    };
  });
  /* the photos at the end of the letter */
  var END = asList(CARD.endPhotos).map(function (p) { return typeof p === "string" ? { file: p } : p; }).filter(function (p) { return p && p.file; });
  MEDIA.end = { color: "sunflower", files: END.map(function (p) { return p.file; }), fx: [], pods: [], protect: [] };
  TEXT.end = function (lang) {
    var caps = END.map(function (p) { return pick(p.caption, lang); });
    return { title: pick(CARD.names, lang), cap: "", pods: [], caps: caps.some(Boolean) ? caps : null };
  };
  function applyText() {
    Object.keys(MEDIA).forEach(function (id) {
      var x = TEXT[id](LANG), m = MEDIA[id];
      m.title = x.title; m.cap = x.cap; m.wordsNow = x.words;
      if (m.link) m.link.text = x.link;
      (m.pods || []).forEach(function (p, i) { p.text = x.pods[i].text; p.label = x.pods[i].label; });
      m.caps = x.caps || null;
      if (m.links && x.links) { m.links.text = x.links.text; m.links.items.forEach(function (a, i) { a.text = x.links.items[i].text; a.label = x.links.items[i].label; }); }
      if (m.site) m.site.title = x.site;
    });
  }
  applyText();

  function drawingFor(id) {
    var m = MEDIA[id] || {};
    if (!m.drawing) return "";
    if (m.drawing === "lazy") return lazyHTML();
    var body = drawings(m.wordsNow)[m.drawing];
    return body ? S(body) : "";
  }

  /* An entry's pictures and videos, in order. Protected photos show only inside their popup. */
  var VIDEO = /\.(mp4|webm|mov|m4v)$/i;
  function itemsOf(id, withProtected) {
    var m = MEDIA[id] || {}, prot = m.protect || [];
    return (m.files || []).filter(function (f) { return withProtected || prot.indexOf(f) < 0; }).map(function (f) {
      var video = VIDEO.test(f);
      return { idx: m.files.indexOf(f), src: "photos/" + encodeURI(f), video: video, prot: prot.indexOf(f) >= 0, poster: video ? "photos/" + encodeURI(f.replace(VIDEO, ".jpg")) : "" };
    });
  }
  /* a protected photo can't be right-clicked, dragged or long-pressed to save */
  ["contextmenu", "dragstart", "selectstart"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.target.closest && e.target.closest(".prot")) e.preventDefault(); }, true);
  });
  /* Start loading a highlight's first pictures early: when the pointer or keyboard reaches it,
     a finger touches it, or it scrolls near the screen (while the browser has nothing else to do). */
  var warmed = {};
  function warm(id) {
    if (!id || warmed[id]) return;
    warmed[id] = 1;
    itemsOf(id).slice(0, 2).forEach(function (it) { new Image().src = it.video ? it.poster : it.src; });
    if (MEDIA[id] && MEDIA[id].gif) itemsOf(id).slice(0, 1).forEach(function (it) { if (it.video) preGif(it.src); });
  }
  /* gif: true clips start buffering when warmed, and the popup reuses that same video,
     so the clip plays at once on the first hover */
  var PRE = {};
  function preGif(src) {
    if (PRE[src]) return;
    var v = document.createElement("video");
    v.muted = true; v.preload = "auto"; v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
    v.src = src; v.load();
    PRE[src] = v;
  }
  function useGif(v) {
    var src = v.getAttribute("src"), p = PRE[src];
    if (!p) { PRE[src] = v; return; }
    if (p.isConnected) return; // already showing somewhere else: keep the fresh one here
    for (var i = 0; i < v.attributes.length; i++) { var a = v.attributes[i]; if (a.name !== "src") p.setAttribute(a.name, a.value); }
    p.muted = true; p.loop = true;
    v.replaceWith(p);
  }
  function countLabel(items) {
    var v = items.filter(function (x) { return x.video; }).length, p = items.length - v;
    var parts = [];
    if (p) parts.push(t(p === 1 ? "photoCount" : "photosCount", { n: p }));
    if (v) parts.push(t(v === 1 ? "videoCount" : "videosCount", { n: v }));
    return parts.join(" · ");
  }
  function mediaHTML(id) {
    var m = MEDIA[id] || {};
    var c = colorVar(m.color);
    var items = itemsOf(id), first = items[0], inner;
    if (first && m.draw === "first") inner = drawingFor(id);
    else if (first) inner = '<img' + (m.shape === "heart" ? ' class="heart"' : "") + (m.pos ? ' style="object-position:' + esc(m.pos) + '"' : "") + ' src="' + (first.video ? first.poster : first.src) + '" alt="' + esc(m.cap || m.title || "") + '" loading="lazy">' + (first.video && !m.gif ? '<span class="play" aria-hidden="true"></span>' : "");
    else if (m.site && m.site.img) inner = '<img src="photos/' + encodeURI(m.site.img) + '" alt="' + esc(m.site.title) + '" loading="lazy">';
    else if (m.drawing) inner = drawingFor(id);
    else inner = '<div class="ph"><span>' + esc(m.title || id) + "</span></div>";
    var badge = items.length > 1 || (first && first.video && !m.gif) ? '<span class="count">' + countLabel(items) + "</span>" : "";
    return '<div class="media" style="--c:' + c + '">' + inner + badge + "</div>";
  }
  function safeHref(h) { h = String(h || ""); return /^(https?:|mailto:)/i.test(h) ? h : "#"; }
  /* captions: *words* show in italics */
  function capText(s) { return esc(s || "").replace(/\*([^*]+)\*/g, "<em>$1</em>"); }
  var ICONS = {
    play: '<path d="M9 6.5v11l9-5.5z" class="fill"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    instagram: '<path d="M9 4h6a5 5 0 0 1 5 5v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".9" class="fill"/>',
    web: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 2.6 14.6 0 17M12 3.5c-2.6 2.4-2.6 14.6 0 17"/>'
  };
  ICONS.ig = ICONS.instagram; ICONS.globe = ICONS.web;
  /* a button under a highlight's picture: a song, a film, a shop, an Instagram page */
  function podHTML(p) {
    return '<a class="pod" href="' + esc(safeHref(p.href)) + '" target="_blank" rel="noopener"><span class="pod-ic" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24">' + (ICONS[p.icon] || ICONS.note) + '</svg></span><span class="pod-t">' + esc(p.text || "") + (p.label ? "<small>" + esc(p.label) + " \u2197</small>" : " \u2197") + "</span></a>";
  }
  function capHTML(id) {
    var m = MEDIA[id] || {};
    var link = m.link ? ' <a href="' + esc(safeHref(m.link.href)) + '" target="_blank" rel="noopener">' + esc(m.link.text) + "</a>" : "";
    var pod = (m.pods || []).map(podHTML).join("");
    if (m.caps) return '<div class="cap"><span class="ct">' + capText(m.caps[0]) + "</span>" + link + "</div>" + pod; /* one line per photo: it follows the slide */
    if (!m.cap && !link && !pod) return "";
    return (m.cap || link ? '<div class="cap">' + capText(m.cap) + link + "</div>" : "") + pod;
  }

  /* ---------- building the page ---------- */
  var ORN = {
    bunny: { c: "sage", ball: "gold", en: "a green stuffed bunny", es: "un conejito de peluche verde", ja: "緑のうさぎのぬいぐるみ", svg: '<path d="M23 77c-3-22 37-22 34 0z" fill="#93a88c"/><rect x="28" y="3" width="10" height="30" rx="5" fill="#93a88c"/><rect x="42" y="3" width="10" height="30" rx="5" fill="#93a88c"/><path d="M33 9v18M47 9v18" stroke="#d29b95" stroke-width="3"/><ellipse cx="40" cy="38" rx="18" ry="15" fill="#93a88c"/><circle cx="33.5" cy="36" r="2" fill="#2b2622" stroke="none"/><circle cx="46.5" cy="36" r="2" fill="#2b2622" stroke="none"/><ellipse cx="40" cy="42" rx="2.6" ry="1.8" fill="#d29b95" stroke="none"/><path d="M29 61c-4 2-6 6-4 9M51 61c4 2 6 6 4 9"/>' },
    book: { c: "lavender", ball: "silver", en: "a book", es: "un libro", ja: "本", svg: '<path d="M62 17h4v51h-4" fill="#fbf8f2"/><rect x="16" y="13" width="46" height="58" rx="3" fill="#b3a3cc"/><path d="M24 13v58"/><path d="M33 30h20M33 38h13"/><path d="M33 56l4 4 8-9" stroke="#b5523b"/>' },
    wine: { c: "tomato", ball: "red", en: "a glass of wine", es: "una copa de vino", ja: "ワイン", svg: '<path d="M25.6 21h28.8c-1 14-6 21-14.4 21s-13.4-7-14.4-21z" fill="#b5523b" stroke="none"/><path d="M24 9h32c0 23-6 33-16 33S24 32 24 9z"/><path d="M40 42v25M28 70h24"/><path d="M47 13c1 5 1 9 0 13" stroke="#fbf8f2" stroke-width="2"/>' },
    musubi: { c: "apricot", ball: "green", en: "a musubi", es: "un musubi", ja: "むすび", svg: '<rect x="13" y="38" width="54" height="30" rx="9" fill="#fbf8f2"/><rect x="15" y="24" width="50" height="17" rx="6" fill="#cc8461"/><path d="M22 31h6M36 29h8M50 32h6" stroke="#b5523b" stroke-width="2"/><rect x="32" y="20" width="16" height="50" rx="1.5" fill="#2f3a2c"/>' },
    plane: { c: "cobalt", ball: "gold", en: "a plane", es: "un avión", ja: "飛行機", svg: '<path d="M14 37L9 22h8l10 14" fill="#6f8fae"/><path d="M8 44c0-6 10-8 20-8h34c8 0 12 4 10 8-2 3-8 4-12 4H17c-6 0-9-1-9-4z" fill="#6f8fae"/><path d="M33 43h15L36 62h-9z" fill="#6f8fae"/><g fill="#fbf8f2" stroke="none"><circle cx="40" cy="40.5" r="1.8"/><circle cx="47" cy="40.5" r="1.8"/><circle cx="54" cy="40.5" r="1.8"/><path d="M63 38h5c2 0 3 1 3 3h-8z"/></g>' },
    disco: { c: "sunflower", ball: "silver", en: "a disco ball", es: "una bola disco", ja: "ミラーボール", svg: '<path d="M40 2v14"/><circle cx="40" cy="45" r="26" fill="#d1a646"/><ellipse cx="40" cy="45" rx="11" ry="26"/><ellipse cx="40" cy="45" rx="21" ry="26"/><path d="M15 36h50M14 45h52M15 54h50M20 27h40M20 63h40"/><path d="M30 31l4 4" stroke="#fbf8f2" stroke-width="3"/><path d="M70 14v8M66 18h8M10 66v6M7 69h6" stroke-width="2"/>' },
    tree: { c: "mint", ball: "red", en: "a little tree", es: "un arbolito", ja: "小さなツリー", svg: '<path d="M40 8L18 40h10L14 62h52L52 40h10z" fill="#4d7a55"/><rect x="35" y="62" width="10" height="10" fill="#a8714f"/><circle cx="32" cy="34" r="3" fill="#b5523b" stroke="none"/><circle cx="48" cy="50" r="3" fill="#d1a646" stroke="none"/><circle cx="30" cy="55" r="3" fill="#b3a3cc" stroke="none"/><path d="M40 2l2 4h4l-3 3 1 4-4-2-4 2 1-4-3-3h4z" fill="#d1a646" stroke-width="1.5"/>' },
    gift: { c: "pink", ball: "gold", en: "a present", es: "un regalo", ja: "プレゼント", svg: '<rect x="16" y="34" width="48" height="36" rx="3" fill="#b5523b"/><rect x="12" y="24" width="56" height="12" rx="3" fill="#b5523b"/><path d="M40 24v46" stroke="#d1a646" stroke-width="6"/><path d="M40 24v46"/><path d="M40 24c-8-14-22-8-15-1 4 4 15 1 15 1zM40 24c8-14 22-8 15-1-4 4-15 1-15 1z" fill="#d1a646"/>' },
    star: { c: "sunflower", ball: "green", en: "a star", es: "una estrella", ja: "星", svg: '<path d="M40 8l9 20 22 2-17 14 5 22-19-12-19 12 5-22L9 30l22-2z" fill="#d1a646"/><path d="M33 36h2M45 36h2" stroke-width="3"/><path d="M35 44c3 3 7 3 10 0" stroke-width="2"/>' },
    snowman: { c: "cobalt", ball: "silver", en: "a snowman", es: "un muñeco de nieve", ja: "雪だるま", svg: '<circle cx="40" cy="56" r="17" fill="#fbf8f2"/><circle cx="40" cy="28" r="12" fill="#fbf8f2"/><path d="M28 18h24M32 18V6h16v12" fill="#2b2622"/><path d="M40 29l8 2-8 2" fill="#cc8461" stroke-width="1.5"/><circle cx="36" cy="25" r="1.6" fill="#2b2622" stroke="none"/><circle cx="44" cy="25" r="1.6" fill="#2b2622" stroke="none"/><path d="M29 40c7 4 15 4 22 0" stroke="#b5523b" stroke-width="4"/><circle cx="40" cy="52" r="1.8" fill="#2b2622" stroke="none"/><circle cx="40" cy="60" r="1.8" fill="#2b2622" stroke="none"/>' }
  };
  function el(id) { return document.getElementById(id); }
  /* the letter's own little markup: [words](highlight) [words](https://link) *italic* **bold** */
  function inline(s) {
    var out = esc(s);
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, txt, target) {
      if (/^(https?:|mailto:)/i.test(target)) return '<a class="site-link" href="' + target + '" target="_blank" rel="noopener">' + txt + "</a>";
      if (!MEDIA[target]) { problem('The letter has [' + txt.replace(/&[a-z#0-9]+;/g, "") + "](" + target + '), but there\'s no highlight called "' + target + '" in the highlights section.'); return txt; }
      return '<span class="m" role="button" tabindex="0" data-m="' + target + '">' + txt + "</span>";
    });
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return out;
  }
  function wordmark(s) {
    var h = esc(s).split("|").join("<br>");
    var fancy = /^gloock$/i.test(HEAD);
    return h.replace(/!$/, '<span class="dot' + (fancy ? "" : " plain") + '">!</span>');
  }
  function plain(s) { return String(s).split("|").join(" "); }

  var BAR_LINKS = asList(CARD.backLink).filter(function (l) { return l && l.href; }).slice(0, 2);
  var PLAYLIST = CARD.playlist && CARD.playlist.href ? CARD.playlist : null;
  function build() {
    // top bar
    /* top left: up to two links (backLink can be one link or a list); the first gets an arrow */
    var back = BAR_LINKS.map(function (l, i) { return '<a class="bar-link" data-i="' + i + '" href="' + esc(safeHref(l.href)) + '">' + (i ? "" : "← ") + "<span></span></a>"; }).join("");
    var langSw = LANGS.length > 1 ? '<div class="lang-switch" role="group">' + LANGS.map(function (l) { return '<button type="button" data-lang="' + esc(l) + '" lang="' + esc(l) + '" aria-pressed="false">' + esc(l.toUpperCase()) + "</button>"; }).join("") + "</div>" : "";
    var fontPick = LETTER_FONTS.length > 1 ? '<div class="font-pick"><button class="font-btn" type="button" id="font-btn" aria-haspopup="true" aria-expanded="false" aria-controls="font-menu">Aa</button><div class="font-menu" id="font-menu" role="radiogroup" aria-labelledby="font-menu-h" hidden><p id="font-menu-h"></p>' +
      LETTER_FONTS.map(function (f, i) { return '<button type="button" role="radio" data-font="' + i + '" aria-checked="false" style="font-family:' + esc(fontStack(f, "sans-serif")) + '">' + esc(f) + "</button>"; }).join("") + "</div></div>" : "";
    /* on narrow screens the bar folds into two tabs at the screen edges once the letter scrolls up to it */
    var tabL = '<button type="button" class="bar-tog bar-tog-l" aria-controls="bar-l" aria-expanded="false" hidden><svg class="ti" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 3.5h11a1.5 1.5 0 0 1 1.5 1.5v12.5" class="bk"/><rect x="3.5" y="6" width="14" height="15.5" rx="1.6" class="f"/><path d="M10.5 17.4s-3.4-2-3.4-4.1a1.7 1.7 0 0 1 3.4-.6 1.7 1.7 0 0 1 3.4.6c0 2.1-3.4 4.1-3.4 4.1z" class="h"/></svg></button>';
    var tabR = '<button type="button" class="bar-tog bar-tog-r" aria-controls="bar-r" aria-expanded="false" hidden><svg class="ti" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="2" class="f"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2" class="f"/></svg>' + (LANGS.length > 1 ? '<span class="lc" aria-hidden="true"></span>' : "") + "</button>";
    el("bar").innerHTML = (back ? tabL : "") + '<div class="bar-l" id="bar-l">' + back + "</div>" + tabR + '<div class="bar-r" id="bar-r">' + langSw + fontPick + '<button class="gallery-btn" type="button" id="open-gallery" aria-haspopup="dialog"></button></div>';

    // the playlist button under the greeting, with little notes, stars and snowflakes drifting past
    if (PLAYLIST) {
      var SHAPES = {
        note: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5" class="f"/><circle cx="16.5" cy="16" r="2.5" class="f"/>',
        flake: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 3.5l3 2.5 3-2.5M9 20.5l3-2.5 3 2.5"/>',
        star: '<path d="M12 2.5l2.8 6 6.4.7-4.8 4.4 1.4 6.4L12 16.8 6.2 20l1.4-6.4L2.8 9.2l6.4-.7z" class="f"/>',
        ball: '<circle cx="12" cy="14" r="7.5" class="f"/><path d="M10 6.5h4V4h-4z" class="f2"/><path d="M5 13c4 2 10 2 14 0"/>'
      };
      var drift = [["note", "tomato", 0, 18, -2], ["flake", "paper", 2, 22, -9], ["star", "sunflower", 4, 20, -15], ["ball", "cobalt", 1, 24, -5], ["note", "holly", 3, 19, -12], ["flake", "paper", 0, 23, -18],
        ["star", "apricot", 2, 21, -1], ["ball", "lavender", 4, 25, -20], ["note", "sunflower", 1, 20, -7], ["flake", "paper", 2, 26, -23], ["star", "tomato", 4, 19, -4], ["note", "cobalt", 0, 24, -16]];
      var pill = '<a class="mixtape" id="playlist" href="' + esc(safeHref(PLAYLIST.href)) + '" target="_blank" rel="noopener"><span class="mt-drift" aria-hidden="true">' + drift.map(function (d) {
        return '<span class="mt-i" style="--c:var(--' + d[1] + ");--y:" + d[2] + ";--t:" + d[3] + "s;--d:" + d[4] + 's"><svg width="22" height="22" viewBox="0 0 24 24">' + SHAPES[d[0]] + "</svg></span>";
      }).join("") + '</span><span class="mt-pill"><svg class="mt-cas" width="30" height="20" viewBox="0 0 30 20" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="17" rx="2.5"/><rect x="6" y="5" width="18" height="7" rx="3.5" class="win"/><g class="reel"><circle cx="10.5" cy="8.5" r="2.2"/><path d="M10.5 6.3v4.4M8.3 8.5h4.4"/></g><g class="reel"><circle cx="19.5" cy="8.5" r="2.2"/><path d="M19.5 6.3v4.4M17.3 8.5h4.4"/></g><path d="M8 18.5l2-3.5h10l2 3.5"/></svg><span class="mt-t"></span><span class="mt-arr" aria-hidden="true">\u2197</span></span></a>';
      el("hint").insertAdjacentHTML("afterend", pill);
    }

    // ornaments row
    var orns = asList(CARD.ornaments).filter(function (n) { if (!ORN[n]) problem('There\'s no ornament called "' + n + '". The ones you can use are: ' + Object.keys(ORN).join(", ") + "."); return ORN[n]; });
    el("things").hidden = !orns.length;
    el("things").innerHTML = orns.map(function (n) {
      var o = ORN[n];
      return '<span class="thing" style="--c:var(--' + o.c + ')" data-orn="' + n + '"><span class="orn ' + o.ball + '"><svg viewBox="0 0 80 80" role="img" fill="none" stroke="#2b2622" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + o.svg + '</svg><i class="hook" aria-hidden="true"></i><i class="shine" aria-hidden="true"></i></span></span>';
    }).join("");

    // the letter, once per language
    var html = LANGS.map(function (l) {
      var paras = asList(CARD.letter && (CARD.letter[l] || CARD.letter[LANGS[0]]));
      if (Array.isArray(CARD.letter)) paras = CARD.letter;
      return '<div class="lang-' + esc(l) + '" lang="' + esc(l) + '"' + (l === LANG ? "" : " hidden") + ">" +
        paras.map(function (p, i) { return "<p" + (i ? "" : ' class="open"') + ">" + inline(p) + "</p>"; }).join("\n") +
        '<p class="sign">' + esc(pick(CARD.signoff, l)).split("|").join("<br>") + "<br>" + esc(pick(CARD.names, l)) + '<span class="dot2" aria-hidden="true"></span></p></div>';
    }).join("\n");
    if (END.length) {
      html += '<div class="end-row" id="end-row">' + END.slice(0, 4).map(function (p, i) {
        var w = p.width || 4, h = p.height || 3;
        return '<figure class="end-fig" style="--ar:' + w + "/" + h + ";--g:" + (w / h).toFixed(4) + '"><button type="button" class="end-ph" data-i="' + i + '"><img src="photos/' + encodeURI(p.file) + '" alt="" loading="lazy"></button>' + (p.caption ? "<figcaption></figcaption>" : "") + "</figure>";
      }).join("") + "</div>";
    }
    el("letter").innerHTML = html;

    // footer: a little wavy line in six colours, a line of words, and a faint © on the right
    var cols = ["sage", "lavender", "tomato", "apricot", "cobalt", "sunflower"];
    var stops = cols.map(function (c, i) { var a = (i / 6).toFixed(3), b = ((i + 1) / 6).toFixed(3); return '<stop offset="' + a + '" style="stop-color:var(--' + c + ')"/><stop offset="' + b + '" style="stop-color:var(--' + c + ')"/>'; }).join("");
    var wave = '<svg class="squiggle" viewBox="0 0 132 12" width="132" height="12" aria-hidden="true" focusable="false"><defs><linearGradient id="sq-c" gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="126" y2="0">' + stops +
      '</linearGradient></defs><path d="M6 6q5 -5 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0" fill="none" stroke="url(#sq-c)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    el("footer").innerHTML = wave + '<span id="footer-text"></span>' + (CARD.copyright === "" ? "" : '<small class="copy" id="footer-copy"></small>');
  }
  build();

  /* ---------- marks ---------- */
  var marks = Array.prototype.slice.call(document.querySelectorAll(".m[data-m]"));
  marks.forEach(function (b) {
    var m = MEDIA[b.dataset.m];
    b.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); b.click(); } });
    b.style.setProperty("--c", colorVar(m.color));
    if (isDark(m.color)) b.classList.add("dark");
    b.setAttribute("aria-haspopup", "dialog");
    var lang = (b.closest("[lang]") || {}).lang || LANG;
    b.setAttribute("aria-label", b.textContent.replace(/\s+/g, " ").trim() + " — " + ((STR[lang] && STR[lang].show) || STR.en.show));
  });
  /* two highlights in a row with the same colour are hard to tell apart */
  LANGS.slice(0, 1).forEach(function (l) {
    var prev = null;
    document.querySelectorAll(".lang-" + l + " .m").forEach(function (b) {
      var c = MEDIA[b.dataset.m].color;
      if (prev && prev.c === c && prev.id !== b.dataset.m) problem('Tip: "' + prev.id + '" and "' + b.dataset.m + '" come one after the other and are both ' + c + ". A different colour on one of them makes them easier to tell apart.");
      prev = { c: c, id: b.dataset.m };
    });
  });
  /* a photo that can't be found: say which file, instead of showing a broken picture */
  document.addEventListener("error", function (e) {
    var x = e.target;
    if (!x || (x.tagName !== "IMG" && x.tagName !== "VIDEO")) return;
    var src = (x.getAttribute("src") || "").split("?")[0];
    if (src.indexOf("photos/") !== 0) return;
    var name = decodeURI(src);
    var base = name.replace(/^photos\//, "").replace(/\.[^.]+$/, "");
    var isPoster = x.tagName === "IMG" && Object.keys(MEDIA).some(function (k) { return (MEDIA[k].files || []).some(function (f) { return VIDEO.test(f) && f.replace(VIDEO, "") === base; }); });
    if (isPoster) name += " (the still picture for a video: a .jpg with the same name as the video)";
    problem("Can't find " + name + ". Check that the file is in the photos folder and the name matches exactly, capital letters too.");
    if (x.tagName === "IMG") x.style.visibility = "hidden";
  }, true);

  var touch = window.matchMedia("(hover: none)").matches;
  function setHint() { el("hint").innerHTML = esc(t(touch ? "hintTouch" : "hint")) + ' <span class="smile">\u263a\ufe0e</span>'; }

  function extras(id, from) {
    var m = MEDIA[id] || {};
    (m.fx || []).forEach(function (f) {
      if (!f) return;
      if (typeof f === "string") {
        if (f === "confetti") confetti();
        else if (f === "fish") fish();
        else if (f === "plane") plane();
        else if (f === "sparkles") sparkle(from);
        else if (f === "presents") rain(["🎁", "🎁", "❄️", "❄️", "🎄", "⛄", "🔔", "🍪", "🧦", "✨", "🦌", "🌟"], 40);
        else if (f === "snow") rain(["❄️", "❄️", "❅", "❆", "❄️"], 44);
      } else if (f.rain) rain(asList(pick(f.rain)), 34);
      else if (f.words) wiggly(asList(pick(f.words)));
      else if (f.banners) banners(asList(pick(f.banners)));
    });
  }

  /* popover: every photo and video of a highlight, viewable right beside the word */
  var pop = null, popFor = null, pinned = false, hideT = 0, showT = 0;
  /* a link's social preview: its share image, title and address, opening the site */
  function siteHTML(m) {
    var s = m.site, host = s.href.replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/^www\./, "");
    return '<a class="og" href="' + esc(safeHref(s.href)) + '" target="_blank" rel="noopener">' + (s.img ? '<img src="photos/' + encodeURI(s.img) + '" alt="' + esc(s.title) + '">' : "") + '<span class="og-t">' + esc(s.title) + '</span><span class="og-d">' + esc(host) + " \u2197</span></a>";
  }
  /* An entry's popup slides: its photos and videos, then its drawing if it has one. */
  function popItems(id) {
    var m = MEDIA[id] || {}, items = itemsOf(id, true);
    if (m.draw && m.drawing && items.length) items = m.draw === "first" ? [{ draw: true }].concat(items) : items.concat([{ draw: true }]);
    if (m.links && m.links.items.length && items.length) items = items.concat([{ links: true }]); /* a last slide with a line and link buttons */
    return items;
  }
  /* gif: true plays a short clip like a GIF: on its own, quiet, looping, no controls */
  function gifVid(it) { return '<video class="gif" src="' + it.src + '" poster="' + it.poster + '" autoplay muted loop playsinline disablepictureinpicture preload="auto" aria-hidden="true"></video>'; }
  /* fadeInOver: this picture shows first, then the first photo fades in over it */
  function underHTML(m, it, alt) { return '<img class="under" src="photos/' + encodeURI(m.under) + '" alt=""><img class="over" src="' + it.src + '" alt="' + alt + '">'; }
  function popHTML(id) {
    var m = MEDIA[id] || {}, items = popItems(id);
    if (m.site) return siteHTML(m) + capHTML(id);
    if (!items.length) return mediaHTML(id) + capHTML(id);
    var c = colorVar(m.color), alt = esc(m.cap || m.title || "");
    var slides = items.map(function (it, i) {
      if (it.draw) return '<div class="slide draw' + (i ? "" : " on") + '"><div class="dslide">' + drawingFor(id) + "</div></div>";
      if (it.links) return '<div class="slide links' + (i ? "" : " on") + '"><div class="lslide">' + (m.links.text ? "<p>" + capText(m.links.text) + "</p>" : "") + m.links.items.map(podHTML).join("") + "</div></div>";
      if (it.prot) return '<div class="slide prot' + (i ? "" : " on") + '"><div class="pimg" role="img" aria-label="' + alt + '" style="background-image:url(\'' + it.src + '\')"></div><div class="shield" aria-hidden="true"></div></div>';
      var body = it.video
        ? (m.gif ? gifVid(it) : '<video class="pvid" src="' + it.src + '" poster="' + it.poster + '" playsinline loop preload="' + (i ? "none" : "metadata") + '"></video>')
        : m.under && !i ? underHTML(m, it, alt)
        : '<img' + (m.shape === "heart" ? ' class="heart"' : "") + ' src="' + it.src + '" alt="' + alt + '"' + (i ? ' loading="lazy"' : "") + ">";
      var bg = /\.png$/i.test(it.src) ? "" : ' style="--bg:url(\'' + (it.video ? it.poster : it.src) + '\')"';
      return '<div class="slide' + (i ? "" : " on") + (bg ? " fill" : "") + '"' + bg + ">" + body + "</div>";
    }).join("");
    var nav = items.length > 1
      ? '<button type="button" class="pv prev" aria-label="' + t("prev") + '">‹</button><button type="button" class="pv next" aria-label="' + t("next") + '">›</button><span class="count">1 / ' + items.length + "</span>"
      : "";
    return '<div class="media pm" style="--c:' + c + '">' + slides + nav + "</div>" + capHTML(id);
  }

  /* ---------- video sound: one choice for every video on the card, remembered ---------- */
  function soundPref() { return load("sound"); }
  function setMuted(v, muted) { if (v.muted !== muted) { v._quiet = (v._quiet || 0) + 1; v.muted = muted; } }
  function setSound(on) {
    save("sound", on ? "on" : "off");
    document.querySelectorAll("video[data-snd]").forEach(function (v) { setMuted(v, !on); });
  }
  /* soundByDefault: what the video does before they ever choose (popups start quiet, the big viewer with sound) */
  function wireVideo(v, soundByDefault) {
    var p = soundPref();
    v.setAttribute("data-snd", "");
    setMuted(v, p ? p !== "on" : !soundByDefault);
    v.addEventListener("volumechange", function () {
      if (v._quiet) { v._quiet--; return; }
      var on = !v.muted && v.volume > 0;
      if (soundPref() !== (on ? "on" : "off")) setSound(on);
    });
  }
  /* play; if the browser won't start it with sound yet, start it quietly (their choice stays saved) */
  function playVid(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () {
      if (!v.muted && v.isConnected) { setMuted(v, true); var q = v.play(); if (q && q.catch) q.catch(function () {}); }
    });
  }

  /* popup videos: no browser controls. A tap on the video plays or pauses it with a quick fading icon;
     a small corner button turns sound on or off for every video on the card. */
  var IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    on: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="ln" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    off: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="ln" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>'
  };
  function popControls(v) {
    var sl = v.parentNode;
    var pp = document.createElement("button"); pp.type = "button"; pp.className = "vpp";
    var fl = document.createElement("span"); fl.className = "vflash"; fl.setAttribute("aria-hidden", "true");
    var sb = document.createElement("button"); sb.type = "button"; sb.className = "vsnd";
    sl.appendChild(pp); sl.appendChild(fl); sl.appendChild(sb);
    function sync() {
      pp.setAttribute("aria-label", t(v.paused ? "play" : "pause"));
      pp.innerHTML = v.paused ? '<span class="vbig" aria-hidden="true">' + IC.play + "</span>" : "";
      sb.setAttribute("aria-label", t(v.muted ? "soundOn" : "soundOff"));
      sb.innerHTML = v.muted ? IC.off : IC.on;
    }
    pp.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!v.paused) { v.pause(); return; } // paused: the play button stays in the middle until tapped
      playVid(v);
      fl.innerHTML = IC.play; // playing again: a play icon flashes and fades
      if (fl.animate) fl.animate([{ opacity: 1, transform: "scale(.9)" }, { opacity: 0, transform: "scale(1.15)" }], { duration: still() ? 250 : 500, easing: "ease-out" });
    });
    sb.addEventListener("click", function (e) {
      e.stopPropagation();
      setSound(v.muted);
      if (v.paused) playVid(v);
    });
    ["play", "pause", "volumechange"].forEach(function (ev) { v.addEventListener(ev, sync); });
    sync();
  }

  function popGo(el, i) {
    if (!el || !el._n) return;
    el._i = (i + el._n) % el._n;
    el.querySelectorAll(".slide").forEach(function (sl, k) {
      var on = k === el._i, v = sl.querySelector("video");
      sl.classList.toggle("on", on);
      if (v) { if (on) playVid(v); else v.pause(); }
      // a drawing that tells a little story starts from its beginning when its slide shows
      var d = on && sl.classList.contains("draw") && sl.querySelector("svg"); if (d && d.setCurrentTime) d.setCurrentTime(0);
    });
    var ct = el.querySelector(".pm .count"); if (ct) ct.textContent = el._i + 1 + " / " + el._n;
    // captions: one per photo, so the line under the picture follows the slide
    var m = MEDIA[el._id], c = m && m.caps && el.querySelector(".pm ~ .cap .ct");
    if (c) c.innerHTML = capText(m.caps[el._i - (m.draw === "first" ? 1 : 0)] || "");
  }
  /* builds one popup; asSide = it sits in the page margin on wide screens */
  function buildPop(b, asSide) {
    var id = b.dataset.m, pm = MEDIA[id] || {};
    var el = document.createElement("div");
    el._n = popItems(id).length; el._i = 0; el._id = id;
    var hasFiles = el._n;
    var drawOnly = !hasFiles && !pm.site;
    el.className = "pop" + (hasFiles || pm.site || pm.big || pm.round || pm.mid ? "" : " small") + (drawOnly && pm.mid && !pm.big ? " mid" : "") + (asSide && drawOnly ? " drawside" : "") + (pm.slim ? " slim" : "") + (pm.round ? " round" : "") + (pm.gif ? " gif" : "") + (asSide ? " side" : "");
    el.setAttribute("role", "dialog"); el.setAttribute("aria-label", pm.title || "");
    el.innerHTML = popHTML(id) + (touch || asSide ? '<button type="button" class="px" aria-label="' + t("close") + '">×</button>' : "");
    el.querySelectorAll("video:not(.gif)").forEach(function (v) { wireVideo(v, false); popControls(v); });
    el.querySelectorAll("video.gif").forEach(useGif);
    el.addEventListener("click", function (e) {
      e.stopPropagation();
      if (e.target.closest(".prev")) popGo(el, el._i - 1);
      else if (e.target.closest(".next")) popGo(el, el._i + 1);
      else if (e.target.closest(".px")) { if (asSide) closeSide(); else closePop(); return; }
      if (!asSide) pinned = true;
    });
    var sx = 0, sy = 0;
    el.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    el.addEventListener("touchend", function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (el._n > 1 && Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) popGo(el, el._i + (dx < 0 ? 1 : -1));
    });
    return el;
  }

  /* wide screens: photos and videos open in the margin beside the letter and stay while they read on */
  var side = null, sideFor = null;
  function marginBox() {
    var L = el("letter").getBoundingClientRect();
    var room = Math.min(L.left, window.innerWidth - L.right);
    var w = Math.floor(Math.min(380, room - 40));
    return w >= 240 ? { w: w, L: L } : null;
  }
  function wantsSide(id) {
    var m = MEDIA[id] || {};
    return !!(itemsOf(id, true).length || m.site);
  }
  function showSide(b) {
    if (sideFor === b) return;
    closeSide(); closePop();
    side = buildPop(b, true);
    document.body.appendChild(side);
    sideFor = b; b.classList.add("on");
    placeSide();
    var s = side;
    s.querySelectorAll("img").forEach(function (im) { im.addEventListener("load", function () { if (side === s) placeSide(); }); });
    popGo(s, 0);
    extras(b.dataset.m, b);
  }
  function placeSide() {
    if (!side || !sideFor) return;
    var mb = marginBox();
    if (!mb) { closeSide(); return; }
    var r = sideFor.getClientRects()[0] || sideFor.getBoundingClientRect(), L = mb.L;
    var left = r.left + r.width / 2 < (L.left + L.right) / 2;
    var vh = window.innerHeight, top = 64;
    var w = side.classList.contains("drawside") ? Math.min(mb.w, 280) : mb.w;
    side.style.width = w + "px";
    side.style.maxHeight = vh - top - 12 + "px";
    side.classList.toggle("left", left);
    var h = side.offsetHeight;
    var x = left ? L.left - w - 20 : L.right + 20;
    var y = Math.max(top, Math.min(vh - h - 12, r.top + r.height / 2 - h / 2));
    side.style.left = x + window.scrollX + "px";
    side.style.top = y + window.scrollY + "px";
  }
  function closeSide() {
    if (side) { side.querySelectorAll("video").forEach(function (v) { v.pause(); }); side.remove(); }
    if (sideFor && sideFor !== popFor) sideFor.classList.remove("on");
    side = null; sideFor = null;
  }
  function closeAll() { closePop(); closeSide(); }

  function showPop(b, pin) {
    clearTimeout(hideT);
    var id = b.dataset.m;
    if (wantsSide(id) && marginBox()) { showSide(b); return; }
    if (popFor === b) { if (pin) pinned = true; return; }
    closePop();
    pop = buildPop(b, false);
    document.body.appendChild(pop);
    popFor = b; b.classList.add("on"); pinned = !!pin;
    place(b);
    var p = pop;
    p.querySelectorAll("img").forEach(function (im) { im.addEventListener("load", function () { if (pop === p) place(b); }); });
    popGo(p, 0);
    p.addEventListener("mouseenter", function () { clearTimeout(hideT); });
    p.addEventListener("mouseleave", function () { if (!pinned) hideSoon(); });
    extras(id, b);
  }
  function place(b) {
    var r = b.getClientRects()[0] || b.getBoundingClientRect();
    var vh = window.innerHeight, top = 64, gap = 10;
    pop.style.maxHeight = vh - top - 12 + "px";
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), window.innerWidth - w - 12);
    var y;
    if (pop.classList.contains("round")) { /* a round popup sits to the right of its word, or as far right as fits */
      if (r.right + gap + w <= window.innerWidth - 12) {
        pop.style.left = r.right + gap + window.scrollX + "px";
        pop.style.top = Math.max(top, Math.min(vh - h - 12, r.top + r.height / 2 - h / 2)) + window.scrollY + "px";
        return;
      }
      x = window.innerWidth - w - 12;
    }
    if (r.top - h - gap >= top) y = r.top - h - gap;
    else if (r.bottom + gap + h <= vh - 12) y = r.bottom + gap;
    else y = Math.max(top, Math.min(vh - h - 12, r.top - gap - h)); /* small screens: keep it fully in view */
    pop.style.left = x + window.scrollX + "px";
    pop.style.top = y + window.scrollY + "px";
  }
  function hideSoon() { clearTimeout(hideT); hideT = setTimeout(closePop, 180); }
  function closePop() {
    if (pop) { pop.querySelectorAll("video").forEach(function (v) { v.pause(); }); pop.remove(); }
    if (popFor && popFor !== sideFor) popFor.classList.remove("on");
    pop = null; popFor = null; pinned = false;
  }

  var quietFocus = false;
  if ("IntersectionObserver" in window) {
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 200); };
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { near.unobserve(e.target); idle(function () { warm(e.target.dataset.m); }); } });
    }, { rootMargin: "400px 0px" });
    marks.forEach(function (b) { near.observe(b); });
  }
  marks.forEach(function (b) {
    var w = function () { warm(b.dataset.m); };
    b.addEventListener("pointerenter", w);
    b.addEventListener("focus", w);
    b.addEventListener("touchstart", w, { passive: true });
    if (!touch) {
      b.addEventListener("mouseenter", function () { clearTimeout(showT); showT = setTimeout(function () { if (!pinned) showPop(b); }, 70); });
      b.addEventListener("mouseleave", function () { clearTimeout(showT); if (!pinned) hideSoon(); });
      b.addEventListener("focus", function () { if (!pinned && !quietFocus) showPop(b); quietFocus = false; });
      b.addEventListener("blur", function () { if (!pinned) hideSoon(); });
    }
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      if (pinned && popFor === b) closePop(); else showPop(b, true);
    });
  });
  document.addEventListener("click", function (e) {
    if (pop && !pop.contains(e.target)) closePop();
    if (side && !side.contains(e.target)) closeSide();
  });
  window.addEventListener("resize", function () { if (popFor && pop) place(popFor); if (side) placeSide(); });
  window.addEventListener("scroll", function () {
    if (!side) return;
    var r = side.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) closeSide(); /* scrolled past: stop its video */
  }, { passive: true });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (viewer) closeViewer(); else if (gal) closeGallery(); else if (pop) closePop(); else closeSide();
  });
  document.addEventListener("keydown", function (e) {
    var p = pop || side;
    if (!p || viewer || gal || p._n < 2) return;
    if (e.key === "ArrowRight") { e.preventDefault(); popGo(p, p._i + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); popGo(p, p._i - 1); }
  });

  /* ---------- gallery ---------- */
  var gal = null, galFilter = "photo";
  var order = [];
  marks.forEach(function (b) { if (MEDIA[b.dataset.m] && order.indexOf(b.dataset.m) < 0) order.push(b.dataset.m); });

  function isGraphic(id) { var m = MEDIA[id] || {}; return !!(m.graphic || (!itemsOf(id).length && !m.site && m.drawing)); }
  function hasGraphics() { return order.some(isGraphic); }
  function openGallery() {
    closeAll();
    gal = document.createElement("div");
    gal.className = "gal"; gal.setAttribute("role", "dialog"); gal.setAttribute("aria-modal", "true"); gal.setAttribute("aria-label", t("gallery"));
    gal.innerHTML = '<header><h2>' + esc(t("gallery")) + '<span class="gal-dot">' + (LANG === "ja" ? "\u3002" : ".") + '</span></h2><button type="button" class="x">' + esc(t("back")) + '</button></header>' +
      '<div class="filters"><button type="button" data-f="photo">' + esc(t("photos")) + "</button>" + (hasGraphics() ? '<button type="button" data-f="graphic">' + esc(t("graphics")) + "</button>" : "") + '<button type="button" data-f="all">' + esc(t("all")) + '</button></div><div class="grid"></div>';
    document.body.appendChild(gal);
    document.body.style.overflow = "hidden";
    gal.querySelector(".x").addEventListener("click", closeGallery);
    gal.querySelectorAll(".filters button").forEach(function (f) { f.addEventListener("click", function () { galFilter = f.dataset.f; fill(); }); });
    fill();
    gal.querySelector(".x").focus({ preventScroll: true });
  }
  function fill() {
    gal.querySelectorAll(".filters button").forEach(function (f) { f.setAttribute("aria-pressed", String(f.dataset.f === galFilter)); });
    var grid = gal.querySelector(".grid");
    grid.innerHTML = "";
    order.forEach(function (id) {
      var m = MEDIA[id];
      if (!itemsOf(id).length && !m.site && !m.drawing) return; // nothing to show yet
      if (galFilter === "photo" && (m.graphic || !itemsOf(id).length)) return; // Photos: only highlights with real photos or videos
      if (galFilter === "graphic" && !isGraphic(id)) return; // Graphics: drawings, animations and made pictures
      var it = document.createElement("button");
      it.type = "button"; it.className = "item";
      var n = itemsOf(id).length;
      it.innerHTML = mediaHTML(id) + '<div class="cap"><b>' + esc(m.title) + "</b><span>" + esc(n > 1 ? t("seeAll", { n: n }) : t("look")) + "</span></div>";
      it.addEventListener("click", function () { openViewer(id, 0, it, true); });
      grid.appendChild(it);
    });
  }
  function closeGallery() {
    if (!gal) return;
    gal.remove(); gal = null; document.body.style.overflow = "";
    el("open-gallery").focus({ preventScroll: true });
  }
  /* a burst of little stars around a mark, so it's easy to spot after a jump */
  function markSparkle(b) {
    b.querySelectorAll(".spk").forEach(function (x) { x.remove(); });
    var cols = ["tomato", "sunflower", "cobalt", "sage", "lavender", "apricot"];
    for (var i = 0; i < 12; i++) {
      var s = document.createElement("span");
      s.className = "spk"; s.setAttribute("aria-hidden", "true"); s.textContent = "\u2726";
      var a = (i / 12) * Math.PI * 2 + Math.random() * .4, d = 30 + Math.random() * 26;
      s.style.left = (8 + (i * 47) % 84) + "%";
      s.style.setProperty("--dx", Math.round(Math.cos(a) * d) + "px");
      s.style.setProperty("--dy", Math.round(Math.sin(a) * d * .8) + "px");
      s.style.setProperty("--d", (i % 5) * 0.12 + 0.35 + "s");
      s.style.color = "var(--" + cols[i % cols.length] + ")";
      b.appendChild(s);
    }
    setTimeout(function () { b.querySelectorAll(".spk").forEach(function (x) { x.remove(); }); }, 3400);
  }
  function jumpTo(id) {
    closeGallery();
    var b = shownMark(id);
    if (!b) return;
    b.scrollIntoView({ block: "center", behavior: "smooth" });
    b.classList.remove("flash"); void b.offsetWidth; b.classList.add("flash");
    markSparkle(b);
    setTimeout(function () { b.classList.remove("flash"); }, 3300);
    b.focus({ preventScroll: true });
    if (!touch) setTimeout(function () { showPop(b, true); }, 650);
  }
  el("open-gallery").addEventListener("click", openGallery);
  // The photos at the end of the letter open large in the viewer.
  document.querySelectorAll(".end-ph").forEach(function (b) {
    b.addEventListener("click", function () { openViewer("end", +b.dataset.i, b, false); });
  });

  /* ---------- viewer: every photo and video for one highlight ---------- */
  var viewer = null, vId = "", vItems = [], vIdx = 0, vBack = null, vPushed = false;
  function openViewer(id, start, from, fromGallery) {
    closeAll(); closeViewer(true);
    var m = MEDIA[id] || {};
    vId = id; vItems = itemsOf(id); vIdx = Math.max(0, Math.min(start || 0, vItems.length - 1)); vBack = from || null;
    var many = vItems.length > 1;
    viewer = document.createElement("div");
    viewer.className = "viewer" + (many ? " many" : "");
    viewer.setAttribute("role", "dialog"); viewer.setAttribute("aria-modal", "true"); viewer.setAttribute("aria-label", m.title || "");
    viewer.style.setProperty("--c", colorVar(m.color));
    viewer.innerHTML =
      '<header class="v-top"><div class="v-title"><h2>' + esc(m.title || "") + '</h2><span class="v-count" aria-live="polite"></span></div>' +
      '<button type="button" class="x v-close">' + esc(t("close")) + '</button></header>' +
      '<div class="v-stage"><div class="v-frame"></div>' +
      (many ? '<button type="button" class="v-nav v-prev" aria-label="' + t("prev") + '"><span aria-hidden="true">←</span></button><button type="button" class="v-nav v-next" aria-label="' + t("next") + '"><span aria-hidden="true">→</span></button>' : "") +
      "</div>" +
      '<div class="v-foot">' + capHTML(id) +
      (fromGallery && marks.some(function (x) { return x.dataset.m === id; }) ? '<button type="button" class="v-letter">' + esc(t("findIt")) + '</button>' : "") +
      "</div>" +
      (many ? '<div class="v-thumbs" role="tablist" aria-label="' + t("allMedia") + '"></div>' : "");
    document.body.appendChild(viewer);
    document.body.style.overflow = "hidden";
    if (from && from.classList && from.classList.contains("m")) from.classList.add("on");

    viewer.querySelector(".v-close").addEventListener("click", function () { closeViewer(); });
    viewer.addEventListener("click", function (e) { if (e.target === viewer || e.target.classList.contains("v-stage")) closeViewer(); });
    if (many) {
      viewer.querySelector(".v-prev").addEventListener("click", function () { go(-1); });
      viewer.querySelector(".v-next").addEventListener("click", function () { go(1); });
      var strip = viewer.querySelector(".v-thumbs");
      vItems.forEach(function (it, i) {
        var th = document.createElement("button");
        th.type = "button"; th.className = "v-thumb" + (it.video ? " vid" : "");
        th.setAttribute("role", "tab");
        th.setAttribute("aria-label", t(it.video ? "videoN" : "photoN", { i: i + 1, n: vItems.length }));
        th.innerHTML = '<img src="' + (it.video ? it.poster : it.src) + '" alt="" loading="lazy">';
        th.addEventListener("click", function () { show(i); });
        strip.appendChild(th);
      });
    }
    var lt = viewer.querySelector(".v-letter");
    if (lt) lt.addEventListener("click", function () {
      /* leave the viewer's history entry first; going back afterwards would undo the scroll */
      var pushed = vPushed;
      closeViewer(true); closeGallery();
      if (!pushed || !(history.state && history.state.cardViewer)) { jumpTo(id); return; }
      var done = false, goBack = function () { if (done) return; done = true; window.removeEventListener("popstate", goBack); setTimeout(function () { jumpTo(id); }, 40); };
      window.addEventListener("popstate", goBack);
      setTimeout(goBack, 400);
      history.back();
    });
    swipe(viewer.querySelector(".v-stage"));
    show(vIdx);
    viewer.querySelector(".v-close").focus({ preventScroll: true });
    try { history.pushState({ cardViewer: 1 }, ""); vPushed = true; } catch (err) { vPushed = false; }
    extras(id);
  }
  function show(i) {
    if (!viewer) return;
    var frame = viewer.querySelector(".v-frame");
    frame.querySelectorAll("video").forEach(function (v) { v.pause(); });
    var m = MEDIA[vId] || {};
    if (!vItems.length) {
      frame.innerHTML = m.site ? siteHTML(m) : mediaHTML(vId);
      viewer.querySelector(".v-count").textContent = "";
      return;
    }
    vIdx = (i + vItems.length) % vItems.length;
    var it = vItems[vIdx];
    var alt = esc(vId === "end" ? endAlt(vIdx) : m.cap || m.title || "");
    frame.innerHTML = it.video
      ? (m.gif ? gifVid(it) : '<video src="' + it.src + '" poster="' + it.poster + '" controls playsinline preload="metadata"></video>')
      : m.under && !vIdx ? '<div class="fade-pair">' + underHTML(m, it, alt) + "</div>"
      : '<img' + (m.shape === "heart" ? ' class="heart"' : "") + ' src="' + it.src + '" alt="' + alt + '">';
    frame.firstChild.classList.add("v-in");
    if (it.video && !m.gif) wireVideo(frame.firstChild, true);
    var vc = m.caps && viewer.querySelector(".v-foot .ct"); if (vc) vc.innerHTML = capText(m.caps[it.idx] || "");
    viewer.querySelector(".v-count").textContent = vItems.length > 1 ? vIdx + 1 + " / " + vItems.length : "";
    viewer.querySelectorAll(".v-thumb").forEach(function (th, j) {
      th.setAttribute("aria-selected", String(j === vIdx));
      if (j === vIdx) th.scrollIntoView({ block: "nearest", inline: "center" });
    });
    [vIdx + 1, vIdx - 1].forEach(function (j) { // load the neighbours early so swiping feels instant
      var n = vItems[(j + vItems.length) % vItems.length];
      if (n && !n.video) new Image().src = n.src;
    });
  }
  function go(d) { if (vItems.length > 1) show(vIdx + d); }
  function swipe(x) {
    var x0 = null, y0 = 0;
    x.addEventListener("touchstart", function (e) { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
    x.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
      x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function closeViewer(quiet) {
    if (!viewer) return;
    viewer.querySelectorAll("video").forEach(function (v) { v.pause(); });
    viewer.remove(); viewer = null;
    if (!gal) document.body.style.overflow = "";
    if (vBack && vBack.classList) { vBack.classList.remove("on"); if (!quiet) { quietFocus = true; vBack.focus({ preventScroll: true }); } }
    vBack = null;
    if (vPushed) { vPushed = false; if (!quiet && history.state && history.state.cardViewer) history.back(); }
  }
  window.addEventListener("popstate", function () { if (viewer) { vPushed = false; closeViewer(); } });
  document.addEventListener("keydown", function (e) {
    if (!viewer) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
    else if (e.key === "Tab") { // keep the keyboard inside the viewer
      var f = Array.prototype.filter.call(viewer.querySelectorAll("button, a[href], video"), function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  /* ---------- switching language: every word on the page comes from my-card.js or the words above ---------- */
  function shownMark(id) {
    var all = marks.filter(function (x) { return x.dataset.m === id; });
    return all.filter(function (x) { return !x.closest("[hidden]"); })[0] || all[0];
  }
  function endAlt(i) { return pick((END[i] || {}).alt) || pick(CARD.names); }
  function setLang(l, remember) {
    LANG = LANGS.indexOf(l) >= 0 ? l : LANGS[0];
    closeAll(); closeViewer(true); if (gal) closeGallery();
    applyText();
    document.documentElement.lang = LANG;
    var greet = pick(CARD.greeting) || "Happy|Holidays!";
    document.title = [plain(greet), pick(CARD.year), pick(CARD.names)].filter(Boolean).join(" · ");
    LANGS.forEach(function (x) { document.querySelectorAll(".lang-" + x).forEach(function (e) { e.hidden = x !== LANG; }); });
    el("year").textContent = pick(CARD.year);
    el("year").hidden = !pick(CARD.year);
    el("wordmark").innerHTML = wordmark(greet);
    el("from").textContent = pick(CARD.from);
    document.querySelectorAll(".bar-link").forEach(function (a) { var l = BAR_LINKS[+a.dataset.i]; a.querySelector("span").textContent = pick(l.text) || l.href; });
    var tl = document.querySelector(".bar-tog-l"); if (tl) tl.setAttribute("aria-label", t("showLinks"));
    var tr = document.querySelector(".bar-tog-r"); if (tr) tr.setAttribute("aria-label", t("showMenu"));
    var lc = document.querySelector(".bar-tog .lc"); if (lc) lc.textContent = LANG.toUpperCase();
    var pl = document.querySelector("#playlist .mt-t"); if (pl) pl.textContent = pick(PLAYLIST.text) || PLAYLIST.href;
    document.querySelectorAll(".end-fig figcaption").forEach(function (f) { var b = f.parentNode.querySelector(".end-ph"); f.textContent = pick(END[+b.dataset.i].caption); });
    var cp = el("footer-copy"); if (cp) cp.textContent = pick(CARD.copyright) || "\u00a9 " + [pick(CARD.year), pick(CARD.names)].filter(Boolean).join(" ");
    el("open-gallery").textContent = t("gallery");
    var ls = document.querySelector(".lang-switch"); if (ls) ls.setAttribute("aria-label", t("language"));
    var fb = el("font-btn"); if (fb) fb.setAttribute("aria-label", t("fontBtn"));
    var fh = el("font-menu-h"); if (fh) fh.textContent = t("font");
    el("things").setAttribute("aria-label", t("ornaments"));
    document.querySelectorAll(".thing").forEach(function (th) { var o = ORN[th.dataset.orn]; var name = o[LANG] || o.en; th.title = name; th.querySelector("svg").setAttribute("aria-label", name); });
    document.querySelectorAll(".end-ph").forEach(function (b, i) { var a = endAlt(i); b.querySelector("img").alt = a; b.setAttribute("aria-label", a); });
    el("footer-text").textContent = pick(CARD.footer) || [pick(CARD.names), pick(CARD.year)].filter(Boolean).join(" · ");
    setHint();
    document.querySelectorAll(".lang-switch button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.lang === LANG)); });
    if (remember) save("lang", LANG);
  }
  document.querySelectorAll(".lang-switch button").forEach(function (b) {
    b.addEventListener("click", function (e) { e.stopPropagation(); if (b.dataset.lang !== LANG) setLang(b.dataset.lang, true); });
  });
  setLang(LANG, false);

  /* ---------- font picker (the first font in the list is the one people see first) ---------- */
  var fontBtn = el("font-btn"), fontMenu = el("font-menu");
  function setFont(i, remember) {
    i = +i; if (!(i >= 0 && i < LETTER_FONTS.length)) i = 0;
    SANS = LETTER_FONTS[i];
    rootStyle.setProperty("--sans", fontStack(SANS, SANS_FB));
    if (fontMenu) fontMenu.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-checked", String(+b.dataset.font === i)); b.tabIndex = +b.dataset.font === i ? 0 : -1; });
    if (remember) save("font", String(i));
  }
  function fontMenuOpen(open) {
    fontMenu.hidden = !open; fontBtn.setAttribute("aria-expanded", String(open));
    if (open) { var c = fontMenu.querySelector('[aria-checked="true"]'); if (c) c.focus(); }
  }
  setFont(load("font") || 0, false);
  if (fontBtn && fontMenu) {
    fontBtn.addEventListener("click", function (e) { e.stopPropagation(); fontMenuOpen(fontMenu.hidden); });
    fontMenu.addEventListener("click", function (e) { e.stopPropagation(); });
    fontMenu.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { setFont(b.dataset.font, true); fontMenuOpen(false); fontBtn.focus(); });
    });
    fontMenu.addEventListener("keydown", function (e) {
      var bs = Array.prototype.slice.call(fontMenu.querySelectorAll("button")), i = bs.indexOf(document.activeElement);
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
      else if (e.key === "Escape") { fontMenuOpen(false); fontBtn.focus(); }
    });
    document.addEventListener("click", function () { if (!fontMenu.hidden) fontMenuOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !fontMenu.hidden) { fontMenuOpen(false); fontBtn.focus(); } });
  }

  /* ---------- top bar: folds into two edge tabs when it would sit over the letter ---------- */
  (function () {
    var bar = el("bar"), letter = el("letter");
    var sides = [["bar-l", ".bar-tog-l"], ["bar-r", ".bar-tog-r"]].map(function (x) {
      return { panel: el(x[0]), tog: bar.querySelector(x[1]) };
    }).filter(function (o) { return o.panel && o.tog; });
    if (!sides.length) return;
    function openSide(side, open, focusIt) {
      sides.forEach(function (o) {
        var on = o === side && open;
        o.panel.classList.toggle("open", on);
        o.tog.setAttribute("aria-expanded", String(on));
        o.panel.inert = bar.classList.contains("fold") && !on;
      });
      if (open && focusIt) { var f = side.panel.querySelector("a, button"); if (f) f.focus(); }
    }
    function isOpen() { return sides.some(function (o) { return o.panel.classList.contains("open"); }); }
    /* the full bar fits when each side clears the letter's text by 12px */
    var overlap = false, barH = 70;
    function fit() {
      var wasFold = bar.classList.contains("fold");
      bar.classList.remove("fold");
      sides.forEach(function (o) { o.panel.inert = false; });
      var lr = letter.getBoundingClientRect(), cs = getComputedStyle(letter);
      var textL = lr.left + parseFloat(cs.paddingLeft || 0), textR = lr.right - parseFloat(cs.paddingRight || 0);
      var l = el("bar-l").getBoundingClientRect(), r = el("bar-r").getBoundingClientRect();
      overlap = (l.width > 0 && l.right + 12 > textL) || r.left - 12 < textR;
      barH = bar.getBoundingClientRect().bottom;
      if (wasFold) bar.classList.add("fold");
      apply(true);
    }
    /* the full bar shows at the top; it folds only once the letter scrolls up to it */
    function apply(force) {
      var fold = overlap && letter.getBoundingClientRect().top < barH + 8;
      if (!force && fold === bar.classList.contains("fold")) return;
      bar.classList.toggle("fold", fold);
      sides.forEach(function (o) { o.tog.hidden = !fold; });
      if (fold) openSide(null, false); else sides.forEach(function (o) { o.panel.classList.remove("open"); o.tog.setAttribute("aria-expanded", "false"); o.panel.inert = false; });
    }
    var raf = 0, y0 = 0;
    window.addEventListener("scroll", function () {
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; apply(false); });
      if (isOpen() && Math.abs(window.scrollY - y0) > 40) openSide(null, false); // scrolling closes an open tab
      if (!isOpen()) y0 = window.scrollY;
    }, { passive: true });
    sides.forEach(function (o) {
      o.tog.addEventListener("click", function (e) { e.stopPropagation(); y0 = window.scrollY; openSide(o, !o.panel.classList.contains("open"), e.detail === 0); });
      o.panel.addEventListener("click", function (e) {
        /* a link or the gallery closes it; the language and font buttons keep it open */
        if (bar.classList.contains("fold") && e.target.closest("a, .gallery-btn")) openSide(null, false);
      });
    });
    document.addEventListener("click", function (e) { if (isOpen() && !e.target.closest(".bar-l, .bar-r, .font-menu")) openSide(null, false); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !isOpen()) return;
      var o = sides.filter(function (x) { return x.panel.classList.contains("open"); })[0];
      openSide(null, false); if (o) o.tog.focus();
    });
    var rt = 0;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(fit, 80); });
    document.querySelectorAll(".lang-switch button").forEach(function (b) { b.addEventListener("click", function () { setTimeout(fit, 0); }); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    fit();
  })();

  /* ---------- little effects ---------- */
  function still() { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function drop(x, ms) { document.body.appendChild(x); setTimeout(function () { x.remove(); }, ms); }
  function confetti() {
    if (still()) return;
    for (var i = 0; i < 70; i++) {
      var c = document.createElement("i");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = "var(--" + PALETTE[i % PALETTE.length] + ")";
      c.style.animationDuration = 1.6 + Math.random() * 1.8 + "s";
      c.style.animationDelay = Math.random() * 0.3 + "s";
      drop(c, 4000);
    }
  }
  function fish() {
    if (still()) return;
    var f = document.createElement("div");
    f.className = "fish"; f.textContent = "🐟"; f.setAttribute("aria-hidden", "true");
    drop(f, 3600);
  }
  var SKIN = "#efcfa8", HAIR = "#1f1a17", SHIRT = "#d1a646", PANTS = "#6f8fae";
  function fig(body) { return '<svg viewBox="0 0 120 120" fill="none" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' + body + "</svg>"; }
  function head(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="10" fill="' + SKIN + '"/><path d="M' + (x - 10.5) + " " + (y + 1) + "a10.5 10.5 0 0 1 21 0l-1.5-4.5h-18Z" + '" fill="' + HAIR + '"/>'; }
  /* the "lazy" drawing: a little person naps, does yoga, then has a glass of wine */
  function lazyHTML() {
    var nap = fig('<path d="M8 92h104" stroke-width="2.5"/><rect x="12" y="70" width="28" height="16" rx="7" fill="' + PAPER + '"/>' + head(28, 66) +
      '<path d="M23 67q3 2 6 0" stroke-width="2.2"/><rect x="38" y="62" width="44" height="18" rx="9" fill="' + SHIRT + '"/><rect x="78" y="66" width="30" height="12" rx="6" fill="' + PANTS + '"/>' +
      '<g class="zz" fill="' + INK + '" stroke="none" font-family="' + esc(HEAD) + ', serif"><text x="44" y="48" font-size="14">z</text><text x="56" y="36" font-size="18">z</text><text x="70" y="22" font-size="22">z</text></g>');
    var yoga = fig('<path d="M28 108h64" stroke="#b3a3cc" stroke-width="7"/>' +
      '<path d="M54 50L42 32L58 12M66 50L78 32L62 12" stroke-width="3.5"/><rect x="49" y="44" width="22" height="32" rx="9" fill="' + SHIRT + '"/>' + head(60, 34) +
      '<path d="M55 35q2 1.5 4 0M61 35q2 1.5 4 0" stroke-width="2"/><path d="M57 39q3 2 6 0" stroke-width="2"/>' +
      '<path d="M57 76V106" stroke="' + PANTS + '" stroke-width="7"/><path d="M64 76L80 88L62 93" stroke="' + PANTS + '" stroke-width="7"/>');
    var wine = fig('<ellipse cx="50" cy="98" rx="38" ry="14" fill="#b3a3cc"/><path d="M58 86h22v16" stroke="' + PANTS + '" stroke-width="7"/>' +
      '<rect x="38" y="56" width="24" height="32" rx="10" fill="' + SHIRT + '"/>' + head(50, 44) + '<path d="M45 45q2 1.5 4 0M52 45q2 1.5 4 0" stroke-width="2"/><path d="M46 50q4 3 8 0" stroke-width="2"/>' +
      '<path d="M58 66L74 64L80 52" stroke-width="3.5"/><path d="M75.5 35h13c-1 6-3 9-6.5 9s-5.5-3-6.5-9z" fill="#b5523b" stroke="none"/><path d="M74 28h16c0 11-3 16-8 16s-8-5-8-16zM82 44v8M77 52h10"/>' +
      '<path class="hrt" transform="translate(98 24)" d="M0 6C-10-1-9-11 0-6 9-11 10-1 0 6Z" fill="#d29b95" stroke-width="2"/>');
    return '<div class="lazy-a"><div class="f f1">' + nap + '</div><div class="f f2">' + yoga + '</div><div class="f f3">' + wine + "</div></div>";
  }
  /* a plane flies across */
  function plane() {
    if (still()) return;
    var p = document.createElement("div");
    p.className = "fx-plane"; p.setAttribute("aria-hidden", "true");
    p.innerHTML = '<svg viewBox="0 0 80 80" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">' + ORN.plane.svg + "</svg>";
    drop(p, 4400);
  }
  /* sparkles around the highlight */
  function sparkle(from) {
    if (still()) return;
    var r = from && from.getBoundingClientRect ? from.getBoundingClientRect() : { left: innerWidth / 2 - 60, top: innerHeight / 2, width: 120, height: 20 };
    var cols = ["#d1a646", "#d29b95", "#b3a3cc", "#fbf8f2", "#cc8461"];
    for (var i = 0; i < 22; i++) {
      var s = document.createElement("span");
      s.className = "fx-spark"; s.setAttribute("aria-hidden", "true");
      s.textContent = i % 3 ? "✦" : "✧";
      s.style.left = r.left - 90 + Math.random() * (r.width + 180) + "px";
      s.style.top = r.top - 260 + Math.random() * 320 + "px";
      s.style.color = cols[i % cols.length];
      s.style.fontSize = 12 + Math.random() * 20 + "px";
      s.style.animationDelay = Math.random() * 0.9 + "s";
      drop(s, 2600);
    }
  }
  /* things rain down: presents, snow, tacos, whatever you list */
  function rain(things, n) {
    if (still() || !things.length) return;
    for (var i = 0; i < n; i++) {
      var e = document.createElement("span");
      e.className = "fx-rain"; e.setAttribute("aria-hidden", "true");
      e.textContent = things[i % things.length];
      e.style.left = Math.random() * 96 + "vw";
      e.style.fontSize = 20 + Math.random() * 22 + "px";
      e.style.animationDuration = 2.2 + Math.random() * 2 + "s";
      e.style.animationDelay = Math.random() * 1.1 + "s";
      drop(e, 5600);
    }
  }
  /* little banners float across the screen */
  function banners(list) {
    if (still()) return;
    var bg = ["#b5523b", "#2b2622", "#6f8fae", "#4d7a55", "#a8714f"];
    list.slice(0, 5).forEach(function (txt, i) {
      var b = document.createElement("span");
      b.className = "fx-phrase"; b.setAttribute("aria-hidden", "true");
      b.textContent = txt;
      b.style.background = bg[i % bg.length]; b.style.top = 18 + i * (60 / Math.max(1, Math.min(5, list.length))) + "%"; b.style.animationDelay = i * 0.7 + "s";
      drop(b, 6400 + i * 700);
    });
  }
  /* wiggly words pop up all over the page, keeping clear of the popup */
  function wiggly(list) {
    if (still() || !list.length) return;
    var box = pop || side ? (pop || side).getBoundingClientRect() : null;
    var cols = ["#b5523b", "#6f8fae", "#4d7a55", "#b3a3cc", "#cc8461", INK];
    for (var i = 0; i < 16; i++) {
      var w0 = document.createElement("span");
      w0.className = "fx-king"; w0.setAttribute("aria-hidden", "true");
      w0.textContent = list[i % list.length];
      var fs = 16 + Math.random() * 18, w = fs * 0.55 * w0.textContent.length, h = fs * 1.6, x = 0, y = 0;
      for (var k = 0; k < 40; k++) {
        x = 8 + Math.random() * Math.max(10, innerWidth - w - 16);
        y = 60 + Math.random() * Math.max(10, innerHeight - h - 80);
        if (!box || x + w < box.left - 12 || x > box.right + 12 || y + h < box.top - 12 || y > box.bottom + 12) break;
      }
      w0.style.left = x + "px";
      w0.style.top = y + "px";
      w0.style.color = cols[i % cols.length];
      w0.style.fontSize = fs + "px";
      w0.style.setProperty("--r", (Math.random() * 30 - 15).toFixed(1) + "deg");
      w0.style.animationDelay = (Math.random() * 1.2).toFixed(2) + "s";
      drop(w0, 4800);
    }
  }
})();
