// Browser script for the zine viewer on cards.traviszane.com/<year>. Plain JS in a string (no
// bundling), reading its data from <script id="zine-data">. Wide screens: cover alone, spreads,
// back alone (zineViews in cards.ts is the same rule, tested). Phones: one page, swipe.
export const VIEWER_JS = String.raw`(function () {
  var root = document.querySelector("[data-zine]");
  var el = document.getElementById("zine-data");
  if (!root || !el) return;
  var d = JSON.parse(el.textContent);
  var book = root.querySelector(".book");
  var where = root.querySelector(".where");
  var count = root.querySelector("[data-count]");
  var prevs = root.querySelectorAll("[data-prev]");
  var nexts = root.querySelectorAll("[data-next]");
  var langBtns = root.querySelectorAll("[data-lang]");
  var narrow = window.matchMedia("(max-width: 767px)");
  var page = 1;
  var lang = d.langs[0];
  var pref = ((navigator.languages && navigator.languages[0]) || navigator.language || "").toLowerCase();
  if (pref.indexOf("es") === 0 && d.langs.indexOf("es") >= 0) lang = "es";
  if (pref.indexOf("en") === 0 && d.langs.indexOf("en") >= 0) lang = "en";

  function views() {
    var n = d.pageCount, out = [], p;
    if (narrow.matches || n < 3) { for (p = 1; p <= n; p++) out.push([p]); return out; }
    out.push([1]);
    for (p = 2; p < n; p += 2) out.push(p + 1 < n ? [p, p + 1] : [p]);
    out.push([n]);
    return out;
  }
  function at(vs) { for (var i = 0; i < vs.length; i++) if (vs[i].indexOf(page) >= 0) return i; return 0; }
  function src(l, p) { return "/files/" + d.year + "/pages/" + l + "/" + (p < 10 ? "0" : "") + p + ".webp?v=" + encodeURIComponent(d.v); }
  function label(v) {
    if (v.length === 1 && v[0] === 1) return "Front cover";
    if (v.length === 1 && v[0] === d.pageCount) return "Back cover";
    return v.length === 2 ? "Pages " + v[0] + "–" + v[1] : "Page " + v[0];
  }
  function preload(v) { (v || []).forEach(function (p) { var i = new Image(); i.src = src(lang, p); }); }

  function render() {
    var vs = views(), i = at(vs), v = vs[i];
    book.className = "book" + (v.length === 2 ? " spread" : "");
    book.setAttribute("lang", lang);
    book.innerHTML = "";
    v.forEach(function (p, k) {
      var f = document.createElement("figure");
      f.className = "page" + (v.length === 2 ? (k ? " right" : " left") : "");
      var img = document.createElement("img");
      img.src = src(lang, p);
      img.alt = d.names[lang] + ", page " + p + " of " + d.pageCount;
      img.draggable = false;
      f.appendChild(img);
      var t = (d.text[lang] || [])[p - 1];
      if (t) { var c = document.createElement("figcaption"); c.className = "sr"; c.textContent = t; f.appendChild(c); }
      book.appendChild(f);
    });
    where.innerHTML = "";
    where.appendChild(document.createTextNode(label(v) + " "));
    var s = document.createElement("span"); s.textContent = "· " + d.pageCount + " pages"; where.appendChild(s);
    if (count) count.textContent = (v.length === 2 ? v[0] + "–" + v[1] : v[0]) + " / " + d.pageCount;
    prevs.forEach(function (b) { b.disabled = i === 0; });
    nexts.forEach(function (b) { b.disabled = i === vs.length - 1; });
    langBtns.forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    document.querySelectorAll("[data-l]").forEach(function (e) { e.hidden = e.getAttribute("data-l") !== lang; });
    preload(vs[i + 1]); preload(vs[i - 1]);
  }
  function go(step) {
    var vs = views(), i = Math.min(vs.length - 1, Math.max(0, at(vs) + step));
    page = vs[i][0];
    render();
  }

  prevs.forEach(function (b) { b.addEventListener("click", function () { go(-1); }); });
  nexts.forEach(function (b) { b.addEventListener("click", function () { go(1); }); });
  langBtns.forEach(function (b) { b.addEventListener("click", function () { lang = b.getAttribute("data-lang"); render(); }); });
  document.addEventListener("keydown", function (e) {
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1); else return;
    e.preventDefault();
  });
  var start = null;
  root.addEventListener("touchstart", function (e) { var t = e.touches[0]; start = t ? { x: t.clientX, y: t.clientY } : null; }, { passive: true });
  root.addEventListener("touchend", function (e) {
    var t = e.changedTouches[0]; if (!start || !t) return;
    var dx = t.clientX - start.x, dy = t.clientY - start.y; start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
  });
  var full = root.querySelector("[data-full]");
  if (full) {
    if (!root.requestFullscreen) full.hidden = true;
    full.addEventListener("click", function () {
      if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen();
    });
    document.addEventListener("fullscreenchange", function () {
      var on = document.fullscreenElement === root;
      full.textContent = on ? "✕" : "⤢";
      full.setAttribute("aria-label", on ? "Exit full screen" : "Full screen");
    });
  }
  (narrow.addEventListener ? narrow.addEventListener.bind(narrow, "change") : narrow.addListener.bind(narrow))(render);
  render();
})();`;
