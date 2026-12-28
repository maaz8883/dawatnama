"""Turns the licensed card demos into DawatBhejo pages under public/cards.

Usage: python3 -I buildcards.py SRC_DEMOS OUT_PUBLIC_CARDS MANIFEST_JSON
- English only: restores Bismillah, verses, duas and short Urdu labels whose bytes check out (arfix), fixes damaged
  symbols, and leaves the rest to /cards/_lib/dawat.js, which hides any text that is still damaged.
- Removes the old owner's analytics, missing scripts and name; points WhatsApp to DawatBhejo; serves GSAP locally.
- Copies each picture, sound and video once; repeats are listed in the manifest and redirected by the site.
"""
import hashlib, json, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import arfix

SRC, OUT, MANIFEST = sys.argv[1:4]
WA_OLD, WA_NEW = b"923700200421", b"923114868883"

SYM = [  # damaged byte pattern -> character, most specific first
    (rb'\xf0\x3f\xa4\x8d', '🤍'), (rb'\xf0\x3f\xa6\x3f', '🦋'), (rb'\xf0\x3f\xa4\xb2', '🤲'),
    (rb'(?<=font-size:18px">)\xf0\x3f\x3f\x3f', '🔑'),
    (rb'\xe2\x3f\x9d', '”'), (rb'\xe2\x3f\xa6', '✦'), (rb'\xe2\x3f\xaa', '♪'), (rb'\xe2\x3f\xab', '♫'),
    (rb'\xe2\x9d\x3f', '❖'), (rb'\xe2\x3f\xb5', '⛵'), (rb'\xe2\x3f\x8f', '●'), (rb'\xe2\x3f\xba', '›'),
    (rb'\xe2\x3f\xb9', '‹'), (rb'\xe2\x3f\xa5', '♥'),
    (rb'(?<=Fewer guests">)\xe2\x3f\x3f', '−'), (rb'(?<=summary::after\{content:")\xe2\x3f\x3f', '−'),
    (rb'(?<=class="arr">)\xe2\x3f\x3f', '→'), (rb'(?<=data-k="scroll"></span><i>)\xe2\x3f\x3f', '↓'),
    (rb'(?<=[A-Za-z])\xe2\x3f\x3f(?=[A-Za-z])', '‑'),
    (rb'\xe2\x3f\x3f(?=[A-Z"])', '“'),
]

def clean_html(b, slug, report):
    b = arfix.apply(b, report)
    for pat, ch in SYM:
        b, n = re.subn(pat, ch.encode('utf8'), b)
        if n: report[ch] = report.get(ch, 0) + n
    b = re.sub(rb'<script[^>]*cloudflareinsights[^>]*>\s*</script>', b'', b)
    b = re.sub(rb'<script src="\.\./js/(?:region|abroad)\.js"></script>', b'', b)
    b = b.replace(b'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/', b'/cards/_lib/')
    b = b.replace(b'https://bulawastudio.com', b'https://dawatbhejo.com').replace(b'bulawastudio.com', b'dawatbhejo.com')
    b = b.replace(b'Bulawa Studio', b'DawatBhejo').replace(b'Bulawa', b'DawatBhejo')
    b = re.sub(rb'(?i)bulawa studio', b'DAWATBHEJO', b); b = re.sub(rb'(?i)bulawa', b'DAWATBHEJO', b)
    b = b.replace(WA_OLD, WA_NEW)
    b = add_list_hooks(add_hook(b))
    tag = b'<script src="/cards/_lib/dawat.js"></script>'
    b = b.replace(b'</head>', tag + b'</head>', 1) if b'</head>' in b else tag + b
    assert b'cloudflareinsights' not in b and not re.search(rb'(?i)bulawa', b) and WA_OLD not in b, slug
    return b

HOOK = b'window.__dw&&__dw(CFG);'

