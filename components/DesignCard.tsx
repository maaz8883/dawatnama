import Link from "next/link";
import Invitation from "@/components/Invitation";
import Tilt from "@/components/Tilt";
import TryLive from "@/components/TryLive";
import type { Design } from "@/lib/designs";
import { formatPrice } from "@/lib/site";

export default function DesignCard({ design }: { design: Design }) {
  const off = Math.round((1 - design.price / design.originalPrice) * 100);
  return (
    <article className="design-card" data-reveal>
      <div className="design-stage" style={{ ["--glow" as string]: design.swatch[1] }}>
        <Tilt className="design-tilt">
          <Link href={`/designs/${design.slug}`} className="design-thumb-link" aria-label={`Open ${design.name}`}>
            <Invitation theme={design.theme} data={design.sample} compact />
          </Link>
        </Tilt>
        <span className={`tier tier-${design.tier.toLowerCase()}`}>{design.tier}</span>
      </div>
      <div className="design-meta">
        <h3>{design.name}</h3>
        <p className="design-summary">{design.summary}</p>
        <p className="price">
          <strong>{formatPrice(design.price)}</strong> {design.originalPrice > design.price && <s>{formatPrice(design.originalPrice)}</s>} {off > 0 && <span className="off">{off}% off</span>}
        </p>
        <div className="design-actions">
          <TryLive design={design} />
          <Link className="btn" href={`/designs/${design.slug}`}>
            Use design
          </Link>
        </div>
      </div>
    </article>
  );
}
