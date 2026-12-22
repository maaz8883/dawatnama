import Link from "next/link";
import DesignCard from "@/components/DesignCard";
import HeroSlider from "@/components/home/HeroSlider";
import LiveBuilder from "@/components/home/LiveBuilder";
import { Bento, Compare, FeatureStrip, Icon } from "@/components/home/Sections";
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

export default async function Home() {
  const [designs, prices] = await Promise.all([listDesigns(), getPricing()]);
  const pricing = pricingPlans(designs, prices);
  const saveTheDates = designs.filter((d) => d.theme === "qufl");
  const weddings = designs.filter((d) => d.category === "wedding");
  return (
    <>
      <HeroSlider designs={designs} />

      <FeatureStrip />

      <section className="section section-tint" id="designs">
        <div className="container">
          <div className="section-head" data-reveal>
            <div>
              <p className="eyebrow">The collection</p>
              <h2 className="display">
                Pick a style. <em>Try it live.</em>
              </h2>
              <p className="section-sub">Tap “Try it live” on any design to open it on a phone, exactly as your guests will.</p>
            </div>
            <Link href="/designs" className="link">
              View all designs →
            </Link>
          </div>
          <div className="design-grid home-rail">
            {designs.map((d) => (
              <DesignCard key={d.slug} design={d} />
            ))}
          </div>
          <p className="rail-hint" aria-hidden>
            Swipe to see more →
          </p>
        </div>
      </section>

      <Bento />

      <Story design={designs.find((d) => !CUSTOM_LAYOUT.has(d.theme)) ?? designs[0]} />

      <LiveBuilder designs={[...weddings, ...designs.filter((d) => d.category === "birthday")]} />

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

      <section className="section cta2">
        <div className="container" data-reveal>
          <p className="kicker light">Still deciding?</p>
          <h2 className="cta2-title">
            Ask us anything. <em>We reply on WhatsApp.</em>
          </h2>
          <div className="hero-actions">
            <a className="pill-btn light" href={whatsappLink(`Assalam o Alaikum! I need help choosing a ${site.name} invitation.`)} target="_blank" rel="noreferrer">
              Chat on WhatsApp
              <span className="pill-ico" aria-hidden>
                <Icon name="send" />
              </span>
            </a>
            <Link className="pill-btn ghost" href="/designs">
              See the designs
              <span className="pill-ico" aria-hidden>
                <Icon name="arrow" />
              </span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
