/* DawatBhejo: first things first. On a slow connection a card's cover picture, its videos and its music all
   start downloading at once, so the cover the guest is looking at arrives last. Until the page's pictures have
   loaded (or the guest first touches the card), sounds and videos wait their turn; nothing is made smaller,
   and anything the card plays before then still loads at once. */
(function () {
  var released = false, waiting = [], held = [];
  function release() {
    if (released) return;
    released = true;
    for (var i = 0; i < held.length; i++) {
      var m = held[i];
      if (m.preload === "none" && m.__dwPre) { m.preload = m.__dwPre; if (m.paused && m.networkState !== 2) try { m.load(); } catch (_) {} }
    }
    held = [];
    var w = waiting; waiting = [];
    for (var j = 0; j < w.length; j++) w[j]();
  }
  addEventListener("load", function () { setTimeout(release, 50); });
  ["pointerdown", "touchstart", "keydown", "mousedown"].forEach(function (e) { addEventListener(e, release, true); });
  setTimeout(release, 12000);
  function hold(m) {
    if (released || m.__dwHeld) return;
    m.__dwHeld = true;
    var pre = m.getAttribute("preload") || m.preload || "auto";
    if (pre === "none") return;
    m.__dwPre = pre === "" ? "auto" : pre;
    m.preload = "none";
    held.push(m);
    var play = m.play;
    m.play = function () { if (m.preload === "none" && m.__dwPre) { m.preload = m.__dwPre; } return play.apply(m, arguments); };
  }
  // Sounds fetched with fetch() and decoded (tap sounds, background music).
  var F = window.fetch;
  if (F) window.fetch = function (u) {
    var a = arguments, s = typeof u === "string" ? u : (u && u.url) || "";
    if (released || !/\.(mp3|m4a|aac|ogg|wav)(\?|#|$)/i.test(s)) return F.apply(window, a);
    return new Promise(function (ok) { waiting.push(ok); }).then(function () { return F.apply(window, a); });
  };
  // new Audio(src)
  var A = window.Audio;
  if (A) {
    var Wrapped = function (src) { var x = new A(); hold(x); if (src !== undefined) x.src = src; return x; };
    Wrapped.prototype = A.prototype;
    window.Audio = Wrapped;
  }
  // Pictures the card's script writes into the page (events, gallery) load as the guest scrolls near them.
  function lazy(h) { return typeof h === "string" && h.indexOf("<img") >= 0 ? h.replace(/<img(?![^>]*\sloading=)/g, '<img loading="lazy" decoding="async"') : h; }
  var IH = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");
  if (IH && IH.set) Object.defineProperty(Element.prototype, "innerHTML", { configurable: true, enumerable: IH.enumerable, get: IH.get, set: function (h) { IH.set.call(this, released ? h : lazy(h)); } });
  var IA = Element.prototype.insertAdjacentHTML;
  Element.prototype.insertAdjacentHTML = function (w, h) { return IA.call(this, w, released ? h : lazy(h)); };
  // <video> and <audio> in the page, or added by the card's script.
  function scan(n) {
    if (!n || n.nodeType !== 1) return;
    if (n.tagName === "VIDEO" || n.tagName === "AUDIO") hold(n);
    if (n.querySelectorAll) { var l = n.querySelectorAll("video,audio"); for (var i = 0; i < l.length; i++) hold(l[i]); }
  }
  var mo = new MutationObserver(function (rs) {
    if (released) return mo.disconnect();
    for (var i = 0; i < rs.length; i++) for (var j = 0; j < rs[i].addedNodes.length; j++) scan(rs[i].addedNodes[j]);
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });
})();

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

/* DawatBhejo: the customer's own details. The page that shows the card puts them in the address after #dw=
   (base64url JSON). Cards with the shared layout call __dw(CFG) right after their settings, before they draw,
   and the details replace the sample names, families, dates and venues. A live card also passes guests' replies
   and wishes up to the page around it, which saves them. Nothing is sent anywhere else. */
(function () {
  var D = null;
  try {
    var m = /[#&]dw=([^&]+)/.exec(location.hash);
    if (m) {
      var b = m[1].replace(/-/g, "+").replace(/_/g, "/");
      while (b.length % 4) b += "=";
      var bin = atob(b), u = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      D = JSON.parse(new TextDecoder().decode(u));
    }
  } catch (e) { D = null; }
  if (!D || typeof D !== "object") { window.__dw = window.__dwEV = window.__dwT = function () {}; return; }
  // The cards write these words into the page as HTML, and anyone can make a link with its own #dw=, so no
  // value may carry markup: names, dates and places never need < > " or `.
  (function clean(o) {
    for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) {
      if (typeof o[k] === "string") o[k] = o[k].replace(/[<>"`]/g, "").slice(0, 300);
      else if (o[k] && typeof o[k] === "object") clean(o[k]);
    }
  })(D);

  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  var URDU = { nikah: "نکاح", walima: "ولیمہ", mehndi: "مہندی", mehendi: "مہندی", baraat: "بارات", mayun: "مایوں", mayoun: "مایوں", dholki: "ڈھولکی", aqiqah: "عقیقہ", aqeeqah: "عقیقہ", mangni: "منگنی", reception: "ریسیپشن", shaadi: "شادی" };
  var s = function (v, n) { return typeof v === "string" ? v.trim().slice(0, n) : ""; };
  function when(date, time) {
    var d = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
    if (!d) return null;
    var y = +d[1], mo = +d[2], day = +d[3], h = 12, mi = 0;
    var t = /(\d{1,2})(?::(\d{2}))?\s*([AaPp][Mm])?/.exec(time || "");
    if (t) { h = +t[1] % 24; mi = t[2] ? +t[2] : 0; if (t[3]) { h = h % 12; if (/p/i.test(t[3])) h += 12; } }
    var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var at = Date.UTC(y, mo - 1, day, h, mi) - 5 * 3600e3; // Pakistan time, UTC+5
    var iso = function (ms) { return new Date(ms + 5 * 3600e3).toISOString().slice(0, 19) + "+05:00"; };
    var wd = new Date(Date.UTC(y, mo - 1, day)).getUTCDay();
    return {
      start: iso(at), end: iso(at + 3 * 3600e3), day: day, month: MONTHS[mo - 1], year: y,
      long: DAYS[wd] + ", " + day + " " + MONTHS[mo - 1] + " " + y,
      short: DAYS[wd].slice(0, 3) + " " + day + " " + MONTHS[mo - 1].slice(0, 3),
      poster: p2(day) + " · " + p2(mo) + " · " + y,
    };
  }

  function wordSwap(C, pairs) {
    pairs = pairs.filter(function (p) { return p[0] && p[0].length > 2 && p[1] && p[0].toLowerCase() !== p[1].toLowerCase(); });
    if (!pairs.length) return;
    var swap = function (o, key) {
      if (typeof o[key] !== "string") return;
      pairs.forEach(function (p) {
        o[key] = o[key].replace(new RegExp("\\b" + p[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "gi"), p[1]);
      });
    };
    var k;
    if (C.text && C.text.en) for (k in C.text.en) swap(C.text.en, k);
    (C.details || []).forEach(function (d) { if (d && Array.isArray(d.en)) for (var j = 0; j < d.en.length; j++) swap(d.en, j); });
    (C.gallery || []).forEach(function (g) { if (g) swap(g, "en"); });
  }
  function setPlace(C, venue) {
    var parts = venue.split(","), city = parts[parts.length - 1].trim();
    if (!city || !C.text) return;
    if (C.text.en && typeof C.text.en.posterPlace === "string") {
      var pp = C.text.en.posterPlace, dot = pp.lastIndexOf(" · ");
      C.text.en.posterPlace = dot > 0 ? pp.slice(0, dot + 3) + city : city;
    }
    if (C.text.ur && typeof C.text.ur.posterPlace === "string") C.text.ur.posterPlace = "";
  }
  function blank(o) { var r = {}, k; for (k in o) r[k] = ""; return r; }

  /* A card about one person: Aqiqah, Bismillah, bride or groom to be, Dua-e-Khair. */
  function person(C) {
    var V = C.v, oldName = V.name, oldShort = V.nameShort || V.n1 || V.nameB;
    var name = s(D.nameA, 40) || V.name, w = name.split(/\s+/);
    V.name = name; V.n1 = w[0]; V.n2 = w.slice(1).join(" "); V.nameShort = w[0];
    V.nameAr = ""; V.nameUr = ""; V.meanUr = "";
    if (typeof V.nameA === "string") { V.nameA = w[0]; V.nameB = w.slice(1).join(" "); V.nameArShort = ""; V.sig = name; }
    addPair(oldName, name); addPair(oldShort, w[0]);
    if (typeof D.message === "string") V.mean = s(D.message, 160);
    V.families = s(D.hosts, 60);
    C.family = { parents: { en: s(D.parents, 60), ur: "" }, dada: { en: s(D.dada, 60), ur: "" }, nana: { en: s(D.nana, 60), ur: "" } };
    if (D.born && C.born) C.born = { en: [s(D.born.date, 20), s(D.born.time, 20), s(D.born.weight, 20)], ur: ["", "", ""] };
    var e = (Array.isArray(D.events) ? D.events : [])[0], t = e && when(e.date, e.time);
    if (t) {
      var venue = s(e.venue, 80), time = s(e.time, 12), cut = venue.indexOf(","), en = {}, k;
      for (k in C.event.en) en[k] = C.event.en[k];
      var p = t.long.split(", ");
      en.w = t.long + (time ? " · " + time : "");
      en.dow = p[0];
      en.my = t.month + " " + t.year;
      en.p = venue;
      en.venue = cut > 0 ? venue.slice(0, cut).trim() : venue;
      en.addr = cut > 0 ? venue.slice(cut + 1).trim() : "";
      en.short = (V.fnEn ? V.fnEn + " · " : "") + t.short + (time ? ", " + time : "");
      C.event.start = t.start; C.event.end = t.end; C.event.q = venue; C.event.addr = venue;
      C.event.en = en; C.event.ur = blank(en);
      V.posterDate = t.poster;
      if ("mainDay" in V) { V.mainDay = String(t.day); V.mainMonthYear = t.month + " " + t.year; }
      setPlace(C, venue);
    }
    wordSwap(C, [[oldName, name], [oldShort, w[0]]]);
    C.program = []; C.wishes = [];
  }

  window.__dw = function (C) {
    if (C && C.names && C.names.en && C.main && Array.isArray(C.events)) return fajr(C);
    if (C && C.v && typeof C.v.name === "string" && C.family && C.event && C.event.en) return person(C);
    if (!C || !C.v || typeof C.v.nameA !== "string" || !Array.isArray(C.events) || !C.events.length) return;
    var couple = !!C.v.nameB, tpl = C.events, k;
    var oldMain = ((tpl[C.mainEvent || 0] || tpl[0]).en || {}).n || "";
    var list = (Array.isArray(D.events) ? D.events : []).slice(0, 8).filter(function (e) { return e && when(e.date, e.time); });
    if (list.length) {
      C.events = list.map(function (e, i) {
        var t = tpl[i % tpl.length], w = when(e.date, e.time), venue = s(e.venue, 80), time = s(e.time, 12), cut = venue.indexOf(",");
        var o = {}, en = {}, ur = {};
        for (k in t) o[k] = t[k];
        for (k in t.en) { en[k] = t.en[k]; ur[k] = ""; }
        en.n = s(e.name, 30) || t.en.n;
        en.w = w.long + (time ? " · " + time : "");
        en.p = venue;
        en.short = w.short + (time ? ", " + time.replace(":00", "") : "");
        en.venue = cut > 0 ? venue.slice(0, cut).trim() : venue;
        en.addr = cut > 0 ? venue.slice(cut + 1).trim() : "";
        ur.n = URDU[en.n.toLowerCase().replace(/[^a-z]/g, "")] || "";
        o.start = w.start; o.end = w.end; o.q = venue; o.addr = venue; o.en = en; o.ur = ur;
        return o;
      });
      if (!(C.mainEvent < C.events.length)) C.mainEvent = 0;
      var main = list[C.mainEvent || 0], mw = when(main.date, main.time);
      C.v.posterDate = mw.poster; C.v.mainDay = String(mw.day); C.v.mainMonthYear = mw.month + " " + mw.year;
      // The city under the date on the cover: the last part of the main venue ("Pearl Continental, Karachi").
      // Wording that names the sample's main function ("The Nikah", "Until the Aqeeqah") names this one instead.
      wordSwap(C, [[oldMain, C.events[C.mainEvent || 0].en.n]]);
      setPlace(C, s(main.venue, 80));
    }
    var hosts = s(D.hosts, 60);
    C.v.nameA = s(D.nameA, 30) || C.v.nameA;
    C.v.nameB = couple ? s(D.nameB, 30) : "";
    C.v.hijri = "";
    C.v.families = hosts;
    C.v.sig = couple ? C.v.nameA + " & " + C.v.nameB : hosts || C.v.nameA;
    C.families = { en: [s(D.familyA, 60), s(D.familyB, 60)], ur: ["", ""] };
    // The sample couple's story, programme and wishes belong to the sample, not to this family.
    C.story = []; C.program = []; C.wishes = [];
    C.rsvpEndpoint = D.live ? "dawat:rsvp" : "";
  };

  /* Person cards answer with a WhatsApp button to a sample number. Customers' cards get a short reply form
     instead; a live card's reply is saved, a preview just says thank you. */
  function comeForm(guest, btn) {
    if (!btn) return;
    var box = btn.parentElement, st = document.createElement("style");
    st.textContent = "#dw-come{display:grid;gap:10px;width:100%;max-width:340px;margin:14px auto 0;text-align:left}" +
      "#dw-come input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid rgba(0,0,0,.18);background:rgba(255,255,255,.75);font:inherit;font-size:16px;color:inherit}" +
      "#dw-come .row{display:flex;gap:10px;align-items:center}#dw-come .row input{width:84px;text-align:center}" +
      "#dw-come small{opacity:.75}#dw-come .comebtn{border:0;cursor:pointer;width:100%;text-align:center}" +
      "#dw-come .no{background:none;border:0;font:inherit;text-decoration:underline;cursor:pointer;opacity:.8;color:inherit;padding:4px}" +
      "#dw-come .err{color:#b3261e;font-size:14px;margin:0}#dw-thanks{margin:14px auto 0;max-width:30ch;font-size:17px}";
    document.head.appendChild(st);
    var f = document.createElement("form");
    f.id = "dw-come"; f.noValidate = true;
    f.innerHTML = '<input id="dw-name" autocomplete="name" placeholder="Your name" maxlength="60">' +
      '<div class="row"><input id="dw-party" type="number" min="1" max="20" value="1" inputmode="numeric" aria-label="How many of you"><small>of us will come</small></div>' +
      '<p class="err" hidden></p>';
    var yes = btn.cloneNode(true);
    yes.removeAttribute("href"); yes.removeAttribute("target"); yes.removeAttribute("id");
    var b2 = document.createElement("button"); b2.type = "submit"; b2.className = yes.className; b2.innerHTML = yes.innerHTML;
    var no = document.createElement("button"); no.type = "button"; no.className = "no"; no.textContent = "Sorry, we can't come";
    f.appendChild(b2); f.appendChild(no);
    btn.replaceWith(f);
    var nameIn = f.querySelector("#dw-name"), err = f.querySelector(".err");
    if (guest) nameIn.value = guest;
    function send(coming) {
      var n = nameIn.value.trim();
      if (!n) { err.textContent = "Please write your name."; err.hidden = false; nameIn.focus(); return; }
      var party = Math.min(20, Math.max(1, parseInt(f.querySelector("#dw-party").value, 10) || 1));
      if (D.live) post({ dawat: "rsvp", reply: { name: n, attending: coming, guests: coming ? party : 0, functions: "" } });
      var th = document.createElement("p"); th.id = "dw-thanks";
      th.textContent = coming ? "Shukriya, " + n + "! We can't wait to see you." : "Shukriya, " + n + ". You will be missed, and your duas are with us.";
      f.replaceWith(th);
      var p = document.getElementById("comeP"); if (p) p.hidden = true;
    }
    f.addEventListener("submit", function (e) { e.preventDefault(); send(true); });
    no.addEventListener("click", function () { send(false); });
    box.querySelectorAll("a[href*='wa.me']").forEach(function (a) { a.remove(); });
  }

  var post = function (msg) { try { parent.postMessage(msg, "*"); } catch (e) {} };
  if (D.live) {
    var realFetch = window.fetch;
    window.fetch = function (url, opts) {
      if (url === "dawat:rsvp") {
        var reply = {};
        try { reply = JSON.parse((opts && opts.body) || "{}"); } catch (e) {}
        post({ dawat: "rsvp", reply: reply });
        return Promise.resolve(new Response(null, { status: 204 }));
      }
      return realFetch.apply(this, arguments);
    };
    // Runs before the card's own handler, which clears the box.
    document.addEventListener("submit", function (e) {
      if (!e.target || e.target.id !== "gb") return;
      var n = document.getElementById("gb-name"), t = document.getElementById("gb-text");
      if (t && t.value.trim()) post({ dawat: "wish", name: n ? n.value.trim() : "", text: t.value.trim() });
    }, true);
  }

  /* ---------- Text written into the page itself ----------
     Swapped once the card has drawn itself, and again whenever it writes new text. One pass, longest first,
     so a new name that happens to be another sample name is never swapped twice. */
  var domPairs = [], exactPairs = {};
  function addPair(a, b) { a = String(a || "").trim(); b = String(b == null ? "" : b).trim(); if (a.length > 1 && a !== b) domPairs.push([a, b]); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function unesc(t) { return String(t).replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(); }
  function swapper(pairs) {
    var seen = {}, list = [];
    pairs.slice().sort(function (a, b) { return b[0].length - a[0].length; }).forEach(function (p) {
      var k = p[0].toLowerCase(); if (!seen[k]) { seen[k] = 1; list.push(p); }
    });
    if (!list.length) return function (x) { return x; };
    var map = {}, re = new RegExp(list.map(function (p) {
      map[p[0].toLowerCase()] = p[1];
      return (/^\w/.test(p[0]) ? "\\b" : "") + p[0].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + (/\w$/.test(p[0]) ? "\\b" : "");
    }).join("|"), "gi");
    return function (str) {
      return str.replace(re, function (m) {
        var r = map[m.toLowerCase()]; if (r == null) return m;
        return m.length > 1 && m === m.toUpperCase() && m !== m.toLowerCase() ? r.toUpperCase() : r;
      });
    };
  }
  function swapPage() {
    if (!domPairs.length && !Object.keys(exactPairs).length) return;
    var sw = swapper(domPairs), done = new WeakMap();
    var fix = function (n) {
      if (n.nodeType !== 3 || done.get(n) === n.nodeValue) return;
      // Lone numbers and month names are only swapped inside a card's date block, never in the countdown.
      var v = n.nodeValue, t = v.trim(), box = n.parentNode && n.parentNode.closest && n.parentNode.closest(".dd,.date,.under");
      var out = exactPairs[t] != null && box ? v.replace(t, exactPairs[t]) : sw(v);
      if (out !== v) n.nodeValue = out;
      done.set(n, n.nodeValue);
    };
    var walk = function (root) {
      if (root.nodeType === 3) return fix(root);
      if (/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(root.nodeName)) return;
      var it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
      while ((n = it.nextNode())) if (!/^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName)) fix(n);
    };
    walk(document.body);
    document.title = sw(document.title);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === "characterData") fix(m.target); else m.addedNodes.forEach(walk); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- Fajr: names, parents and functions in its own settings ---------- */
  function fajr(C) {
    var A = s(D.nameA, 40), B = s(D.nameB, 40);
    (C.names.en || []).forEach(function (o, i) { addPair(o, i ? B : A); });
    C.names = { en: [A, B], ur: ["", ""] };
    C.parents = { en: [s(D.familyA, 60), s(D.familyB, 60)], ur: ["", ""] };
    C.families = { en: s(D.hosts, 60), ur: "" };
    var tpl = C.events, out = [];
    (Array.isArray(D.events) ? D.events : []).slice(0, 6).forEach(function (e, i) {
      var t = when(e.date, e.time); if (!t) return;
      var venue = s(e.venue, 80), cut = venue.indexOf(","), time = s(e.time, 12), base = tpl[i % tpl.length];
      out.push({ img: base.img, start: t.start, end: t.end, q: venue,
        en: { n: s(e.name, 30) || base.en.n, w: t.long + (time ? " · " + time : ""), p: venue, a: "" },
        ur: { n: "", w: "", p: "", a: "" } });
    });
    if (!out.length) return;
    C.events = out;
    var m = out[0], t0 = when(D.events[0].date, D.events[0].time), parts = m.en.p.split(",");
    C.heroDate = { en: t0.long.split(", ")[0] + " · " + t0.day + " " + t0.month + " " + t0.year + " · " + parts[parts.length - 1].trim(), ur: "" };
    C.main = { start: m.start, day: String(t0.day), en: { fn: m.en.n, my: t0.month + " " + t0.year, hj: "" }, ur: { fn: "", my: "", hj: "" } };
    C.program = []; C.contacts = []; fajrDone = true;
  }
  var fajrDone = false;

  /* ---------- Six cards whose words live in the page (T) and whose functions are a list (EV) ---------- */
  var STAY = "Message us on the family number and we will help with a place to stay.";
  var SPECIAL = {
    bangles: { main: 2, T: { ey: "{fns}", hs: "{span} · {city}", mehNight: "{2n} night", dDone: "See you on the {2n} night", cH: "Until the <em>{2nl}</em>",
      eK: "{Count} {evenings}", pK: "{2dc}", pH: "{2n} <em>night</em>", vK: "{2n} venue", vName: "{2vn}", vAddr: "{2va}", s1: STAY,
      gi1: "Your duas are the real gift. If you wish, there will be a salami box at the {2n}.", cb1: "A choori wali will be at the {2n}. Every lady leaves with a set in her colours.",
      rsK: "Kindly reply by {reply}", foot: "With love, {hosts}" } },
    "drum-night": { main: 2, T: { ey: "{fnsAmp}", hs: "{Count} {nights} of geet, haldi &amp; mehndi", mehndiDay: "{2n} night", cdH: "Until the {2nl}", evH: "{Count} {nights}",
      tlH: "{1n} night", tlS: "{1dc}", chP: "Tap to cheer. The dance-off is on {1n} night.", vName: "{1vn}", vAddr: "{1va}",
      m1: "Ladies, keep a hand free. Our mehndi artist will be there all evening on the {2n} night.", rS: "Kindly reply by {reply}", foot: "With love, {hosts}" } },
    "henna-vine": { main: 1, hide: ["stH", "hH"], T: { swipe: "{swipe}", tlH: "{1n} evening", tlS: "{1dd}", nikah: "{1n}", sat: "{1dow}", evS: "{Count} {evenings}, one forever",
      vName: "{1vn}", vAddr: "{1va}", acc: "Rooms can be arranged for out-of-town family. Message us and we will share the details.", rS: "Kindly reply by {reply}", foot: "With love, {hosts}" } },
    "jasmine-veil": { main: 0, T: { ey: "{fns}", hs: "{CITY} · {MY}", qK: "The {0nl}", nDay: "{0n} · {0dow}", q3: "{0n} mubarak!", cH: "Until the <em>{0nl}</em>", eK: "{Count} {occasions}",
      pK: "{1dc}", pH: "{1n} <em>evening</em>", vK: "{1n} venue", vName: "{1vn}", vAddr: "{1va}", s1: STAY, gi1: "Your duas mean the most to us.",
      t1: "Please be on time for the {1nl}.", rsK: "Kindly reply by {reply}", foot: "With love, {hosts}" } },
    "jewel-box": { main: 0, hide: ["hH"], T: { ey: "{fns}", hs: "{CITY} · {MY}",
      lede: "Like the jewellery our mothers kept for this day, we have kept this moment for you. Please join us as {A} and {B} begin their life together.",
      nDay: "{0n} · {0dow}", cH: "Until the <em>{0nl}</em>", eH: "{Count} <em>{evenings}</em>", pH: "{1n} <em>night</em>", vName: "{1vn}", vAddr: "{1va}", s1: STAY,
      pk1: "Please arrive 15 minutes early for the {1nl}.", rsK: "Kindly reply by {reply}", foot: "With love, {hosts}" } },
    "rose-window": { main: 1, T: { tlH: "{1n} evening", tlS: "{1dd}", nikah: "{1n}", sat: "{1dow}", evS: "{Count} {evenings}, one forever", vName: "{1vn}", vAddr: "{1va}",
      acc: "Rooms can be arranged for out-of-town family. Message us and we will share the details.", rS: "Kindly reply by {reply}", foot: "With love, {hosts}" } },
  };
  var slugM = /\/cards\/([^/]+)\//.exec(location.pathname), SP = slugM && SPECIAL[slugM[1]], spEV = null, spOld = null, spNew = [];
  var WORDS = ["", "One", "Two", "Three", "Four", "Five", "Six"];
  function fmtTime(time, like) { var t = s(time, 12); return /[ap]m/.test(like) ? t.toLowerCase() : t; }
  window.__dwEV = function (EV) {
    if (!SP || !Array.isArray(EV) || !EV.length) return;
    spOld = EV.map(function (e) { return { id: e.id, start: e.start, n: e.en.n, w: e.en.w, p: e.en.p }; });
    var src = Array.isArray(D.events) ? D.events.slice(0, EV.length) : [], tpl = EV.slice(), used = {}, out = [];
    src.forEach(function (e, i) {
      var t = when(e.date, e.time); if (!t) return;
      var name = s(e.name, 30), j = -1;
      tpl.forEach(function (x, k) { if (j < 0 && !used[k] && x.en.n.toLowerCase() === name.toLowerCase()) j = k; });
      if (j < 0) j = i % tpl.length;
      used[j] = 1;
      var base = tpl[j], ev = {}, k, venue = s(e.venue, 80), cut = venue.indexOf(",");
      for (k in base) ev[k] = base[k];
      ev.id = out.some(function (o) { return o.id === base.id; }) ? base.id + i : base.id;
      var en = {}; for (k in base.en) en[k] = base.en[k];
      var dow = t.long.split(", ")[0], sep = /^\w+ · /.test(base.en.w) ? " · " : ", ";
      en.n = name || base.en.n;
      en.w = dow + sep + t.day + " " + t.month + (e.time ? " · " + fmtTime(e.time, base.en.w) : "");
      en.p = venue;
      ev.en = en; ev.ur = {}; for (k in base.ur) ev.ur[k] = ""; ev.ur.n = en.n;
      ev.start = t.start; ev.end = t.end; ev.q = venue;
      out.push(ev);
      spNew.push({ t: t, n: en.n, dow: dow, vn: cut > 0 ? venue.slice(0, cut).trim() : venue, va: cut > 0 ? venue.slice(cut + 1).trim() : "", venue: venue });
    });
    if (!out.length) { spOld = null; return; }
    while (out.length <= SP.main) { out.push(out[out.length - 1]); spNew.push(spNew[spNew.length - 1]); }
    EV.length = 0; out.forEach(function (e) { EV.push(e); });
    spEV = EV;
  };
  window.__dwT = function (T) {
    if (!SP || !spOld || !T || !T.en) return;
    var en = T.en, n = spNew.filter(function (x, i) { return spNew.indexOf(x) === i; }).length, M = spNew[Math.min(SP.main, spNew.length - 1)];
    var A = s(D.nameA, 40), B = s(D.nameB, 40), hosts = s(D.hosts, 60) || "our families";
    var city = (function (v) { var p = v.split(","); return p[p.length - 1].trim(); })(M.venue);
    var oldNames = unesc(en.names || "").split(/\s*&\s*/);
    var days = spNew.slice(0, n), sameMonth = days.every(function (x) { return x.t.month === M.t.month && x.t.year === M.t.year; });
    var dayList = function (j) { var a = days.map(function (x) { return sameMonth ? String(x.t.day) : x.t.day + " " + x.t.month; }); return a.length > 1 ? a.slice(0, -1).join(", ") + " & " + a[a.length - 1] : a[0]; };
    var rep = new Date(Date.parse(M.t.start) - 7 * 864e5 + 5 * 3600e3);
    var V = { A: A, B: B, hosts: hosts, city: city, CITY: city.toUpperCase(), MY: (M.t.month + " " + M.t.year).toUpperCase(),
      fns: days.map(function (x) { return x.n; }).join(" · "),
      fnsAmp: (function (a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " & " + a[a.length - 1] : a[0]; })(days.map(function (x) { return x.n; })),
      span: dayList() + (sameMonth ? " " + M.t.month : "") + " " + M.t.year,
      reply: rep.getUTCDate() + " " + MONTHS[rep.getUTCMonth()],
      Count: WORDS[n] || String(n), count: (WORDS[n] || String(n)).toLowerCase(),
      evenings: n === 1 ? "evening" : "evenings", nights: n === 1 ? "night" : "nights", occasions: n === 1 ? "occasion" : "occasions",
      swipe: n > 1 ? "Swipe for all " + (WORDS[n] || n).toString().toLowerCase() + " evenings" : "" };
    var ev = function (i, k) {
      var x = spNew[Math.min(i, spNew.length - 1)];
      return { n: x.n, nl: x.n.toLowerCase(), dow: x.dow, dc: x.dow + ", " + x.t.day + " " + x.t.month, dd: x.dow + " · " + x.t.day + " " + x.t.month, vn: x.vn, va: x.va }[k];
    };
    var fill = function (tplStr) {
      return tplStr.replace(/\{(\d)?([A-Za-z]+)\}/g, function (m, i, k) { var v = i != null ? ev(+i, k) : V[k]; return v == null ? m : esc(v); });
    };
    // Sample words to swap everywhere: names, families, functions, dates and places.
    addPair(oldNames.join(" & "), A + " & " + B); addPair(oldNames[0], A); addPair(oldNames[1], B);
    addPair(unesc(en.bf || ""), s(D.familyA, 60)); addPair(unesc(en.gf || ""), s(D.familyB, 60));
    addPair(spOld.map(function (x) { return x.n; }).join(" · "), V.fns);
    var od = spOld.map(function (x) { return new Date(Date.parse(x.start) + 5 * 3600e3); });
    var mo = od[Math.min(SP.main, od.length - 1)], oc = spOld[Math.min(SP.main, spOld.length - 1)].p.split(",");
    addPair(oc[oc.length - 1].trim(), city);
    var dots = od.map(function (d) { return d.getUTCDate(); }).join(" · "), ndots = days.map(function (x) { return x.t.day; }).join(" · ");
    addPair(dots + " " + MONTHS[mo.getUTCMonth()].slice(0, 3), ndots + " " + M.t.month.slice(0, 3));
    addPair(dots, ndots);
    spOld.forEach(function (o, i) {
      var x = spNew[Math.min(i, spNew.length - 1)], d = od[i], dw = DAYS[d.getUTCDay()], dm = d.getUTCDate() + " " + MONTHS[d.getUTCMonth()];
      var nm = x.t.day + " " + x.t.month;
      addPair(dw + ", " + dm, x.dow + ", " + nm); addPair(dw + " · " + dm, x.dow + " · " + nm); addPair(dm, nm);
      addPair(d.getUTCDate() + " " + MONTHS[d.getUTCMonth()].slice(0, 3) + " " + d.getUTCFullYear(), x.t.day + " " + x.t.month.slice(0, 3) + " " + x.t.year);
      addPair(o.p, x.venue);
      var c = o.p.indexOf(","); if (c > 0) { addPair(o.p.slice(0, c).trim(), x.vn); if (o.p.slice(c + 1).indexOf(",") > 0) addPair(o.p.slice(c + 1).trim(), x.va); }
    });
    addPair(MONTHS[mo.getUTCMonth()] + " " + mo.getUTCFullYear(), M.t.month + " " + M.t.year);
    exactPairs[("0" + mo.getUTCDate()).slice(-2)] = ("0" + M.t.day).slice(-2);
    exactPairs[String(mo.getUTCDate())] = String(M.t.day);
    exactPairs[MONTHS[mo.getUTCMonth()]] = M.t.month;
    exactPairs[String(mo.getUTCFullYear())] = String(M.t.year);
    exactPairs[DAYS[mo.getUTCDay()]] = M.dow;
    // The dictionary is HTML: swap with escaped words, then lay this card's own lines over it.
    var hsw = swapper(domPairs.map(function (p) { return [esc(p[0]), esc(p[1])]; }));
    for (var k in en) if (typeof en[k] === "string") en[k] = hsw(en[k]);
    en.names = esc(A) + '<span class="amp">&amp;</span>' + esc(B);
    for (k in SP.T) en[k] = fill(SP.T[k]);
    spT = en;
  };
  var spT = null;

  if (SP && D.live) {
    document.addEventListener("submit", function (e) {
      var f = e.target; if (!f) return;
      if (f.id === "rform") {
        var name = (document.getElementById("rname") || {}).value || "", yes = !!(document.getElementById("att-y") || {}).checked;
        var fns = (spEV || []).filter(function (x) { var c = document.getElementById("fn-" + x.id); return c && c.checked; }).map(function (x) { return x.en.n; });
        if (!name.trim() || (yes && !fns.length)) return;
        var g = parseInt((document.getElementById("gc") || {}).textContent, 10) || 1;
        post({ dawat: "rsvp", reply: { name: name.trim(), attending: yes, guests: yes ? g : 0, functions: fns.join(", ") } });
      } else if (f.id === "wf") {
        var t = document.getElementById("wt");
        if (t && t.value.trim()) post({ dawat: "wish", name: s(D.guest, 60) || "A guest", text: t.value.trim() });
      }
    }, true);
  }
  document.addEventListener("DOMContentLoaded", function () {
    ["story", "prog"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.children.length) { var sec = el.closest("section") || el.closest(".sec") || el.parentElement; if (sec) sec.style.display = "none"; }
    });
    // A "with best compliments from" list written into the page holds the sample family's relatives.
    document.querySelectorAll(".sec.compl").forEach(function (e) { e.style.display = "none"; });
    var g = s(D.guest, 60);
    if (g) ["r-name", "gb-name", "rname"].forEach(function (id) { var f = document.getElementById(id); if (f && !f.value) f.value = g; });
    if (SP && spT) {
      // The page is written in English first and only redrawn from T when the language changes: draw it now.
      document.querySelectorAll("[data-k]").forEach(function (e) { var v = spT[e.getAttribute("data-k")]; if (typeof v === "string" && e.innerHTML !== v) e.innerHTML = v; });
    }
    if (SP) {
      // Sample-only parts: the story, the hidden-name game, the heirloom, the sample duas and the demo line.
      (SP.hide || []).forEach(function (k) { var e = document.querySelector('[data-k="' + k + '"]'); var sec = e && e.closest("section"); if (sec) sec.style.display = "none"; });
      document.querySelectorAll("#wishes > *, footer .demo, #rsvp .come").forEach(function (e) { e.style.display = "none"; });
      document.querySelectorAll(".seal").forEach(function (e) { if (e.textContent.trim().length === 1) e.textContent = (s(D.nameA, 40)[0] || "").toUpperCase(); });
      var h = document.querySelector("footer .hash");
      if (h) h.textContent = "#" + (s(D.nameA, 40) + "Weds" + s(D.nameB, 40)).replace(/[^A-Za-z0-9]/g, "");
    } else comeForm(g, document.getElementById("comeBtn") || document.getElementById("waBtn"));
    var ct = document.getElementById("contacts"); if (ct && !ct.children.length) ct.style.display = "none";
    var pg = document.getElementById("s-prog"); if (pg && fajrDone) pg.style.display = "none";
    // The card's own "preview" mark: the site shows its own on previews, and a customer's card has none.
    var wm = document.getElementById("wm"); if (wm) wm.style.display = "none";
    swapPage();
  });
})();
