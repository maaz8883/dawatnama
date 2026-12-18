import Link from "next/link";
import DesignCard from "@/components/DesignCard";
import Invitation from "@/components/Invitation";
import { designs, tiers } from "@/lib/designs";
import { site, whatsappLink } from "@/lib/site";

const faqs = [
  ["Do guests need to install an app?", "No. Guests open your invitation link in any phone, tablet or computer browser."],
  ["Can I change the names, dates and venue?", "Yes. You see a live preview with your own details before you order, and we set the final card up exactly as you want it."],
  ["Can I send a separate link for Mehndi or Walima?", "Yes. Premium and Signature cards come with a separate link for each event, so each guest only sees the event they are invited to."],
  ["Is Urdu wording available?", "Yes. Every wedding design can use Islamic wording with Bismillah, or general wording, in English and Urdu."],
  ["How do I pay?", "After you order, we send you bank transfer, Easypaisa or JazzCash details on WhatsApp. Your card goes live once payment is confirmed."],
  ["How quickly will my card be ready?", "Usually within 24 hours of payment. Need it faster? Message us on WhatsApp."],
];

export default function Home() {
  const hero = designs[0];
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">Digital invitations · Made in Pakistan</p>
            <h1>
              Invite them in a way they&apos;ll <em>remember.</em>
            </h1>
            <p className="lead">
              Animated invitations for your Mehndi, Baraat, Walima and birthdays. Add your names, preview it live and
              share it on WhatsApp in minutes. No printing, no app.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-large" href="/designs">Explore designs</Link>
              <Link className="btn btn-ghost btn-large" href={`/designs/${hero.slug}`}>Try a live invite</Link>
            </div>
            <ul className="hero-points">
              <li>Opens on any phone</li>
              <li>English &amp; Urdu</li>
              <li>Share on WhatsApp</li>
            </ul>
          </div>
          <div className="hero-card">
            <Invitation theme={hero.theme} data={{ ...hero.sample, events: hero.sample.events.slice(1, 2) }} />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">How it works</h2>
          <ol className="steps">
            <li><b>1</b><h3>Pick a design</h3><p>Browse wedding and birthday designs and open any one as a live invitation.</p></li>
            <li><b>2</b><h3>Make it yours</h3><p>Type your names, events, dates and venues and watch the card update instantly.</p></li>
            <li><b>3</b><h3>Share the link</h3><p>Pay, and we send your ready card link to share with every guest on WhatsApp.</p></li>
          </ol>
        </div>
      </section>

      <section className="section section-tint">
        <div className="container">
          <div className="section-head">
            <h2 className="section-title">Our designs</h2>
            <Link href="/designs" className="link">View all designs →</Link>
          </div>
          <div className="design-grid">
            {designs.map((d) => (
              <DesignCard key={d.slug} design={d} />
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="pricing">
        <div className="container">
          <h2 className="section-title">Choose your package</h2>
          <p className="section-sub">Every design belongs to a package. The price shown on each design includes everything in its package.</p>
          <div className="tier-grid">
            {tiers.map((t) => (
              <div key={t.name} className={`tier-card ${t.name === "Premium" ? "featured" : ""}`}>
                {t.name === "Premium" && <span className="badge">Most popular</span>}
                <h3>{t.name}</h3>
                <p className="muted">{t.blurb}</p>
                <ul>
                  {t.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link className="btn btn-ghost" href="/designs?category=wedding">See {t.name} designs</Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-tint" id="faq">
        <div className="container narrow">
          <h2 className="section-title">Questions you might have</h2>
          {faqs.map(([q, a]) => (
            <details key={q} className="faq">
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section cta">
        <div className="container narrow center">
          <h2>Not sure which design to pick?</h2>
          <p className="lead">Tell us about your event and we&apos;ll suggest the right card.</p>
          <a className="btn btn-large" href={whatsappLink(`Assalam o Alaikum! I need help choosing a ${site.name} invitation.`)} target="_blank" rel="noreferrer">
            Chat on WhatsApp
          </a>
        </div>
      </section>
    </>
  );
}
