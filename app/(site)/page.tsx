import Link from "next/link";
import DesignCard from "@/components/DesignCard";
import HeroShowcase from "@/components/home/HeroShowcase";
import LiveBuilder from "@/components/home/LiveBuilder";
import { Bento, Compare, FeatureStrip, Icon } from "@/components/home/Sections";
import Story from "@/components/home/Story";
import { designs, tiers } from "@/lib/designs";
import { site, whatsappLink } from "@/lib/site";

/** Designs with their own layout; the homepage autoplay demos are scripted for the classic one. */
const CUSTOM_LAYOUT = new Set(["gulzaar", "qufl"]);

const faqs = [
  ["Do guests need to install an app?", "No. Guests open your invitation link in any phone, tablet or computer browser."],
  ["How do guests open the card?", "They press and hold the wax seal. A gold ring fills, the seal breaks and the envelope opens. Then they scroll through your events."],
  ["Can I change the names, dates and venue?", "Yes. Edit everything from your dashboard, any time, even after sharing. The same link always shows the latest details."],
  ["Can I send a separate link for Mehndi or Walima?", "Yes. Every wedding card gets a link for all events and a link for each single event."],
  ["Is Urdu wording available?", "Yes. Every wedding design can use Islamic wording with Bismillah, or general wording."],
  ["How do I pay?", "Bank transfer, Easypaisa or JazzCash. Message us on WhatsApp and your card goes live as soon as payment is confirmed."],
];

const words = ["Invitations", "your", "guests", "open,", "not", "just", "see."];

export default function Home() {
  const weddings = designs.filter((d) => d.category === "wedding");
  return (
    <>
      <section className="hero2 hero3">
        <div className="hero3-bg" aria-hidden>
          <img src="/designs/qufl/hall.webp" alt="" />
        </div>
        <div className="container hero3-grid">
          <div className="hero2-copy">
            <p className="eyebrow light">Digital invitations · Made in Pakistan</p>
            <h1 className="hero2-title">
              {words.map((w, i) => (
                <span key={i} className={`word ${i === 3 ? "accent" : ""}`} style={{ ["--i" as string]: i }}>
                  {w}
                </span>
              ))}
            </h1>
            <p className="hero2-lead">
              Your card on its own link: every function, venue and map, and a personal invitation for each guest, sent on WhatsApp. Guests open the doors, and
              the whole day unfolds as they scroll.
            </p>
            <div className="hero-actions">
              <Link className="pill-btn light" href="/designs">
                Choose your design
                <span className="pill-ico" aria-hidden>
                  <Icon name="arrow" />
                </span>
              </Link>
              <Link className="text-link light" href="/#features">
                See what&apos;s included
              </Link>
            </div>
            <ul className="hero3-points">
              <li>
                <Icon name="spark" />
                Try it with your names free
              </li>
              <li>
                <Icon name="noapp" />
                No app for guests
              </li>
              <li>
                <Icon name="check" />
                Ready in 24 hours
              </li>
            </ul>
          </div>
          <div className="hero2-stage">
            <HeroShowcase />
          </div>
        </div>
      </section>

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
          <div className="design-grid">
            {designs.map((d) => (
              <DesignCard key={d.slug} design={d} />
            ))}
          </div>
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
            <p className="section-sub">Every design belongs to a package. The price on each design includes everything in its package.</p>
          </div>
          <div className="tier-grid">
            {tiers.map((t, i) => (
              <div key={t.name} className={`tier-card ${t.name === "Premium" ? "featured" : ""}`} data-reveal style={{ ["--d" as string]: `${i * 90}ms` }}>
                {t.name === "Premium" && <span className="badge">Most popular</span>}
                <h3>{t.name}</h3>
                <p className="muted">{t.blurb}</p>
                <ul>
                  {t.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link className={`btn ${t.name === "Premium" ? "" : "btn-ghost"}`} href="/designs?category=wedding">
                  See {t.name} designs
                </Link>
              </div>
            ))}
          </div>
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