def cfg_end(b):
    """Index just past the card's `const CFG={...}` object literal, or -1."""
    i = b.find(b'const CFG=')
    if i < 0: return -1
    j = b.find(b'{', i); depth = 0; q = None; esc = False
    for k in range(j, len(b)):
        c = b[k:k + 1]
        if q:
            if esc: esc = False
            elif c == b'\\': esc = True
            elif c == q: q = None
            continue
        if c in (b'"', b"'", b'`'): q = c
        elif c == b'{': depth += 1
        elif c == b'}':
            depth -= 1
            if depth == 0: return k + 1
    return -1

def add_hook(b):
    """Lets /cards/_lib/dawat.js put the customer's details into the settings before the card draws itself."""
    e = cfg_end(b)
    if e < 0 or HOOK in b or b[e:e + 1] != b';': return b
    return b[:e + 1] + HOOK + b[e + 1:]

def literal_end(b, key):
    """End of the [...] or {...} literal that follows key, or -1."""
    i = b.find(key)
    if i < 0: return -1
    j = i + len(key)
    while j < len(b) and b[j:j + 1] not in (b'[', b'{'): j += 1
    d, q, esc = 0, None, False
    for k in range(j, len(b)):
        c = b[k:k + 1]
        if q:
            if esc: esc = False
            elif c == b'\\': esc = True
            elif c == q: q = None
            continue
        if c in (b'"', b"'", b'`'): q = c
        elif c in (b'[', b'{'): d += 1
        elif c in (b']', b'}'):
            d -= 1
            if d == 0: return k + 1
    return -1

LIST_HOOKS = [(b'const EV=', b'window.__dwEV&&__dwEV(EV);'), (b'const T=', b'window.__dwT&&__dwT(T);')]

def add_list_hooks(b):
    """Six cards keep their functions in EV and their words in T, not in CFG: dawat.js rewrites both."""
    if b'const EV=' not in b or b'const CFG=' in b: return b
    for key, hook in LIST_HOOKS:
        e = literal_end(b, key)
        if e < 0 or hook in b or b[e:e + 1] != b';': continue
        b = b[:e + 1] + hook + b[e + 1:]
    # The countdown counts to a date written into the script: point it at the function it counts to instead.
    e = literal_end(b, b'const EV=')
    starts = re.findall(rb'start:"([0-9T:+-]+)"', b[b.find(b'const EV='):e])
    for i, iso in enumerate(starts):
        b = b.replace(b'new Date("' + iso + b'")', b'new Date(EV[%d].start)' % i)
    return b

def title_of(b):
    m = re.search(rb'<title>([^<]*)', b)
    return m.group(1).decode('utf8', 'replace').strip() if m else ''

if os.path.isdir(OUT):
    for n in os.listdir(OUT):
        if n != '_lib': shutil.rmtree(os.path.join(OUT, n))
os.makedirs(OUT, exist_ok=True)
canon, alias, cards, report = {}, {}, [], {}
for slug in sorted(os.listdir(SRC)):
    d = os.path.join(SRC, slug)
    if not os.path.isfile(os.path.join(d, 'index.html')) or not re.fullmatch(r'[a-z0-9-]+', slug):
        continue
    for root, _, files in os.walk(d):
        for f in sorted(files):
            src = os.path.join(root, f); rel = os.path.relpath(src, d).replace(os.sep, '/')
            if not re.fullmatch(r'[A-Za-z0-9._/-]+', rel):
                raise SystemExit('odd file name ' + slug + '/' + rel)
            dst = os.path.join(OUT, slug, rel); os.makedirs(os.path.dirname(dst), exist_ok=True)
            data = open(src, 'rb').read()
            if rel == 'index.html':
                html = clean_html(data, slug, report)
                open(dst, 'wb').write(html)
                cards.append({'slug': slug, 'title': title_of(html), 'files': sorted(os.listdir(d))})
                continue
            h = hashlib.sha1(data).hexdigest()
            if h in canon:
                alias[f'{slug}/{rel}'] = canon[h]
            else:
                canon[h] = f'{slug}/{rel}'; shutil.copyfile(src, dst)
json.dump({'cards': cards, 'alias': alias}, open(MANIFEST, 'w'), indent=0)
print('cards', len(cards), 'unique files', len(canon), 'aliases', len(alias))
print('fixes', json.dumps(report, ensure_ascii=False))
