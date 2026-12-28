import Link from "next/link";
import CardScreen from "@/components/cards/CardScreen";
import CardTile from "@/components/cards/CardTile";
import PhoneFrame from "@/components/experience/PhoneFrame";
import type { Card } from "@/lib/card-types";
import { formatPrice, whatsappLink } from "@/lib/site";

/** The page of one card from the collection: the card running on a phone beside its price and how to order. */
export default function CardDetail({ card, more }: { card: Card; more: Card[] }) {
  const off = card.originalPrice > card.price ? Math.round((1 - card.price / card.originalPrice) * 100) : 0;
  const personal = Boolean(card.sample);
  const order = whatsappLink(
    `Assalam o alaikum, I'd like to order the "${card.name}" ${card.occasion} invitation (${formatPrice(card.price)}).\n` +
      `Names:\nDate(s):\nVenue(s):`,
  );
  return (
    <>
      <section className="section dd">
        <div className="container dd-grid">
          <div className="dd-stage card-dd-stage">
            <div className="card-dd-phone">
              <PhoneFrame>
                <CardScreen src={card.src} title={`${card.name} invitation`} eager />
              </PhoneFrame>
            </div>
            <a className="card-dd-full" href={card.src} target="_blank" rel="noreferrer">
              Open full screen ↗
            </a>
          </div>

          <div className="dd-info">
            <nav className="dd-crumbs">
              <Link href="/designs">Designs</Link> <span aria-hidden>/</span>{" "}
              <Link href={`/designs?occasion=${card.group}`}>{card.groupLabel}</Link> <span aria-hidden>/</span> {card.name}
            </nav>
            <p className="kicker">{card.occasion}</p>
            <h1 className="dd-title">{card.name}</h1>
            <p className="dd-price">
              <strong>{formatPrice(card.price)}</strong> {off > 0 && <s>{formatPrice(card.originalPrice)}</s>}
              {off > 0 && <span className="dd-off">{off}% off</span>}
            </p>
            <p className="muted">
              Tap the card on the phone to open it, then scroll. It is shown with sample names;{" "}
              {personal ? "try it with yours for free before you pay." : "yours go in when you order."}
            </p>

            {personal ? (
              <>
                <div className="dd-ctas">
                  <Link className="pill-btn dark dd-buy" href={`/try/${card.slug}`}>
                    Try it with your names <span aria-hidden>→</span>
                  </Link>
                  <Link className="pill-btn ghost dd-try" href={`/buy/${card.slug}`}>
                    Buy · {formatPrice(card.price)}
                  </Link>
                </div>
                <p className="dd-note">
                  Free to try: type your names, dates and venues and watch the card change. Pay only when you like it.{" "}
                  <a href={order} target="_blank" rel="noreferrer">Rather order on WhatsApp?</a>
                </p>
              </>
            ) : (
              <>
                <div className="dd-ctas">
                  <a className="pill-btn dark dd-buy" href={order} target="_blank" rel="noreferrer">
                    Order on WhatsApp <span aria-hidden>↗</span>
                  </a>
                  <a className="pill-btn ghost dd-try" href={card.src} target="_blank" rel="noreferrer">
                    Open full screen
                  </a>
                </div>
                <p className="dd-note">Send us your names, dates and venues. We set up the card and send you the link.</p>
              </>
            )}

            <ul className="dd-badges">
              <li><b>Ready in 24 hours</b><span>Once your details and payment are in</span></li>
              <li><b>One link for everyone</b><span>Opens on any phone, no app needed</span></li>
              <li><b>Help on WhatsApp</b><span>Real people, quick replies</span></li>
            </ul>

            <div className="dd-acc">
              <details open>
                <summary>How ordering works</summary>
                {personal ? (
                  <ol className="card-steps">
                    <li>Press &ldquo;Try it with your names&rdquo; and fill in your names, families, dates and venues.</li>
                    <li>Pay by bank transfer, Easypaisa or JazzCash and send the receipt.</li>
                    <li>Once we see the payment, your card goes live: one link for everyone, guest links and replies in your dashboard.</li>
                  </ol>
                ) : (
                  <ol className="card-steps">
                    <li>Press &ldquo;Order on WhatsApp&rdquo; and send us your names, dates and venues.</li>
                    <li>Pay by bank transfer, Easypaisa or JazzCash.</li>
                    <li>We put your details in this design and send you your link to share.</li>
                  </ol>
                )}
              </details>
              <details>
                <summary>Questions</summary>
                <dl className="dd-faq">
                  <dt>Can I change the wording or events?</dt>
                  <dd>Yes. Tell us on WhatsApp what you&apos;d like and we change it before your link goes out.</dd>
                  <dt>Is there music?</dt>
                  <dd>Yes. Guests hear it after they tap to open, and can switch it off.</dd>
                  <dt>Something else?</dt>
                  <dd>
                    <a href={whatsappLink(`Assalam o alaikum, I have a question about the ${card.name} design.`)} target="_blank" rel="noreferrer">
                      Ask us on WhatsApp
                    </a>
                    .
                  </dd>
                </dl>
              </details>
            </div>
          </div>
        </div>
      </section>

      {more.length > 0 && (
        <section className="section">
          <div className="container">
            <h2 className="section-title">More {card.groupLabel.toLowerCase()} designs</h2>
            <div className="design-grid">
              {more.map((c) => (
                <CardTile key={c.slug} card={c} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
