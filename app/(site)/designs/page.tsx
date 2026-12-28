import type { Metadata } from "next";
import Link from "next/link";
import DesignCard from "@/components/DesignCard";
import { listDesigns } from "@/lib/catalog";
import type { Category } from "@/lib/designs";

export const metadata: Metadata = { title: "Invitation designs" };

const filters: { label: string; value?: Category }[] = [
  { label: "All" },
  { label: "Wedding", value: "wedding" },
  { label: "Birthday", value: "birthday" },
];

export default async function DesignsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const designs = await listDesigns();
  const list = category ? designs.filter((d) => d.category === category) : designs;
  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Invitation designs</h1>
        <p className="section-sub">Open any design to see it as a live invitation and try it with your own names.</p>
        <div className="filters">
          {filters.map((f) => (
            <Link
              key={f.label}
              href={f.value ? `/designs?category=${f.value}` : "/designs"}
              className={`chip ${category === f.value ? "active" : ""}`}
            >
              {f.label}
            </Link>
          ))}
        </div>
        <div className="design-grid">
          {list.map((d) => (
            <DesignCard key={d.slug} design={d} />
          ))}
        </div>
        {list.length === 0 && <p className="muted">{designs.length === 0 ? "New designs are on their way. Ask us on WhatsApp to hear when they are ready." : "No designs in this category yet."}</p>}
      </div>
    </section>
  );
}
