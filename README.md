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

- `/admin` is open only to emails listed in the `ADMIN_EMAILS` environment variable (comma separated). Everyone else gets "not found".
- Customers see your bank / Easypaisa / JazzCash details, which you edit in **Admin → Payment settings** (`/admin/settings`), pay, and submit the transaction ID.
- In the admin panel you approve (the invitation becomes paid at once) or reject with a reason the customer sees. You can also mark an order paid yourself (cash, WhatsApp transfer), undo it before it goes live, publish for the customer, or take an invitation offline.
- **Existing databases:** run `db/migrations/003_payments.sql` and `db/migrations/004_settings.sql` once.
