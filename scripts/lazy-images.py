"""Marks pictures far below a card's first screen as loading="lazy", so on a slow connection the cover loads
first and the rest follows as the guest scrolls. The list comes from a browser scan of each card (lazy.json:
{slug: [src, ...]}). Usage: python3 scripts/lazy-images.py lazy.json"""
import json, re, sys, os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'cards')
plan = json.load(open(sys.argv[1]))
total = 0
for slug, srcs in plan.items():
    if not srcs: continue
    p = os.path.join(ROOT, slug, 'index.html')
    b = open(p, 'rb').read()
    want = set(s.encode() for s in srcs)
    def fix(m):
        global total
        tag = m.group(0)
        src = re.search(rb'\ssrc=["\']([^"\']+)["\']', tag)
        if not src or src.group(1) not in want or re.search(rb'\sloading=', tag): return tag
        total += 1
        return tag[:4] + b' loading="lazy" decoding="async"' + tag[4:]
    nb = re.sub(rb'<img\b[^>]*>', fix, b)
    if nb != b: open(p, 'wb').write(nb)
print(total, 'picture tags marked lazy')
