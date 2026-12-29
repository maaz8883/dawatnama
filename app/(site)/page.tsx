import Link from "next/link";
import DesignCard from "@/components/DesignCard";
import CardTile from "@/components/cards/CardTile";
import HeroRing, { type RingItem } from "@/components/home/HeroRing";
import Invitation from "@/components/Invitation";
import type { Card } from "@/lib/card-types";
import { listCards } from "@/lib/cards";
import Marquee from "@/components/home/Marquee";
import LiveBuilder from "@/components/home/LiveBuilder";
import { Bento, Compare, Icon } from "@/components/home/Sections";
import StickyOrderBar from "@/components/home/StickyOrderBar";
import Story from "@/components/home/Story";
import { getPricing, listDesigns } from "@/lib/catalog";
import type { Design } from "@/lib/designs";
import { plansFor, type Plan, type Pricing } from "@/lib/plans";
import { formatPrice, site, whatsappLink } from "@/lib/site";

/** Designs with their own layout; the homepage autoplay demos are scripted for the classic one. */
const CUSTOM_LAYOUT = new Set(["gulzaar", "qufl"]);

const faqs = [
  ["Do guests need to install an app?", "No. Guests open your invitation link in any phone, tablet or computer browser."],
  ["Can I try a design before I pay?", "Yes. Tap “Edit this design” on any design, add your names, dates and venues, and see the full card on your phone. You only pay when you like it."],
  ["How do guests open the card?", "Each design opens in its own way: garden doors swing open, a golden key turns in a lock, or a seal breaks on an envelope. Then they scroll through your events."],
  ["Which plan should I choose?", "Invitation gives you one link for the whole card and a link for each function. Invitation + Guest List adds a personal link for every guest, with their name on it, and counts their replies. One Function is a lower price for a single event."],
  ["How do I pay?", "By bank transfer, Easypaisa or JazzCash. Send the amount shown at checkout, then upload a screenshot of the payment (or its transaction ID) on the same page. Your card goes live as soon as we confirm it."],
  ["Can I change the names, dates and venue later?", "Yes. Edit everything from your dashboard, any time, even after sharing. The same link always shows the latest details."],
  ["Can I send a separate link for Mehndi or Walima?", "Yes. Every wedding card gets a link for all events and a link for each single event."],
  ["Can you set it up for me?", "Yes. Add “Set it up for me” at checkout, send us your details on WhatsApp, and we fill in the card, guests and links for you."],
  ["Is Urdu wording available?", "Yes. Wedding designs can use Islamic wording with Bismillah, with event names and duas in Urdu script."],
  ["What if I change my mind?", "If you cancel before we start setting up your invitation, we refund your payment in full. The refund policy page has the details."],
];


/** The real plans, each priced from the cheapest wedding design that offers it. */
function pricingPlans(designs: Design[], pricing: Pricing) {
  const best = new Map<string, Plan & { from: number }>();
  for (const d of designs.filter((d) => d.category === "wedding" && d.theme !== "qufl")) {
    for (const p of plansFor(d, pricing)) {
      const cur = best.get(p.id);
      if (!cur || p.price < cur.from) best.set(p.id, { ...p, from: p.price });
    }
  }
  return ["one", "invite", "guests"].map((id) => best.get(id)).filter((p): p is Plan & { from: number } => Boolean(p));
}

/** The cards the homepage shows first: a mix of occasions, weddings leading. */
const FEATURED = ["kashi", "sheesh-mahal", "aqeeqah", "palace", "gajra", "noor", "chandni", "the-swing", "gubbare", "gulabi-parda", "milad", "gulab"];

function featured(cards: Card[]) {
  const pick = FEATURED.map((s) => cards.find((c) => c.slug === s)).filter((c): c is Card => Boolean(c));
  return [...pick, ...cards.filter((c) => !pick.includes(c))];
}

