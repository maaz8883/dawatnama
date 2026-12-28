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
  if (!D || typeof D !== "object") { window.__dw = function () {}; return; }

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
    var V = C.v, oldName = V.name, oldShort = V.nameShort || V.n1;
    var name = s(D.nameA, 40) || V.name, w = name.split(/\s+/);
    V.name = name; V.n1 = w[0]; V.n2 = w.slice(1).join(" "); V.nameShort = w[0];
    V.nameAr = ""; V.nameUr = ""; V.meanUr = "";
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
      setPlace(C, venue);
    }
    wordSwap(C, [[oldName, name], [oldShort, w[0]]]);
    C.program = []; C.wishes = [];
  }

  window.__dw = function (C) {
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
  function comeForm(guest) {
    var btn = document.getElementById("comeBtn");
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
  document.addEventListener("DOMContentLoaded", function () {
    ["story", "prog"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.children.length) { var sec = el.closest("section") || el.closest(".sec") || el.parentElement; if (sec) sec.style.display = "none"; }
    });
    // A "with best compliments from" list written into the page holds the sample family's relatives.
    document.querySelectorAll(".sec.compl").forEach(function (e) { e.style.display = "none"; });
    var g = s(D.guest, 60);
    if (g) ["r-name", "gb-name"].forEach(function (id) { var f = document.getElementById(id); if (f && !f.value) f.value = g; });
    comeForm(g);
  });
})();
