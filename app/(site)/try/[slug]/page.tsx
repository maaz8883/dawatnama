import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TryWizard from "@/components/order/TryWizard";
import { findSaleDesign } from "@/lib/catalog";
import { designs } from "@/lib/designs";

export function generateStaticParams() {
  return designs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  return { title: design ? `Edit ${design.name} for free` : "Design not found", robots: { index: false } };
}

export default async function TryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  if (!design) notFound();
  return <TryWizard design={design} />;
}
