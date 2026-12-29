// Writes lib/cards-data.ts (one entry per card) and lib/card-assets.json (repeat files -> the one copy kept).
const fs = require('fs');
const [manifestPath, cfgPath, outDir] = process.argv.slice(2);
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const name = (s) => s.split('-').map((w) => (['ki', 'e', 'ka'].includes(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ').replace(' E ', '-e-');
const fixedNames = { 'tohfa-e-rehmat': 'Tohfa-e-Rehmat', griha: 'Griha Pravesh', 'shubh-aarambh': 'Shubh Aarambh', 'quran-khwani': 'Quran Khwani', 'chand-tara': 'Chand Tara', 'the-arch': 'The Arch', 'the-scroll': 'The Scroll', 'the-swing': 'The Swing', 'sweet-box': 'Sweet Box', 'rose-sleeve': 'Rose Sleeve', 'emerald-seal': 'Emerald Seal', 'jasmine-veil': 'Sehra', bangles: 'Chooriyan', 'drum-night': 'Dholki Raat', 'henna-vine': 'Mehndi Bel', 'jewel-box': 'Kangan Box', 'rose-window': 'Gulab Jharokha', 'sitara-raat': 'Sitara' };
const special = { bangles: 'Mayun · Dholki · Mehndi', 'drum-night': 'Dholki', 'henna-vine': 'Mehndi', 'jasmine-veil': 'Nikah · Baraat · Walima', 'jewel-box': 'Nikah · Baraat · Walima', 'rose-window': 'Nikah · Baraat · Walima', fajr: 'Baraat' };
function occasion(slug, title) {
  if (special[slug]) return special[slug];
  const t = cfg[slug]?.text?.en?.mainFn || '';
  return t.replace(/^The /, '') || title.split(' · ')[1] || 'Invitation';
}
function group(o) {
  if (/Aqiqah|Aqeeqah/i.test(o)) return 'aqiqah';
  if (/Bismillah/i.test(o)) return 'bismillah';
  if (/to Be/i.test(o)) return 'to-be';
  if (/Dua-e-Khair|Dua‑e‑Khair/i.test(o)) return 'dua';
  if (/Birthday/i.test(o)) return 'birthday';
  if (/Anniversary/i.test(o)) return 'anniversary';
  if (/Milad|Quran|Iftar|Hajj|Umrah|Dua gathering|Ameen/i.test(o)) return 'gathering';
  return 'wedding';
}
// Cards whose settings follow the shared layout (names, families, events) can carry the customer's own details:
// /cards/_lib/dawat.js puts them into the card. Their sample details become the editor's starting values.
function time12(iso) {
  const [h, mi] = iso.slice(11, 16).split(':').map(Number);
  return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
// Fajr keeps the couple, their parents and the functions in its own field names.
function fajr(x) {
  if (!x || !x.names || !x.main || !Array.isArray(x.events) || !x.parents) return null;
  return {
    layout: 'events', wording: 'muslim', nameA: x.names.en[0], nameB: x.names.en[1], hosts: x.families.en || '',
    familyA: x.parents.en[0] || '', familyB: x.parents.en[1] || '', message: '',
    events: x.events.map((e) => ({ name: e.en.n, date: e.start.slice(0, 10), time: time12(e.start), venue: e.en.p })),
  };
}
// Six cards keep their words (T) and functions (EV) in the page. One of the functions (main) has its own section
// (date reveal, countdown), so the card needs at least main + 1 functions, and has room for as many as it shows.
const SPECIAL_MAIN = { bangles: 2, 'drum-night': 2, 'henna-vine': 1, 'jasmine-veil': 0, 'jewel-box': 0, 'rose-window': 1 };
function specialSample(slug) {
  if (!(slug in SPECIAL_MAIN)) return null;
  const vm = require('vm'), h = fs.readFileSync(`${outDir}/../public/cards/${slug}/index.html`, 'utf8');
  const lit = (key) => { const i = h.indexOf(key); let j = i + key.length; while (h[j] !== '[' && h[j] !== '{') j++; let d = 0, q = null, e = false;
    for (let k = j; k < h.length; k++) { const c = h[k]; if (q) { if (e) e = false; else if (c === '\\') e = true; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === '`') q = c; else if (c === '[' || c === '{') d++; else if ((c === ']' || c === '}') && --d === 0) return vm.runInNewContext('(' + h.slice(j, k + 1) + ')', Object.create(null)); } };
  const EV = lit('const EV='), T = lit('const T=').en, plain = (t) => t.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
  const [nameA, nameB] = plain(T.names).split(/\s*&\s*/);
  return {
    layout: 'events', wording: 'muslim', nameA, nameB, hosts: plain(T.foot).replace(/^With love, t/, 'T'),
    familyA: plain(T.bf), familyB: plain(T.gf), message: '', minEvents: SPECIAL_MAIN[slug] + 1, maxEvents: EV.length,
    events: EV.map((e) => ({ name: e.en.n, date: e.start.slice(0, 10), time: time12(e.start), venue: e.en.p })),
  };
}
// Cards about one person (Aqiqah, Bismillah, bride or groom to be, Dua-e-Khair): one name, its line, the family, one day.
function person(x) {
  if (!x || !x.v || typeof x.v.name !== 'string' || !x.family || !x.event) return null;
  const f = (k) => (x.family[k] && x.family[k].en) || '';
  const born = x.born && Array.isArray(x.born.en) && x.born.en[0] ? { date: x.born.en[0], time: x.born.en[1] || '', weight: x.born.en[2] || '' } : undefined;
  return {
    layout: 'person',
    wording: 'muslim', nameA: x.v.name, nameB: '', hosts: x.v.families || '', familyA: '', familyB: '',
    message: x.v.mean || '', parents: f('parents'), dada: f('dada'), nana: f('nana'), ...(born ? { born } : {}),
    events: [{ name: x.v.fnEn || x.event.en.n || (x.text.en.mainFn || 'Invitation').replace(/^The /, ''), date: x.event.start.slice(0, 10), time: time12(x.event.start), venue: x.event.en.p }],
  };
}
function personal(x) {
  if (!x || !x.v || typeof x.v.nameA !== 'string' || !Array.isArray(x.events) || !x.families || !Array.isArray(x.families.en)) return null;
  return {
    layout: 'events',
    wording: 'muslim',
    nameA: x.v.nameA,
    nameB: x.v.nameB || '',
    hosts: x.v.families || '',
    familyA: x.families.en[0] || '',
    familyB: x.families.en[1] || '',
    message: '',
    events: x.events.map((e) => ({ name: e.en.n, date: e.start.slice(0, 10), time: time12(e.start), venue: e.en.p })),
  };
}
const ownSlugs = [...fs.readFileSync(`${outDir}/designs.ts`, 'utf8').matchAll(/slug: "([a-z-]+)"/g)].map((x) => x[1]);
const rows = m.cards.map((c) => {
  const o = occasion(c.slug, c.title).replace('Groom to Be', 'Groom to be').replace('Bride to Be', 'Bride to be');
  const img = fs.existsSync(`${outDir}/../public/cards/${c.slug}/img/poster.webp`) ? 'img/poster.webp' : fs.existsSync(`${outDir}/../public/cards/${c.slug}/poster.webp`) || m.alias[`${c.slug}/poster.webp`] ? 'poster.webp' : m.alias[`${c.slug}/img/poster.webp`] ? 'img/poster.webp' : 'poster.webp';
  // Two cards have no cover picture; theirs were captured from the card's opening screen.
  const own = fs.existsSync(`${outDir}/../public/brand/card-posters/${c.slug}.webp`) ? `/brand/card-posters/${c.slug}.webp` : null;
  const thumb = fs.existsSync(`${outDir}/../public/brand/card-thumbs/${c.slug}.webp`) ? `/brand/card-thumbs/${c.slug}.webp` : undefined;
  const row = { slug: c.slug, name: fixedNames[c.slug] || name(c.slug), occasion: o, group: group(o), poster: own || `/cards/${c.slug}/${img}`, ...(thumb ? { thumb } : {}) };
  // A card named like one of our own designs stays a WhatsApp order: old orders of that design keep its slug.
  const sample = ownSlugs.includes(c.slug) ? null : personal(cfg[c.slug]) || fajr(cfg[c.slug]) || person(cfg[c.slug]) || specialSample(c.slug);
  return sample ? { ...row, sample } : row;
});
const ts = `// Generated from the licensed card collection by scripts/buildcards.py and scripts/cards-catalog.js. Edit those, not this file.
export type CardGroup = "wedding" | "to-be" | "aqiqah" | "bismillah" | "dua" | "gathering" | "birthday" | "anniversary";
export type CardSample = {
  layout: "events" | "person";
  wording: "muslim"; nameA: string; nameB: string; hosts: string; familyA: string; familyB: string; message: string;
  parents?: string; dada?: string; nana?: string; born?: { date: string; time: string; weight: string };
  minEvents?: number; maxEvents?: number;
  events: { name: string; date: string; time: string; venue: string }[];
};
/** \`sample\`: the card takes the customer's own names, families and functions; these are its starting values. */
/** \`thumb\`: a small copy of the poster for lists (scripts/card-thumbs.py). */
export type CardRow = { slug: string; name: string; occasion: string; group: CardGroup; poster: string; thumb?: string; sample?: CardSample };
export const CARD_ROWS: CardRow[] = ${JSON.stringify(rows, null, 1)};
`;
fs.writeFileSync(`${outDir}/cards-data.ts`, ts);
fs.writeFileSync(`${outDir}/card-assets.json`, JSON.stringify(m.alias));
fs.writeFileSync(`${outDir}/card-posters.ts`, `// Generated by scripts/cards-catalog.js. Small enough for the browser: the cover picture of each card.
export const CARD_POSTERS: Record<string, string> = ${JSON.stringify(Object.fromEntries(rows.map((r) => [r.slug, r.thumb || r.poster])))};
`);
console.log('personal', rows.filter((r) => r.sample).length);
const g = {}; rows.forEach((r) => (g[r.group] = (g[r.group] || 0) + 1)); console.log(rows.length, g);
const missing = rows.filter((r) => !fs.existsSync(`${outDir}/../public${r.poster}`) && !m.alias[r.poster.replace('/cards/', '')]); console.log('posters missing', missing.map((r) => r.slug));
