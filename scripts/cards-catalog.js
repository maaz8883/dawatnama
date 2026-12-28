// Writes lib/cards-data.ts (one entry per card) and lib/card-assets.json (repeat files -> the one copy kept).
const fs = require('fs');
const [manifestPath, cfgPath, outDir] = process.argv.slice(2);
const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
const name = (s) => s.split('-').map((w) => (['ki', 'e', 'ka'].includes(w) ? w : w[0].toUpperCase() + w.slice(1))).join(' ').replace(' E ', '-e-');
const fixedNames = { 'tohfa-e-rehmat': 'Tohfa-e-Rehmat', griha: 'Griha Pravesh', 'shubh-aarambh': 'Shubh Aarambh', 'quran-khwani': 'Quran Khwani', 'chand-tara': 'Chand Tara', 'the-arch': 'The Arch', 'the-scroll': 'The Scroll', 'the-swing': 'The Swing', 'sweet-box': 'Sweet Box', 'rose-sleeve': 'Rose Sleeve', 'emerald-seal': 'Emerald Seal', 'jasmine-veil': 'Sehra', bangles: 'Chooriyan', 'drum-night': 'Dholki Raat', 'henna-vine': 'Mehndi Bel', 'jewel-box': 'Kangan Box', 'rose-window': 'Gulab Jharokha' };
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
// Cards about one person (Aqiqah, Bismillah, bride or groom to be, Dua-e-Khair): one name, its line, the family, one day.
function person(x) {
  if (!x || !x.v || typeof x.v.name !== 'string' || !x.family || !x.event || !Array.isArray(x.order)) return null;
  const f = (k) => (x.family[k] && x.family[k].en) || '';
  const born = x.born && Array.isArray(x.born.en) && x.born.en[0] ? { date: x.born.en[0], time: x.born.en[1] || '', weight: x.born.en[2] || '' } : undefined;
  return {
    layout: 'person',
    wording: 'muslim', nameA: x.v.name, nameB: '', hosts: x.v.families || '', familyA: '', familyB: '',
    message: x.v.mean || '', parents: f('parents'), dada: f('dada'), nana: f('nana'), ...(born ? { born } : {}),
    events: [{ name: x.v.fnEn || (x.text.en.mainFn || 'Invitation').replace(/^The /, ''), date: x.event.start.slice(0, 10), time: time12(x.event.start), venue: x.event.en.p }],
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
  const row = { slug: c.slug, name: fixedNames[c.slug] || name(c.slug), occasion: o, group: group(o), poster: own || `/cards/${c.slug}/${img}` };
  // A card named like one of our own designs stays a WhatsApp order: old orders of that design keep its slug.
  const sample = ownSlugs.includes(c.slug) ? null : personal(cfg[c.slug]) || person(cfg[c.slug]);
  return sample ? { ...row, sample } : row;
});
const ts = `// Generated from the licensed card collection by scripts/buildcards.py and scripts/cards-catalog.js. Edit those, not this file.
export type CardGroup = "wedding" | "to-be" | "aqiqah" | "bismillah" | "dua" | "gathering" | "birthday" | "anniversary";
export type CardSample = {
  layout: "events" | "person";
  wording: "muslim"; nameA: string; nameB: string; hosts: string; familyA: string; familyB: string; message: string;
  parents?: string; dada?: string; nana?: string; born?: { date: string; time: string; weight: string };
  events: { name: string; date: string; time: string; venue: string }[];
};
/** \`sample\`: the card takes the customer's own names, families and functions; these are its starting values. */
export type CardRow = { slug: string; name: string; occasion: string; group: CardGroup; poster: string; sample?: CardSample };
export const CARD_ROWS: CardRow[] = ${JSON.stringify(rows, null, 1)};
`;
fs.writeFileSync(`${outDir}/cards-data.ts`, ts);
fs.writeFileSync(`${outDir}/card-assets.json`, JSON.stringify(m.alias));
fs.writeFileSync(`${outDir}/card-posters.ts`, `// Generated by scripts/cards-catalog.js. Small enough for the browser: the cover picture of each card.
export const CARD_POSTERS: Record<string, string> = ${JSON.stringify(Object.fromEntries(rows.map((r) => [r.slug, r.poster])))};
`);
console.log('personal', rows.filter((r) => r.sample).length);
const g = {}; rows.forEach((r) => (g[r.group] = (g[r.group] || 0) + 1)); console.log(rows.length, g);
const missing = rows.filter((r) => !fs.existsSync(`${outDir}/../public${r.poster}`) && !m.alias[r.poster.replace('/cards/', '')]); console.log('posters missing', missing.map((r) => r.slug));
