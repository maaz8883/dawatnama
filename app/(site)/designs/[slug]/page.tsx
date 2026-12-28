import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CardDetail from "@/components/cards/CardDetail";
import DesignDetail from "@/components/order/DesignDetail";
import { findCard, listCards } from "@/lib/cards";
import { findSaleDesign, getPricing, listDesigns } from "@/lib/catalog";
import { offersOneFunction, plansFor } from "@/lib/plans";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  if (design && !design.card) return { title: `${design.name} invitation` };
  const card = await findCard(slug);
  return { title: card ? `${card.name} · ${card.occasion} invitation` : "Design not found" };
}

export default async function DesignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  if (design && !design.card) {
    const plans = plansFor(design, await getPricing());
    const one = offersOneFunction(design) ? plans.find((p) => p.id === "one") : undefined;
    const others = (await listDesigns()).filter((d) => d.slug !== design.slug).slice(0, 4);
    return <DesignDetail design={design} plans={plans} onePrice={one?.price} others={others} />;
  }
  const card = await findCard(slug);
  if (!card) notFound();
  const more = (await listCards()).filter((c) => c.group === card.group && c.slug !== card.slug).slice(0, 4);
  return <CardDetail card={card} more={more} />;
}
