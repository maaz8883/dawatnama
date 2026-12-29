import "server-only";
import { cache } from "react";
import { cardDesign } from "@/lib/card-designs";
import { parseOverride, type DesignOverride } from "@/lib/override";
import { CARD_ROWS } from "@/lib/cards-data";
import { type Card, cardSrc, GROUP_PRICES, groupLabel } from "@/lib/card-types";
import { dbConfigured } from "@/lib/db";
import { settingRows } from "@/lib/settings-cache";

/**
 * The ready-made card collection (public/cards). Each card's price, crossed-out price and visibility can be
 * changed in Admin → Designs & prices; those changes are saved as `card:<slug>` in the settings table.
 */
export const cardKey = (slug: string) => `card:${slug}`;

export const loadCards = cache(async (): Promise<{ all: Card[]; saved: Record<string, DesignOverride> }> => {
  const saved: Record<string, DesignOverride> = {};
  if (dbConfigured) {
    try {
      const rows = (await settingRows()).filter((r) => r.k.startsWith("card:"));
      for (const r of rows) saved[r.k.slice("card:".length)] = parseOverride(r.v);
    } catch (err) {
      console.error("[cards] Using starting prices:", (err as Error)?.message ?? err);
    }
  }
  const all = CARD_ROWS.map((r) => {
    const o = saved[r.slug] ?? {};
    const [p, op] = GROUP_PRICES[r.group];
    const price = o.price ?? p;
    const originalPrice = Math.max(o.originalPrice !== undefined ? o.originalPrice : op, price);
    return { ...r, price, originalPrice, hidden: o.hidden ?? false, groupLabel: groupLabel(r.group), src: cardSrc(r.slug) };
  });
  return { all, saved };
});

export async function listCards() {
  return (await loadCards()).all.filter((c) => !c.hidden);
}

export async function findCard(slug: string) {
  const c = (await loadCards()).all.find((x) => x.slug === slug);
  return c && !c.hidden ? c : undefined;
}

/** A card that takes the customer's details, as a design to try, buy and manage (hidden ones too, for old orders). */
export async function findCardDesign(slug: string) {
  const c = (await loadCards()).all.find((x) => x.slug === slug);
  return c ? cardDesign(c, c) : undefined;
}