function ringItems(designs: Design[], cards: Card[]): RingItem[] {
  if (designs.length > 0)
    return designs.map((d) => ({
      slug: d.slug,
      name: d.name,
      label: d.tier,
      price: d.price,
      originalPrice: d.originalPrice,
      tryHref: `/try/${d.slug}`,
      tryLabel: "Try it with your names",
      thumb: <Invitation theme={d.theme} data={d.sample} compact />,
    }));
  return featured(cards)
    .slice(0, 12)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      label: c.occasion,
      price: c.price,
      originalPrice: c.originalPrice,
      tryHref: `/designs/${c.slug}`,
      tryLabel: "Open it on a phone",
      // eslint-disable-next-line @next/next/no-img-element -- local picture, no optimiser on cPanel
      thumb: <img className="hr-poster" src={c.thumb ?? c.poster} alt="" decoding="async" />,
    }));
}

export default async function Home() {
  const [designs, prices, cards] = await Promise.all([listDesigns(), getPricing(), listCards()]);
  const showcase = featured(cards).slice(0, 8);
  const ring = ringItems(designs, cards);
  const pricing = pricingPlans(designs, prices);
  const saveTheDates = designs.filter((d) => d.theme === "qufl");
  const weddings = designs.filter((d) => d.category === "wedding");
  return (
    <>
      {ring.length > 0 ? <HeroRing designs={ring} /> : <ComingSoonHero />}

      <Marquee names={[...designs.map((d) => d.name.replace(/^Save the Date: /, "")), ...featured(cards).slice(0, 16).map((c) => c.name)]} />

      <section className="section section-tint" id="designs">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">The collection</p>
              <h2 className="display">
                Pick a style. <em>Try it live.</em>
              </h2>
              <p className="section-sub">Tap “Preview” on any design to open it on a phone, exactly as your guests will.</p>
            </div>
            <Link href="/designs" className="link">
              View all {designs.length + cards.length} designs →
            </Link>
          </div>
          {designs.length + showcase.length > 0 ? (
            <div className="design-grid">
              {designs.map((d) => (
                <DesignCard key={d.slug} design={d} />
              ))}
              {showcase.map((c) => (
                <CardTile key={c.slug} card={c} />
              ))}
            </div>
          ) : (
            <ComingSoonNote />
          )}
        </div>
      </section>

      <Bento />

      {designs.length > 0 && <Story design={designs.find((d) => !CUSTOM_LAYOUT.has(d.theme)) ?? designs[0]} />}

      {weddings.length + designs.filter((d) => d.category === "birthday").length > 0 && (
        <LiveBuilder designs={[...weddings, ...designs.filter((d) => d.category === "birthday")]} />
      )}

      <section className="section custom-wrap">
        <div className="container">
          <div className="custom-band" data-reveal>
            <span className="custom-dots" aria-hidden>
              <i />
              <i />
              <i />
              <i />
            </span>
            <div>
              <h2>
                Want it <em>fully yours?</em>
              </h2>
              <p>Your colours, your venue or haveli in the artwork, your photos and song, or a brand new design made only for you.</p>
            </div>
            <a className="pill-btn light" href={whatsappLink(`Assalam o Alaikum! I'd like a custom ${site.name} invitation.`)} target="_blank" rel="noreferrer">
              Ask on WhatsApp
              <span className="pill-ico" aria-hidden>
                <Icon name="send" />
              </span>
            </a>
          </div>
        </div>
      </section>

      <Compare />

      <section className="section section-tint" id="pricing">
        <div className="container">
          <div data-reveal>
            <p className="eyebrow">Pricing</p>
            <h2 className="display">
              One payment. <em>No surprises.</em>
            </h2>
            <p className="section-sub">
              Each design has its own price. Pick the design you love, then choose how you want to send it. No monthly fees.
            </p>
          </div>
          <div className="tier-grid">
            {pricing.map((p, i) => (
              <div key={p.id} className={`tier-card ${p.id === "guests" ? "featured" : ""}`} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
                {p.id === "guests" && <span className="badge">Most complete</span>}
                <h3>{p.name}</h3>
                <p className="tier-price">
                  <small>from</small> {formatPrice(p.from)}
                </p>
                <p className="muted">{p.blurb}</p>
                <ul>
                  {p.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link className={`btn ${p.id === "guests" ? "" : "btn-ghost"}`} href="/designs">
                  Choose a design
                </Link>
              </div>
            ))}
          </div>
          <p className="pricing-note" data-reveal>
            Want us to fill it in? Add <b>Set it up for me</b> for {formatPrice(prices.setupPrice)} at checkout.
            {saveTheDates.length > 0 && <> A save the date starts at {formatPrice(Math.min(...saveTheDates.map((d) => d.price)))}.</>}
          </p>
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container narrow">
          <div data-reveal>
            <p className="eyebrow">FAQ</p>
            <h2 className="display">Questions you might have</h2>
          </div>
          {faqs.map(([q, a], i) => (
            <details key={q} className="faq faq-num" data-reveal open={i === 0}>
              <summary>
                <span className="faq-n">{i + 1}.</span>
                {q}
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section cta2" id="order">
        <div className="container cta2-grid">
          <div data-reveal>
          <p className="kicker light">Order</p>
          <h2 className="cta2-title">
            Let&apos;s make your <em>invitation.</em>
          </h2>
          <ol className="cta2-steps">
            <li>
              <b>1</b> Pick a design and add your names, free
            </li>
            <li>
              <b>2</b> Pay by bank, Easypaisa or JazzCash
            </li>
            <li>
              <b>3</b> Get your links and send them on WhatsApp
            </li>
          </ol>
          <div className="hero-actions">
            <Link className="pill-btn light" href="/designs">
              Start your order
              <span className="pill-ico" aria-hidden>
                <Icon name="arrow" />
              </span>
            </Link>
            <a className="pill-btn ghost" href={whatsappLink(`Assalam o Alaikum! I need help choosing a ${site.name} invitation.`)} target="_blank" rel="noreferrer">
              Ask on WhatsApp
              <span className="pill-ico" aria-hidden>
                <Icon name="send" />
              </span>
            </a>
          </div>
          <p className="cta2-note">
            {designs.length > 0 ? <>Designs from {formatPrice(Math.min(...designs.map((d) => d.price)))} · ready within 24 hours</> : <>New designs are on their way · ask us on WhatsApp</>}
          </p>
          </div>
          <figure className="tp" data-reveal aria-label="An invitation arriving on WhatsApp">
            <div className="tp-screen" aria-hidden>
              <div className="tp-head">
                <span className="tp-ava">K</span>
                <span>
                  <b>Khala Jaan</b>
                  <small>online</small>
                </span>
              </div>
              <div className="tp-chat">
                <div className="tp-msg out">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local picture */}
                  <img src="/designs/gulzaar/doors.webp" alt="" loading="lazy" />
                  <b>Zain &amp; Alizeh · Wedding</b>
                  <small>dawatbhejo.com</small>
                  <span>Assalam o Alaikum Khala, here is our invitation 💌</span>
                  <i>9:41 ✓✓</i>
                </div>
                <div className="tp-msg in">
                  MashaAllah, so beautiful! We are coming for the Mehndi and the Baraat 🤍<i>9:43</i>
                </div>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- local photo */}
            <img className="tp-photo" src="/brand/photos/table-phone.webp" alt="" loading="lazy" decoding="async" />
          </figure>
        </div>
      </section>

      {designs.length > 0 && <StickyOrderBar from={Math.min(...designs.map((d) => d.price))} />}
    </>
  );
}

/** Banner while no design is on sale. */
function ComingSoonHero() {
  return (
    <section className="hr hr-soon" aria-label="New designs coming soon">
      <div className="hr-bg" aria-hidden />
      <div className="container hr-copy">
        <p className="hr-kicker">Digital invitations · Made in Pakistan</p>
        <h1 className="hr-title">
          New invitation designs, <em>coming soon.</em>
        </h1>
        <p className="hr-lead">We are making a fresh collection of animated cards. Message us on WhatsApp and we&apos;ll tell you the moment they&apos;re ready.</p>
        <div className="hr-actions">
          <a className="pill-btn dark" href={whatsappLink(`Assalam o Alaikum! Please tell me when the new ${site.name} designs are ready.`)} target="_blank" rel="noreferrer">
            Message us on WhatsApp
            <span className="pill-ico" aria-hidden>
              <Icon name="send" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

function ComingSoonNote() {
  return (
    <div className="soon-note" data-reveal>
      <b>New designs are on their way.</b>
      <span>Our collection is being refreshed. Ask us on WhatsApp and we&apos;ll send you the first look.</span>
    </div>
  );
}
