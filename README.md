# Digital invitation website (Phase 1)

Next.js site for selling animated digital invitations.

## Run it
    npm install
    npm run dev      # http://localhost:3000

## Change business details
Edit `lib/site.ts`: name, WhatsApp number, email.

## Designs and prices
Edit `lib/designs.ts`. Each design's look is in `components/Invitation.tsx` (layout) and `app/globals.css` (themes, under "Invitation card").

## Pages
- `/` home: designs, pricing, FAQ
- `/designs` gallery (filter: `?category=wedding|birthday`)
- `/designs/[slug]` live preview: customer types their details
- `/order/[slug]` order form: sends the order to WhatsApp
- `/about`, `/privacy`, `/terms`, `/refund`

## Phase 2: accounts and dashboard
- `/login` email login with a 6-digit code, `/dashboard` customer's invitations, `/dashboard/[id]` edit, pay, publish, share
- `/i/[code]` the guest page; `/i/[code]?e=mehndi` shows one event
- Database: MySQL/MariaDB, schema in `db/schema.sql`. Settings: see `.env.example`.
- Marking an order paid: phpMyAdmin → `invitations` → set `paid` to 1. The customer can then publish.

## Hosting on cPanel
See `DEPLOY-CPANEL.md`. `scripts/package-cpanel.sh` (also run by GitHub Actions on every push) builds `dawatnama-cpanel.zip`.

## Local development
    cp .env.example .env.local   # fill in your local MySQL details
    npm run dev                  # login codes are printed in the terminal when SMTP is not set

## Phase 3: guests and replies

- Every guest can have a private link `/i/<invitation code>/<guest code>` that greets them by name and shows only the events ticked for them.
- Guests reply inside the invitation (coming or not, which events, how many, a dua or message). A guest with a private link can change their reply.
- The dashboard shows the counts per event, every reply, and a **Download for Excel** button (CSV).
- **Existing databases:** run `db/migrations/002_guests_rsvps.sql` once (TiDB SQL Editor or phpMyAdmin). New databases get these tables from `db/schema.sql`.

## Admin panel and manual payments

- The admin panel at `/admin` is a separate app with its own theme (Tabler, built on Bootstrap 5) and its own login: **username + password**, nothing shared with customer accounts.
- **First admin:** set a one-time setup key (long text, 12+ characters), either in the database (`INSERT INTO settings (k, v) VALUES ('admin_setup_key', '...');`) or as `ADMIN_SETUP_KEY` in the hosting settings. Open `/admin/setup`, enter the key and choose a username and password. The database key is deleted automatically and the setup page closes for good once an admin exists. More admins are added from **Admins & password**.
- Passwords are stored as scrypt hashes. After 5 wrong tries an account is locked for 15 minutes. Admin sessions last 12 hours.
- Pages: Dashboard (stats, payments to check, latest orders), Orders (search, filters, paging), order detail (actions, payments, events, live card preview), Payments, Customers, Payment settings, Admins & password.
- Customers see your bank / Easypaisa / JazzCash details, which you edit in **Payment settings**, pay, and submit the transaction ID. You approve (the invitation becomes paid at once) or reject with a reason the customer sees. You can also mark an order paid yourself, undo it before it goes live, publish for the customer, or take an invitation offline.
- **Existing databases:** run `db/migrations/003_payments.sql`, `004_settings.sql` and `005_admins.sql` once.

## Ready-made card collection (`public/cards`)

101 licensed card designs, each a standalone page at `/cards/<slug>/index.html`, shown on the Designs page and on
each design's page in a phone. Prices and visibility: Admin → Designs & prices → Card collection.

- **English only for now.** The source files lost some bytes of their Urdu text. `scripts/arfix.py` restores
  Bismillah, the verses, duas and short Urdu labels (only where every surviving byte matches), and
  `public/cards/_lib/dawat.js` hides any text that is still damaged plus the Urdu switch.
- **Sandboxed.** `next.config.ts` serves each card with `Content-Security-Policy: sandbox …`, so card scripts
  cannot reach the site's cookies or pages.
- **Stored once.** Repeated pictures and songs are kept once; `app/cards/[slug]/[...path]/route.ts` redirects
  repeats to the kept copy using `lib/card-assets.json`.
- **Rebuild** (from the unzipped collection, kept outside the repo):
  `python3 -I scripts/buildcards.py <demos> public/cards <manifest.json>`, then
  `node scripts/cards-catalog.js <manifest.json> <cfgs.json> lib` (writes `lib/cards-data.ts` and `lib/card-assets.json`).
- Missing in the source: some tap sounds of Chooriyan, Dholki Raat, Sehra and Kangan Box (the cards work without them).

### Customer details in collection cards (Hissa 2)

- All 101 cards are full designs: free editor at `/try/<slug>`, checkout at `/buy/<slug>`, dashboard, guest links,
  RSVP and wishes. "events" layout: one or two names, families, several functions (59 cards, Fajr included, which
  uses its own field names). "person" layout: one name and the line under it, parents, dada, nana, birth details on
  a baby's card, one day (36 cards, Palna included).
- Six cards (Chooriyan, Dholki Raat, Mehndi Bel, Sehra, Kangan Box, Gulab Jharokha) keep their words in a `T`
  dictionary and their functions in `EV`, written into the page. The build adds `__dwEV(EV)` and `__dwT(T)` hooks and
  points their countdown at `EV[i].start`; dawat.js maps the functions, swaps the sample's names, dates and places,
  and lays a per-card set of lines (`SPECIAL` in dawat.js) over the dictionary. Each has one function with its own
  section, so the editor keeps at least that many (`minEvents`).
- Design lists show small covers from `public/brand/card-thumbs/` (420 px). After regenerating the catalog, run
  `python3 scripts/card-thumbs.py`, then the catalog script again so `lib/cards-data.ts` points at them.
- Prices and payment settings are cached for five minutes (`lib/settings-cache.ts`); every admin save clears it.
- The Sitara card is served as `sitara-raat`: our own hidden Sitara design keeps the slug `sitara`.
- Person cards' RSVP was a WhatsApp button to a sample number; on customers' cards dawat.js puts a short reply form
  (name, how many, yes or no) in its place.
- `lib/card-designs.ts` turns such a card into a `Design` with the look `card:<slug>`; `lib/catalog` and `lib/cards`
  give it the price set in Admin → Designs & prices.
- `components/cards/CardExperience.tsx` runs the card (sandboxed) with the customer's details after `#dw=` in its
  address. `scripts/buildcards.py` adds `window.__dw&&__dw(CFG);` after each card's settings, and
  `public/cards/_lib/dawat.js` puts the details in: names, families, dates, venues, the city on the cover, and the
  main function's name in the wording. The sample couple's story, programme, wishes and relatives list are hidden.
- A live card's RSVP and wishes come up by `postMessage` (only from the card's own frame) and are saved with the
  same `submitRsvp` and `sendBlessing` as our own designs.
