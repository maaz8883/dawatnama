import type { Metadata } from "next";
import { notFound } from "next/navigation";
import DraftPreview from "@/components/order/DraftPreview";
import { findSaleDesign } from "@/lib/catalog";
import { designs } from "@/lib/designs";

export const metadata: Metadata = { title: "Your card preview", robots: { index: false, follow: false } };

export function generateStaticParams() {
  return designs.map((d) => ({ slug: d.slug }));
}

/** The card the customer filled in for free, full screen, exactly as guests will see it. Read from this phone only. */
export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = await findSaleDesign(slug);
  if (!design) notFound();
  return <DraftPreview design={design} />;
}
