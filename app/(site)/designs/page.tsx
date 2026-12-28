import type { Metadata } from "next";
import Link from "next/link";
import CardTile from "@/components/cards/CardTile";
import DesignCard from "@/components/DesignCard";
import { CARD_GROUPS, type CardGroup } from "@/lib/card-types";
import { listCards } from "@/lib/cards";
import { listDesigns } from "@/lib/catalog";

export const metadata: Metadata = { title: "Invitation designs" };

export default async function DesignsPage({ searchParams }: { searchParams: Promise<{ occasion?: string; category?: string }> }) {
  const sp = await searchParams;
  const occasion = (sp.occasion ?? sp.category) as CardGroup | undefined;
  const [designs, cards] = await Promise.all([listDesigns(), listCards()]);
  const shownDesigns = occasion ? designs.filter((d) => d.category === occasion) : designs;
  const shownCards = occasion ? cards.filter((c) => c.group === occasion) : cards;
  const groups = CARD_GROUPS.filter((g) => cards.some((c) => c.group === g.id) || designs.some((d) => d.category === g.id));
  const total = shownDesigns.length + shownCards.length;
  return (
    <section className="section">
      <div className="container">
        <h1 className="section-title">Invitation designs</h1>
        <p className="section-sub">
          {designs.length + cards.length} designs for weddings, aqiqah, birthdays and more. Press &ldquo;Preview&rdquo; to open any of them on a phone.
        </p>
        <div className="filters">
          <Link href="/designs" className={`chip ${!occasion ? "active" : ""}`}>
            All
          </Link>
          {groups.map((g) => (
            <Link key={g.id} href={`/designs?occasion=${g.id}`} className={`chip ${occasion === g.id ? "active" : ""}`}>
              {g.label}
            </Link>
          ))}
        </div>
        <div className="design-grid">
          {shownDesigns.map((d) => (
            <DesignCard key={d.slug} design={d} />
          ))}
          {shownCards.map((c) => (
            <CardTile key={c.slug} card={c} />
          ))}
        </div>
        {total === 0 && <p className="muted">{designs.length + cards.length === 0 ? "New designs are on their way. Ask us on WhatsApp to hear when they are ready." : "No designs for this occasion yet."}</p>}
      </div>
    </section>
  );
}
