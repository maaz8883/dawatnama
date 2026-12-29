"""Small cover pictures for the design lists: public/brand/card-thumbs/<slug>.webp, 420 px wide.

The full poster (often 1000+ px, 200-280 KB) stays for the design page; lists show dozens of covers at about
200 px, so they load these instead. Run after scripts/cards-catalog.js:  python3 scripts/card-thumbs.py
"""
import json, os, re, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..')
src = open(os.path.join(ROOT, 'lib', 'card-posters.ts')).read()
posters = json.loads(src[src.index('= {') + 2: src.rindex('}') + 1])
alias = json.load(open(os.path.join(ROOT, 'lib', 'card-assets.json')))
out = os.path.join(ROOT, 'public', 'brand', 'card-thumbs')
os.makedirs(out, exist_ok=True)
total = 0
for slug, poster in posters.items():
    rel = poster.lstrip('/')
    if rel.startswith('cards/'):
        key = rel[len('cards/'):]
        rel = 'cards/' + alias.get(key, key)
    im = Image.open(os.path.join(ROOT, 'public', rel)).convert('RGB')
    w = 420
    if im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
    dst = os.path.join(out, slug + '.webp')
    im.save(dst, 'WEBP', quality=72, method=6)
    total += os.path.getsize(dst)
print(len(posters), 'thumbs,', total // 1024, 'KB in all')
