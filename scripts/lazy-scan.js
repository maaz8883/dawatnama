// For every card: which <img> are far below the first screen when the card opens (safe to load lazily).
const { chromium, devices } = require('playwright'); const fs = require('fs');
const dir = '/home/user/invite-site/public/cards';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'] }); const out = {};
  const slugs = fs.readdirSync(dir).filter((s) => fs.existsSync(`${dir}/${s}/index.html`));
  for (const s of slugs) {
    const p = await ctx.newPage();
    await p.goto(`http://localhost:3100/cards/${s}/index.html`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(800);
    out[s] = await p.evaluate(() => {
      const H = innerHeight, by = {};
      for (const im of document.querySelectorAll('img')) {
        const src = im.getAttribute('src'); if (!src || src.startsWith('data:')) continue;
        const r = im.getBoundingClientRect(), shown = r.width > 0 && r.height > 0;
        const fixed = (() => { for (let e = im; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; })();
        const far = shown && !fixed && r.top + scrollY > 1.3 * H;
        by[src] = (by[src] ?? true) && far;
      }
      return Object.keys(by).filter((k) => by[k]);
    });
    await p.close();
  }
  fs.writeFileSync(process.argv[2] || 'lazy.json', JSON.stringify(out, null, 1));
  const n = Object.values(out).reduce((a, x) => a + x.length, 0);
  console.log(slugs.length, 'cards,', n, 'pictures can wait; e.g. the-swing:', out['the-swing'].join(' '));
  await b.close();
})();
