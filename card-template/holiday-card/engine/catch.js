/* If my-card.js has a typo, remember where, so the card can say so at the top of the page.
   Loaded before my-card.js. */
window.addEventListener("error", function (e) {
  if (e.filename && /my-card\.js/.test(e.filename)) window.__cardError = { line: e.lineno, msg: e.message };
});
