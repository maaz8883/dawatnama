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
- `/login` email login (link or 6-digit code), `/dashboard` customer's invitations, `/dashboard/[id]` edit, pay, publish, share
- `/i/[code]` the guest page; `/i/[code]?e=mehndi` shows one event
- Database: run `supabase/schema.sql` in the Supabase SQL Editor. Env vars: see `.env.example`.
- Marking an order paid: Supabase → Table Editor → `invitations` → set `paid` to true. The customer can then publish.
