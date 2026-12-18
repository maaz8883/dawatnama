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
