/*
  The little drawings a highlight can show instead of a photo.
  You don't need to edit this file: pick a drawing by name in my-card.js, for example  drawing: "gift".

  Each drawing is the inside of a 200 x 150 picture. app.js wraps it in the card's ink style.
  To add your own, copy one of the entries below and give it a new name.
*/
(function () {
  window.DRAWINGS = function (o) {
    // o.ink, o.paper: the card's ink and paper colours. o.serif, o.sans: the heading and letter fonts.
    // o.lang: the language being shown. o.words: the words for the "words" drawing.
    var I = o.ink, P = o.paper, T = "#b5523b", C = "#6f8fae", L = "#b3a3cc", A = "#cc8461", Y = "#d1a646", K = "#d29b95", M = "#a7b48f";
    var loop = ' repeatCount="indefinite"';
    function move(values, dur, begin) { return '<animateTransform attributeName="transform" type="translate" values="' + values + '" dur="' + dur + '"' + (begin ? ' begin="' + begin + '"' : "") + loop + "/>"; }
    function scale(values, dur) { return '<animateTransform attributeName="transform" type="scale" additive="sum" values="' + values + '" dur="' + dur + '"' + loop + "/>"; }
    function snow(x, dur, begin) { return '<circle cx="' + x + '" cy="-6" r="2.6" fill="' + P + '" stroke="' + I + '" stroke-width="1">' + move("0 0;-6 80;4 165", dur, begin) + "</circle>"; }
    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    var es = o.lang === "es", ja = o.lang === "ja";

    /* A shiba in a present: the box shakes, the lid pops off, the shiba jumps out, sparkles float up and a
       balloon opens with up to three short lines, which stay up about six seconds. One 10 second loop.
       Set the lines with  drawing: { shiba: "LINE ONE|LINE TWO|LINE THREE" }  */
    function shiba(lines, size, font) {
      var DS = 10, D = DS + "s", SH = "#cf9358", CR = "#fff4e4";
      function tl(attr, type, pts, extra) {
        if (pts[0][0] !== 0) pts = [[0, pts[0][1]]].concat(pts);
        if (pts[pts.length - 1][0] !== DS) pts = pts.concat([[DS, pts[pts.length - 1][1]]]);
        return (type ? '<animateTransform attributeName="transform" type="' + type + '"' + (extra || "") : '<animate attributeName="' + attr + '"') +
          ' values="' + pts.map(function (q) { return q[1]; }).join(";") + '" keyTimes="' + pts.map(function (q) { return +(q[0] / DS).toFixed(4); }).join(";") +
          '" dur="' + D + '"' + loop + "/>";
      }
      var out = "";
      // the balloon, with two little dots leading down toward the shiba
      out += '<g opacity="0">' + tl("opacity", "", [[3.0, 0], [3.3, 1], [9.2, 1], [9.5, 0]]) +
        '<rect x="8" y="2" width="184" height="46" rx="16" fill="' + P + '"/>' +
        '<circle cx="138" cy="53" r="3.2" fill="' + P + '" stroke-width="2"/><circle cx="134" cy="59" r="2.2" fill="' + P + '" stroke-width="2"/>' +
        '<g font-family="' + (font || "Figtree, sans-serif") + '" font-weight="600" fill="' + I + '" stroke="none" text-anchor="middle" font-size="' + size + '">' +
        lines.map(function (t, i) { return '<text x="100" y="' + (17 + i * 13) + '">' + esc(t) + "</text>"; }).join("") + "</g></g>";
      // the shiba, hidden inside the box until it jumps (clipped above the box's rim)
      var eye = function (x) {
        return '<ellipse cx="' + x + '" cy="73" rx="3.6" ry="4.2" fill="' + I + '" stroke="none">' +
          tl("ry", "", [[4.2, 4.2], [4.3, .5], [4.4, 4.2], [7.2, 4.2], [7.3, .5], [7.4, 4.2]]) + "</ellipse>" +
          '<circle cx="' + (x + 1.2) + '" cy="71.4" r="1.4" fill="#fff" stroke="none">' + tl("opacity", "", [[4.2, 1], [4.25, 0], [4.4, 1], [7.2, 1], [7.25, 0], [7.4, 1]]) + "</circle>";
      };
      out += '<defs><clipPath id="hol-clip"><rect x="0" y="0" width="200" height="104"/></clipPath></defs>' +
        '<g clip-path="url(#hol-clip)"><g>' + tl("", "translate", [[1.3, "0 72"], [1.85, "0 -10"], [2.15, "0 7"], [2.35, "0 2"], [2.55, "0 4"], [9.4, "0 4"], [10, "0 72"]]) +
        // a fluffy curled tail, wagging
        '<g>' + tl("", "rotate", [[2.6, "0 118 98"], [3.0, "14 118 98"], [3.4, "-6 118 98"], [3.8, "14 118 98"], [4.2, "0 118 98"], [6.0, "0 118 98"], [6.4, "14 118 98"], [6.8, "-6 118 98"], [7.2, "0 118 98"]]) +
        '<path d="M116 100c12 2 22-6 19-15-2-7-12-7-13 0-1 4 3 6 6 4" fill="' + SH + '" stroke-width="2.5"/><path d="M127 86c2 1 3 3 2 5" stroke="' + CR + '" stroke-width="2.5"/></g>' +
        // a round little body with a cream chest and a red collar
        '<path d="M78 114c0-16 9-24 22-24s22 8 22 24Z" fill="' + SH + '"/><path d="M90 114c0-9 4-14 10-14s10 5 10 14Z" fill="' + CR + '" stroke="none"/>' +
        '<path d="M84 97c10 6 22 6 32 0" stroke="' + T + '" stroke-width="5"/><circle cx="100" cy="103" r="3" fill="' + Y + '" stroke-width="1.8"/>' +
        // the head, tilting now and then
        '<g>' + tl("", "rotate", [[3.0, "0 100 92"], [3.6, "-7 100 92"], [5.0, "-7 100 92"], [5.6, "6 100 92"], [7.0, "6 100 92"], [7.6, "0 100 92"]]) +
        // soft round ears with pink insides
        '<path d="M78 66c-4-9-3-16 1-20 7 2 13 7 16 11Z" fill="' + SH + '"/><path d="M122 66c4-9 3-16-1-20-7 2-13 7-16 11Z" fill="' + SH + '"/>' +
        '<path d="M81 61c-2-5-1-9 1-11 4 2 6 4 8 7Z" fill="' + K + '" stroke="none"/><path d="M119 61c2-5 1-9-1-11-4 2-6 4-8 7Z" fill="' + K + '" stroke="none"/>' +
        // a wide mochi face with the shiba's cream mask, eyebrow dots, big shiny eyes and a tiny smile
        '<path d="M70 76c0-17 13-25 30-25s30 8 30 25c0 12-13 19-30 19s-30-7-30-19Z" fill="' + SH + '"/>' +
        '<path d="M72.5 81c4 8 14 12.5 27.5 12.5s23.5-4.5 27.5-12.5c-6-6-15-7-21-3-2 2-4 3-6.5 3s-4.5-1-6.5-3c-6-4-15-3-21 3Z" fill="' + CR + '" stroke="none"/>' +
        '<circle cx="88" cy="64.5" r="2.4" fill="' + CR + '" stroke="none"/><circle cx="112" cy="64.5" r="2.4" fill="' + CR + '" stroke="none"/>' +
        '<path d="M70 76c0-17 13-25 30-25s30 8 30 25c0 12-13 19-30 19s-30-7-30-19Z"/>' +
        eye(88) + eye(112) +
        '<ellipse cx="100" cy="80.5" rx="3.2" ry="2.3" fill="' + I + '" stroke="none"/>' +
        '<path d="M95.5 84c1.5 2.2 3.5 2.2 4.5 0 1 2.2 3 2.2 4.5 0" stroke-width="1.8"/><path d="M98.4 86c0 3.4 3.2 3.4 3.2 0" fill="' + K + '" stroke-width="1.5"/>' +
        '<g fill="' + K + '" stroke="none" opacity=".85"><ellipse cx="80" cy="82" rx="4.5" ry="2.8"/><ellipse cx="120" cy="82" rx="4.5" ry="2.8"/></g>' +
        "</g></g></g>";
      // the box (shakes, then sits still); paws on the rim once the shiba is out
      var shake = [];
      [0.3, 0.45, 0.6, 0.75, 0.9, 1.05].forEach(function (t, i) { shake.push([t, (i % 2 ? 4 : -4) + " 100 142"]); });
      out += '<g>' + tl("", "rotate", [[0.15, "0 100 142"]].concat(shake, [[1.2, "0 100 142"]])) +
        '<rect x="64" y="104" width="72" height="40" rx="3" fill="' + C + '"/><path d="M100 104v40" stroke="' + Y + '" stroke-width="9"/><path d="M95.5 104v40M104.5 104v40" stroke-width="2"/>' +
        '<g opacity="0">' + tl("opacity", "", [[2.1, 0], [2.15, 1], [9.35, 1], [9.4, 0]]) +
        '<ellipse cx="88" cy="104" rx="7" ry="4.8" fill="' + CR + '" stroke-width="2.5"/><ellipse cx="112" cy="104" rx="7" ry="4.8" fill="' + CR + '" stroke-width="2.5"/>' +
        '<path d="M86 101.5v3M90 101.5v3M110 101.5v3M114 101.5v3" stroke-width="1.4"/></g>' +
        "</g>";
      // the lid: shakes with the box, pops off to the left, then comes back for the next round
      var lidShake = shake.map(function (q) { return [q[0], q[1].replace("142", "104")]; });
      out += '<g>' + tl("", "translate", [[1.3, "0 0"], [1.8, "-26 -46"], [2.5, "-64 10"], [9.7, "-64 10"], [9.71, "0 0"]]) +
        tl("opacity", "", [[1.3, 1], [2.1, 1], [2.5, 0], [9.7, 0], [10, 1]]) +
        '<g>' + tl("", "rotate", [[0.15, "0 100 104"]].concat(lidShake, [[1.2, "0 100 104"], [1.3, "0 100 104"], [2.0, "-40 100 104"], [9.7, "-40 100 104"], [9.71, "0 100 104"]])) +
        '<rect x="58" y="92" width="84" height="14" rx="3" fill="' + C + '"/><path d="M100 92v14" stroke="' + Y + '" stroke-width="9"/>' +
        '<path d="M100 92c-10,-16 -28,-10 -18,0 4,3 18,0 18,0z M100 92c10,-16 28,-10 18,0 -4,3 -18,0 -18,0z" fill="' + Y + '" stroke-width="2.5"/></g></g>';
      // sparkles rising from the shiba to the balloon
      [[68, 0], [132, .1], [86, .25], [114, .35], [58, .5], [142, .6], [100, .15]].forEach(function (q) {
        var a = 2.4 + q[1];
        out += '<g opacity="0">' + tl("opacity", "", [[a, 0], [a + .3, 1], [a + 1.2, 0]]) + tl("", "translate", [[a, "0 0"], [a + 1.2, "0 -40"], [a + 1.21, "0 0"]]) +
          '<path d="M' + q[0] + " 72v10M" + (q[0] - 5) + ' 77h10" stroke="' + Y + '" stroke-width="2.5"/></g>';
      });
      return out;
    }

    return {
      // a wrapped present with a bow
      gift: '<rect x="58" y="62" width="84" height="62" rx="4" fill="' + T + '"/><rect x="52" y="48" width="96" height="18" rx="4" fill="' + T + '"/><path d="M100 48v76" stroke="' + Y + '" stroke-width="10"/><path d="M100 48v76"/><path d="M100 48c-14-22-38-14-26-2 6 6 26 2 26 2zM100 48c14-22 38-14 26-2-6 6-26 2-26 2z" fill="' + Y + '"/><path d="M36 30l4 8M40 30l-4 8M160 24l5 9M165 24l-5 9M168 98l4 8M172 98l-4 8" stroke-width="2.5"/>',

      // a smiling sun
      sun: '<g stroke="' + Y + '" stroke-width="5" stroke-linecap="round"><path d="M100 18v14M100 112v14M46 72h14M140 72h14M62 34l10 10M128 100l10 10M138 34l-10 10M72 100l-10 10"/></g><circle cx="100" cy="72" r="30" fill="' + Y + '" stroke="none"/><path d="M89 66h3M108 66h3" stroke-width="4"/><path d="M88 79c7 8 17 8 24 0" stroke-width="3"/>',

      // a stack of books
      books: '<rect x="50" y="102" width="100" height="20" rx="2" fill="' + A + '"/><rect x="58" y="80" width="90" height="20" rx="2" fill="' + L + '"/><rect x="46" y="58" width="96" height="20" rx="2" fill="' + Y + '"/><path d="M60 68h20M68 90h20M62 112h20"/>',

      // a page with little rays: something new, finished, or "the one"
      page: '<rect x="70" y="40" width="60" height="80" rx="3" fill="' + P + '"/><path d="M80 58h40M80 70h30M80 82h36M80 94h22"/><path d="M100 14v12M140 30l-8 8M160 80h-12M60 30l8 8M40 80h12"/>',

      // a fish
      fish: '<path d="M40 75c25-30 75-30 100 0-25 30-75 30-100 0z" fill="' + P + '"/><path d="M140 75l26-20v40z" fill="' + P + '"/><circle cx="68" cy="70" r="4" fill="' + I + '" stroke="none"/><path d="M28 50c4-2 8 2 4 6M20 40c3-2 6 1 3 4" stroke-width="2"/>',

      // a steaming bowl
      bowl: '<path d="M40 80h120c0 30-25 45-60 45s-60-15-60-45z" fill="' + P + '"/><path d="M80 66c-6-10 6-14 0-26M100 66c-6-10 6-14 0-26M120 66c-6-10 6-14 0-26"/>',

      // a little folded zine
      zine: '<path d="M50 30 L100 40 L100 125 L50 115 Z" fill="' + P + '"/><path d="M100 40 L150 30 L150 115 L100 125 Z" fill="' + P + '"/><path d="M62 52h26M62 64h26M62 76h18M112 52h26M112 64h20M112 76h24"/>',

      // a trip: a route with four stops
      route: '<path d="M120 12c40 10 52 46 30 70-14 16-6 30-24 46-10 9-26 12-36 18" stroke="rgba(43,38,34,.22)" stroke-width="22"/><path d="M128 52l16 6-62 28 4 44" stroke="' + T + '" stroke-width="3.5" stroke-dasharray="7 6"/><g fill="' + I + '" stroke="none"><circle cx="128" cy="52" r="5"/><circle cx="144" cy="58" r="5"/><circle cx="82" cy="86" r="5"/><circle cx="86" cy="130" r="5"/></g>',

      // a plane in the clouds
      plane: '<path d="M30 112h30M44 104h28M128 40h34M140 32h18" stroke-width="2.5"/><g>' + move("0 4;0 -4;0 4", "2.4s") + '<g transform="translate(36 20) scale(1.6)"><path d="M14 37L9 22h8l10 14" fill="' + C + '"/><path d="M8 44c0-6 10-8 20-8h34c8 0 12 4 10 8-2 3-8 4-12 4H17c-6 0-9-1-9-4z" fill="' + C + '"/><path d="M33 43h15L36 62h-9z" fill="' + C + '"/><g fill="' + P + '" stroke="none"><circle cx="40" cy="40.5" r="1.8"/><circle cx="47" cy="40.5" r="1.8"/><circle cx="54" cy="40.5" r="1.8"/></g></g></g>',

      // a beating heart
      heart: '<g transform="translate(100 78)"><g>' + scale("1;1.12;1;1.06;1", "1.2s") + '<path d="M0 34C-46 6-40-34-12-30 -4-29 0-22 0-18 0-22 4-29 12-30 40-34 46 6 0 34Z" fill="' + T + '"/></g></g><path d="M38 36l6 6M44 36l-6 6M156 108l6 6M162 108l-6 6" stroke-width="2.5"/>',

      // a calendar page
      calendar: '<rect x="52" y="30" width="96" height="94" rx="6" fill="' + P + '"/><path d="M52 52h96" /><rect x="52" y="30" width="96" height="22" rx="6" fill="' + T + '"/><path d="M76 22v16M124 22v16" stroke-width="4"/><g fill="' + I + '" stroke="none"><circle cx="72" cy="68" r="3"/><circle cx="90" cy="68" r="3"/><circle cx="108" cy="68" r="3"/><circle cx="126" cy="68" r="3"/><circle cx="72" cy="86" r="3"/><circle cx="90" cy="86" r="3"/><circle cx="126" cy="86" r="3"/><circle cx="72" cy="104" r="3"/><circle cx="90" cy="104" r="3"/><circle cx="108" cy="104" r="3"/></g><circle cx="108" cy="86" r="8" stroke="' + T + '"/>',

      // snow falling on a little house
      snow: '<path d="M20 132h160" stroke-width="2.5"/><path d="M64 132V88l36-28 36 28v44z" fill="' + P + '"/><path d="M56 94l44-38 44 38" stroke-width="4"/><rect x="90" y="104" width="20" height="28" rx="2" fill="' + A + '"/><rect x="72" y="96" width="12" height="12" fill="' + Y + '"/><rect x="116" y="96" width="12" height="12" fill="' + Y + '"/>' +
        snow(24, "4.2s") + snow(52, "5s", "-1.2s") + snow(150, "4.6s", "-2.4s") + snow(178, "5.4s", "-3.1s") + snow(112, "4.8s", "-0.6s") + snow(84, "5.2s", "-2s"),

      // a progress bar that has barely moved
      loading: '<rect x="30" y="66" width="140" height="18" rx="9" fill="' + P + '"/><rect x="30" y="66" width="12" height="18" rx="9" fill="' + I + '"/><g fill="' + I + '" stroke="none" font-family="' + esc(o.sans) + '" font-size="12" font-weight="600"><text x="30" y="56">' + (es ? "Cargando… 3%" : ja ? "読み込み中… 3%" : "Loading… 3%") + '</text><text x="30" y="104" font-weight="400">' + (es ? "tiempo estimado: " : ja ? "推定時間：" : "estimated time: ") + "¯\\_(ツ)_/¯</text></g>",

      // a little party: balloons
      balloons: '<path d="M70 82c-4 20 8 30 2 52M100 74c2 22-6 34 0 60M130 82c4 20-8 30-2 52" stroke-width="2"/><g>' + move("0 0;0 -5;0 0", "3s") + '<ellipse cx="70" cy="58" rx="20" ry="25" fill="' + L + '"/><ellipse cx="130" cy="58" rx="20" ry="25" fill="' + M + '"/></g><g>' + move("0 -3;0 3;0 -3", "2.6s") + '<ellipse cx="100" cy="48" rx="22" ry="27" fill="' + T + '"/></g><path d="M40 30l4 8M44 30l-4 8M160 116l4 8M164 116l-4 8" stroke-width="2.5"/><circle cx="34" cy="110" r="3" fill="' + Y + '" stroke="none"/><circle cx="168" cy="32" r="3" fill="' + K + '" stroke="none"/>',

      // the shiba in a present, with your words in a balloon (see above)
      shiba: (function () {
        var lines = String(o.words || "").split("|").slice(0, 3);
        var longest = Math.max.apply(null, lines.map(function (l) { return l.length; }).concat([1]));
        var size = Math.max(7, Math.min(12, Math.floor(300 / longest)));
        return shiba(lines, size, esc(o.sans));
      })(),

      // a sun that winks, then sips a drink through a paper straw. Looks best with drawingSize: "round".
      sunny: '<g class="op-sun"><g stroke="' + Y + '" stroke-width="5"><path d="M88 20v12M88 108v12M30 70h12M55 37l8 8M121 37l-8 8M55 103l8-8M121 103l-8-8"/></g><circle cx="88" cy="70" r="28" fill="' + Y + '" stroke="none"/><g fill="' + K + '" stroke="none" opacity=".75"><circle class="op-cheek" cx="71" cy="76" r="4.5"/><circle class="op-cheek" cx="105" cy="76" r="4.5"/></g><g class="op-eyes" fill="' + I + '" stroke="none"><ellipse cx="79" cy="63" rx="2.6" ry="3.4"/><ellipse class="op-wink" cx="97" cy="63" rx="2.6" ry="3.4"/></g><path class="op-happy" d="M75 64q4-5 8 0M93 64q4-5 8 0" stroke-width="2.6"/><path class="op-smile" d="M77 76c6 7 16 7 22 0" stroke-width="3"/><circle class="op-pucker" cx="92" cy="79" r="3.4" fill="' + I + '" stroke="none"/></g><g class="op-drink"><clipPath id="op-cup"><path d="M128 89H164L146 106Z"/></clipPath><g clip-path="url(#op-cup)"><rect class="op-liq" x="124" y="88" width="44" height="22" fill="' + T + '" stroke="none"/></g><path d="M150 101L141 68L97 79" stroke-width="7.5"/><path d="M150 101L141 68L97 79" stroke="' + P + '" stroke-width="4.5"/><path d="M150 101L141 68L97 79" stroke="' + T + '" stroke-width="4.5" stroke-dasharray="3 3.5" stroke-linecap="butt"/><path d="M124 86H168L146 108ZM146 108v16M134 124h24" stroke-width="2.6"/><path d="M156 86a8 8 0 0 1 16 0z" fill="' + M + '" stroke-width="2.2"/></g>',

      // big words, slightly tilted, with a wavy line under them. Set the words with  drawing: { words: "JUST|KIDDING!" }
      words: (function () {
        var lines = String(o.words || "").split("|").slice(0, 3);
        var size = lines.length > 2 ? 30 : 38, gap = size * 1.12, top = 75 - (lines.length - 1) * gap / 2 + size * .35;
        return '<g font-family="' + esc(o.serif) + '" fill="' + I + '" stroke="none" text-anchor="middle">' + lines.map(function (l, i) {
          var y = Math.round(top + i * gap);
          return '<text x="100" y="' + y + '" font-size="' + size + '" transform="rotate(-6 100 ' + y + ')" textLength="' + Math.min(180, l.length * size * .62) + '" lengthAdjust="spacingAndGlyphs">' + esc(l) + "</text>";
        }).join("") + '</g><path d="M30 132c20-8 40 8 60 0s40-8 60 0 30 4 30 4" stroke="' + T + '" stroke-width="3"/>';
      })()
    };
  };
})();
