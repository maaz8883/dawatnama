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
const rows = m.cards.map((c) => {
  const o = occasion(c.slug, c.title).replace('Groom to Be', 'Groom to be').replace('Bride to Be', 'Bride to be');
  const img = fs.existsSync(`${outDir}/../public/cards/${c.slug}/img/poster.webp`) ? 'img/poster.webp' : fs.existsSync(`${outDir}/../public/cards/${c.slug}/poster.webp`) || m.alias[`${c.slug}/poster.webp`] ? 'poster.webp' : m.alias[`${c.slug}/img/poster.webp`] ? 'img/poster.webp' : 'poster.webp';
  // Two cards have no cover picture; theirs were captured from the card's opening screen.
  const own = fs.existsSync(`${outDir}/../public/brand/card-posters/${c.slug}.webp`) ? `/brand/card-posters/${c.slug}.webp` : null;
  return { slug: c.slug, name: fixedNames[c.slug] || name(c.slug), occasion: o, group: group(o), poster: own || `/cards/${c.slug}/${img}` };
});
const ts = `// Generated from the licensed card collection by scripts/buildcards.py and scripts/cards-catalog.js. Edit those, not this file.
export type CardGroup = "wedding" | "to-be" | "aqiqah" | "bismillah" | "dua" | "gathering" | "birthday" | "anniversary";
export type CardRow = { slug: string; name: string; occasion: string; group: CardGroup; poster: string };
export const CARD_ROWS: CardRow[] = ${JSON.stringify(rows, null, 1)};
`;
fs.writeFileSync(`${outDir}/cards-data.ts`, ts);
fs.writeFileSync(`${outDir}/card-assets.json`, JSON.stringify(m.alias));
const g = {}; rows.forEach((r) => (g[r.group] = (g[r.group] || 0) + 1)); console.log(rows.length, g);
const missing = rows.filter((r) => !fs.existsSync(`${outDir}/../public${r.poster}`) && !m.alias[r.poster.replace('/cards/', '')]); console.log('posters missing', missing.map((r) => r.slug));
