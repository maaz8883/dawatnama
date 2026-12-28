/* DawatBhejo: cards show in English for now. Hides the Urdu switch, and any text whose letters were damaged
   (shown as U+FFFD), so guests never see broken characters. Runs again whenever the card redraws itself. */
(function () {
  var css = document.createElement("style");
  css.textContent = "#lang,#ur{display:none!important}";
  (document.head || document.documentElement).appendChild(css);
  var BAD = /\uFFFD/;
  var RUN = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF\uFFFD?\u200c\u200f\s،۔.!-]*\uFFFD[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF\uFFFD?\u200c\u200f\s،۔.!-]*/g;
  var busy = false;
  function hideIfEmpty(el) {
    while (el && el !== document.body && !el.textContent.trim() && !el.querySelector("img,svg,canvas,video,input,button")) {
      el.style.display = "none";
      el = el.parentElement;
      if (el && el.children.length > 1) break;
    }
  }
  function scrub() {
    if (busy || !document.body) return;
    busy = true;
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), t, list = [];
    while ((t = w.nextNode())) if (BAD.test(t.data)) list.push(t);
    for (var i = 0; i < list.length; i++) {
      var el = list[i].parentElement;
      if (!el || /^(SCRIPT|STYLE|TEXTAREA)$/.test(el.tagName)) continue;
      list[i].data = list[i].data.replace(RUN, " ").replace(/\uFFFD\??/g, "").replace(/\s{2,}/g, " ");
      hideIfEmpty(el);
    }
    var en = document.getElementById("en");
    if (en && en.parentElement && en.parentElement.querySelector("#ur")) en.parentElement.style.display = "none";
    ["placeholder", "aria-label", "title"].forEach(function (a) {
      document.querySelectorAll("[" + a + "]").forEach(function (e) { if (BAD.test(e.getAttribute(a))) e.setAttribute(a, ""); });
    });
    busy = false;
  }
  var queued = false;
  function soon() { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; scrub(); }); } }
  document.addEventListener("DOMContentLoaded", function () {
    scrub();
    new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
})();
