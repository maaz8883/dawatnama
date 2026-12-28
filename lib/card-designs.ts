import { CARD_ROWS, type CardGroup, type CardRow } from "@/lib/cards-data";
import { GROUP_PRICES, groupLabel } from "@/lib/card-types";
import { getDesign as getOwnDesign, type Design } from "@/lib/designs";

/**
 * Cards from the collection whose layout takes the customer's own names, families and functions become designs:
 * the same editor, checkout, dashboard, guest links and RSVP as our own designs. The card itself runs sandboxed
 * from public/cards; /cards/_lib/dawat.js puts the customer's details into it.
 */
export function cardDesign(row: CardRow, prices?: { price: number; originalPrice: number; hidden?: boolean }): Design | undefined {
  if (!row.sample) return undefined;
  const { layout, minEvents, maxEvents, ...sample } = row.sample;
  const couple = layout === "events" && Boolean(sample.nameB);
  const [price, originalPrice] = prices ? [prices.price, prices.originalPrice] : GROUP_PRICES[row.group];
  return {
    slug: row.slug,
    name: row.name,
    category: "wedding",
    tier: "Premium",
    theme: `card:${row.slug}`,
    price,
    originalPrice,
    summary: `${row.occasion} invitation with your own names, dates and venues.`,
    swatch: ["#f6efe6", "#7a1f2b", "#2a1a1c"],
    maxEvents: layout === "person" ? 1 : maxEvents ?? Math.min(6, Math.max(sample.events.length, couple ? 4 : 2)),
    minEvents,
    hidden: prices?.hidden ?? false,
    sample: { ...sample, born: sample.born && { ...sample.born }, events: sample.events.map((e) => ({ ...e })) },
    card: { poster: row.poster, couple, occasion: row.occasion, group: row.group, groupLabel: groupLabel(row.group), layout, born: Boolean(sample.born), minEvents: minEvents ?? 1 },
  };
}

/** Any design by slug, ours or a card's, at its starting price (for names and pictures; prices come from lib/catalog). */
export function getDesign(slug: string): Design | undefined {
  const own = getOwnDesign(slug);
  if (own) return own;
  const row = CARD_ROWS.find((r) => r.slug === slug);
  return row ? cardDesign(row) : undefined;
}

export const WEDDING_GROUPS: CardGroup[] = ["wedding", "to-be"];
