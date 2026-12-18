import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Editor from "@/components/Editor";
import { designs, getDesign } from "@/lib/designs";

export function generateStaticParams() {
  return designs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const design = getDesign(slug);
  return { title: design ? `${design.name} invitation` : "Design not found" };
}

export default async function DesignPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const design = getDesign(slug);
  if (!design) notFound();
  return <Editor design={design} />;
}
