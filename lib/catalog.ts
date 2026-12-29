import "server-only";
import { cache } from "react";
import { dbConfigured, query } from "@/lib/db";
import { designs as baseDesigns, type Design } from "@/lib/designs";
import { DEFAULT_PRICING, type Pricing } from "@/lib/plans";
import { num, parseOverride, type DesignOverride } from "@/lib/override";
import { findCardDesign } from "@/lib/cards";
import { settingRows } from "@/lib/settings-cache";

export { parseOverride, type DesignOverride };

/**
 * The designs as customers see them: the built-in list with the admin's changes from
 * Admin → Designs & prices applied (price, crossed-out price, shown or hidden), plus the plan prices.
 * The changes live in the `settings` table: `design:<slug>` and `pricing`, each a small JSON value.
 * If the database or table is not there, the built-in values are used, so the site never breaks.
 */


export const designKey = (slug: string) => `design:${slug}`;
export const PRICING_KEY = "pricing";

export function parsePricing(raw: string | undefined): Pricing {
  if (!raw) return DEFAULT_PRICING;
  try {
    const o = JSON.parse(raw) as Record<string, unknown>;
    return {
      guestListExtra: num(o.guestListExtra, 0, 10_000_000) ?? DEFAULT_PRICING.guestListExtra,
      setupPrice: num(o.setupPrice, 0, 10_000_000) ?? DEFAULT_PRICING.setupPrice,
      oneFunctionPercent: num(o.oneFunctionPercent, 10, 100) ?? DEFAULT_PRICING.oneFunctionPercent,
    };
  } catch {
    return DEFAULT_PRICING;
  }
}

export function applyOverride(d: Design, o: DesignOverride): Design {
  const price = o.price ?? d.price;
  // No crossed-out price, or one that is not higher, means "no discount": show the price alone.
  const originalPrice = o.originalPrice !== undefined ? Math.max(o.originalPrice, price) : Math.max(d.originalPrice, price);
  return { ...d, price, originalPrice, hidden: o.hidden ?? d.hiddenByDefault ?? false };
}

/** Loaded once per request. */
export const loadCatalog = cache(async (): Promise<{ all: Design[]; pricing: Pricing; saved: Record<string, DesignOverride> }> => {
  const saved: Record<string, DesignOverride> = {};
  let pricing = DEFAULT_PRICING;
  if (dbConfigured) {
    try {
      const rows = (await settingRows()).filter((r) => r.k === PRICING_KEY || r.k.startsWith("design:"));
      for (const r of rows) {
        if (r.k === PRICING_KEY) pricing = parsePricing(r.v);
        else saved[r.k.slice("design:".length)] = parseOverride(r.v);
      }
    } catch (err) {
      console.error("[catalog] Using built-in prices:", (err as Error)?.message ?? err);
    }
  }
  return { all: baseDesigns.map((d) => applyOverride(d, saved[d.slug] ?? {})), pricing, saved };
});

/** Designs for sale, in their usual order (our own designs; the card collection is listed by lib/cards). */
export async function listDesigns() {
  return (await loadCatalog()).all.filter((d) => !d.hidden);
}

/** Any design by slug, hidden or not (existing orders still need their design). Cards from the collection
 * that take the customer's details are designs too, with their price from Admin → Designs & prices. */
export async function findDesign(slug: string) {
  return (await loadCatalog()).all.find((d) => d.slug === slug) ?? (await findCardDesign(slug));
}

/** A design that is for sale right now; undefined if it does not exist or is hidden. */
export async function findSaleDesign(slug: string) {
  const d = await findDesign(slug);
  return d && !d.hidden ? d : undefined;
}

export async function getPricing() {
  return (await loadCatalog()).pricing;
}

export function discountPercent(d: Pick<Design, "price" | "originalPrice">) {
  return d.originalPrice > d.price ? Math.round((1 - d.price / d.originalPrice) * 100) : 0;
}
