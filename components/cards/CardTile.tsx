/* eslint-disable @next/next/no-img-element -- local pictures, no optimiser on cPanel */
import Link from "next/link";
import CardPreview from "@/components/cards/CardPreview";
import Tilt from "@/components/Tilt";
import type { Card } from "@/lib/card-types";
import { formatPrice } from "@/lib/site";

/** One card of the collection in a grid: its cover inside the phone held in a mehndi hand, price and actions. */
export default function CardTile({ card }: { card: Card }) {
  const off = card.originalPrice > card.price ? Math.round((1 - card.price / card.originalPrice) * 100) : 0;
  return (
    <article className="design-card" data-reveal>
      <div className="design-stage is-mock">
        <Tilt className="design-tilt">
          <Link href={`/designs/${card.slug}`} className="design-thumb-link mock-hand" aria-label={`Open ${card.name}`}>
            <span className="mock-screen">
              <img className="mock-poster" src={card.thumb ?? card.poster} alt="" loading="lazy" decoding="async" />
            </span>
            <img className="mock-photo" src="/brand/photos/hand-phone.webp" alt="" loading="lazy" decoding="async" />
          </Link>
        </Tilt>
        <span className="tier">{card.occasion}</span>
      </div>
      <div className="design-meta">
        <h3>{card.name}</h3>
        <p className="design-summary">{card.groupLabel} invitation</p>
        <p className="price">
          <strong>{formatPrice(card.price)}</strong> {off > 0 && <s>{formatPrice(card.originalPrice)}</s>} {off > 0 && <span className="off">{off}% off</span>}
        </p>
        <div className="design-actions">
          <CardPreview card={card} />
          <Link className="btn" href={`/designs/${card.slug}`}>
            Choose
          </Link>
        </div>
      </div>
    </article>
  );
}
