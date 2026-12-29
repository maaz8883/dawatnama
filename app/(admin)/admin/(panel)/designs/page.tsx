import { IconTag } from "@tabler/icons-react";
import type { Metadata } from "next";
import AdminPage, { StatStrip } from "@/components/admin/AdminPage";
import CardPriceManager from "@/components/admin/CardPriceManager";
import DesignPriceManager from "@/components/admin/DesignPriceManager";
import { CARD_GROUPS, GROUP_PRICES } from "@/lib/card-types";
import { loadCards } from "@/lib/cards";
import { requireAdmin } from "@/lib/admin";
import { loadCatalog } from "@/lib/catalog";
import { query } from "@/lib/db";
import { designs as builtIn } from "@/lib/designs";
import { formatPrice } from "@/lib/site";

export const metadata: Metadata = { title: "Designs & prices" };

/** Pictures for the designs drawn with real artwork; the others show their colours. */
const THUMBS: Record<string, string> = { gulzaar: "/designs/gulzaar/doors.webp", qufl: "/designs/qufl/lock-thumb.webp" };

export default async function AdminDesigns() {
  await requireAdmin("/admin/designs");
  const { all, pricing, saved } = await loadCatalog();

  // Orders and paid orders per design, so the admin sees what sells before changing a price.
  const sales = new Map<string, { orders: number; paid: number }>();
  let ready = true;
  try {
    const rows = await query<{ design_slug: string; orders: number; paid: number }>(
      "SELECT design_slug, COUNT(*) AS orders, SUM(paid) AS paid FROM invitations GROUP BY design_slug",
    );
    for (const r of rows) sales.set(r.design_slug, { orders: Number(r.orders), paid: Number(r.paid ?? 0) });
  } catch {
    ready = false;
  }

  const items = all.map((d) => {
    const base = builtIn.find((b) => b.slug === d.slug)!;
    return {
      slug: d.slug,
      name: d.name,
      tier: d.tier,
      category: d.category,
      theme: d.theme,
      swatch: d.swatch,
      thumb: THUMBS[d.theme] ?? null,
      price: d.price,
      originalPrice: d.originalPrice > d.price ? d.originalPrice : 0,
      hidden: Boolean(d.hidden),
      changed: Boolean(saved[d.slug]),
      basePrice: base.price,
      baseOriginal: base.originalPrice,
      offersOneFunction: d.category === "wedding" && (d.maxEvents ?? 4) > 1,
      orders: sales.get(d.slug)?.orders ?? 0,
      paid: sales.get(d.slug)?.paid ?? 0,
    };
  });

  const { all: cards, saved: cardSaved } = await loadCards();
  const cardItems = cards.map((c) => ({
    slug: c.slug, name: c.name, occasion: c.occasion, group: c.group, groupLabel: c.groupLabel, poster: c.thumb ?? c.poster,
    price: c.price, originalPrice: c.originalPrice, hidden: c.hidden, changed: Boolean(cardSaved[c.slug]),
  }));
  const cardGroups = CARD_GROUPS.map((g) => {
    const mine = cards.filter((c) => c.group === g.id);
    const first = mine[0];
    return { id: g.id, label: g.label, count: mine.length, price: first?.price ?? GROUP_PRICES[g.id][0], original: first && first.originalPrice > first.price ? first.originalPrice : 0 };
  }).filter((g) => g.count > 0);

  const live = items.filter((i) => !i.hidden);
  const onSale = live.filter((i) => i.originalPrice > i.price).length;
  const cheapest = live.length ? Math.min(...live.map((i) => i.price)) : 0;
  const best = [...items].sort((a, b) => b.paid - a.paid)[0];

  return (
    <AdminPage
      pretitle="Catalogue"
      title="Designs & prices"
      icon={<IconTag size={24} />}
      description={<>Change a design&apos;s price or discount, or hide it from the website. Changes show on the site within a few seconds.</>}
    >
      <StatStrip
        items={[
          { label: "Cards on the website", value: `${cards.filter((c) => !c.hidden).length} of ${cards.length}`, sub: `Own designs: ${live.length} of ${items.length}`, icon: <IconTag size={20} />, tone: "teal" },
          { label: "With a discount", value: onSale, sub: "Crossed-out price shown", icon: <IconTag size={20} />, tone: "gold" },
          { label: "Lowest price", value: cheapest ? formatPrice(cheapest) : "—", sub: "Of the designs shown", icon: <IconTag size={20} />, tone: "green" },
          { label: "Best seller", value: best && best.paid ? best.name : "—", sub: best && best.paid ? `${best.paid} paid` : ready ? "No paid orders yet" : "Orders not loaded", icon: <IconTag size={20} />, tone: "violet" },
        ]}
      />
      <CardPriceManager items={cardItems} groups={cardGroups} />
      <DesignPriceManager items={items} pricing={pricing} />
    </AdminPage>
  );
}
