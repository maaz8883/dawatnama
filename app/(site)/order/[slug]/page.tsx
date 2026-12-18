import type { Metadata } from "next";
import { notFound } from "next/navigation";
import OrderForm from "@/components/OrderForm";
import { designs, getDesign } from "@/lib/designs";

export const metadata: Metadata = { title: "Order your invitation" };

export function generateStaticParams() {
  return designs.map((d) => ({ slug: d.slug }));
}

export default async function OrderPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = getDesign(slug);
  if (!design) notFound();
  return <OrderForm design={design} />;
}
