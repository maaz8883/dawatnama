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
