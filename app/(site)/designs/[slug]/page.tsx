import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DesignDetail from "@/components/order/DesignDetail";
import { findSaleDesign, getPricing, listDesigns } from "@/lib/catalog";
import { designs } from "@/lib/designs";
import { offersOneFunction, plansFor } from "@/lib/plans";

export function generateStaticParams() {
  return designs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  return { title: design ? `${design.name} invitation` : "Design not found" };
}

export default async function DesignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  if (!design) notFound();
  const plans = plansFor(design, await getPricing());
  const one = offersOneFunction(design) ? plans.find((p) => p.id === "one") : undefined;
  const others = (await listDesigns()).filter((d) => d.slug !== design.slug).slice(0, 4);
  return <DesignDetail design={design} plans={plans} onePrice={one?.price} others={others} />;
}
