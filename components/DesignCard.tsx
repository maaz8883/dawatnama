import Link from "next/link";
import Invitation from "@/components/Invitation";
import type { Design } from "@/lib/designs";
import { formatPrice } from "@/lib/site";

export default function DesignCard({ design }: { design: Design }) {
  const off = Math.round((1 - design.price / design.originalPrice) * 100);
  return (
    <article className="design-card">
      <Link href={`/designs/${design.slug}`} className="design-thumb" aria-label={`Preview ${design.name}`}>
        <div className="thumb-scale">
          <Invitation theme={design.theme} data={design.sample} compact />
        </div>
      </Link>
      <div className="design-meta">
        <div className="design-title-row">
          <h3>{design.name}</h3>
          <span className={`tier tier-${design.tier.toLowerCase()}`}>{design.tier}</span>
        </div>
        <p className="price">
          <strong>{formatPrice(design.price)}</strong> <s>{formatPrice(design.originalPrice)}</s>{" "}
          <span className="off">{off}% off</span>
        </p>
        <div className="design-actions">
          <Link className="btn btn-ghost" href={`/designs/${design.slug}`}>Preview</Link>
          <Link className="btn" href={`/order/${design.slug}`}>Order now</Link>
        </div>
      </div>
    </article>
  );
}
