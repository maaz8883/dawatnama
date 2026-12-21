import Link from "next/link";
import DesignCard from "@/components/DesignCard";
import GuestDemo from "@/components/experience/GuestDemo";
import LiveBuilder from "@/components/home/LiveBuilder";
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

const features = [
  ["seal", "Hold-to-open seal", "Guests press the seal and watch it break. Opening your card becomes a moment."],
  ["scroll", "Scroll-through card", "Names, every event and the countdown, revealed one section at a time."],
  ["pin", "Directions in one tap", "Each venue opens straight in Maps, so nobody gets lost on the day."],
  ["cal", "Add to calendar", "Guests save each event to their phone's calendar with one tap."],
  ["link", "A link per event", "Send the Mehndi link to some guests and the full wedding to family."],
  ["edit", "Edit any time", "Venue changed? Update it and every guest sees the new details instantly."],
];

const words = ["Invitations", "your", "guests", "open,", "not", "just", "see."];

export default function Home() {
  const weddings = designs.filter((d) => d.category === "wedding");
  return (
    <>
      <section className="hero2">
        <div className="hero-bg" aria-hidden>
          <span className="orb o1" />
          <span className="orb o2" />
          <span className="orb o3" />
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} className="petal" style={{ ["--i" as string]: i }} />
          ))}
        </div>
        <div className="container hero2-grid">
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
              Animated cards for your Mehndi, Baraat, Walima and birthdays. One link on WhatsApp. Your guests press the seal,
              the envelope opens, and every detail is one scroll away.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-gold btn-large" href="/designs">
                Explore designs
              </Link>
              <Link className="btn btn-outline-light btn-large" href="/#try">
                Try with your names
              </Link>
            </div>
            <ul className="hero2-points">
              <li>No app needed</li>
              <li>English &amp; Urdu</li>
              <li>Ready in 24 hours</li>
            </ul>
          </div>

          <div className="hero2-stage">
            <div className="hero-halo" aria-hidden />
            <GuestDemo designs={designs.filter((d) => !CUSTOM_LAYOUT.has(d.theme))} showPicker className="hero-demo" />
            <span className="float-chip c1" aria-hidden>
              <b>💌</b> Link sent on WhatsApp
            </span>
            <span className="float-chip c2" aria-hidden>
              <b>✋</b> Hold the seal to open
            </span>
            <span className="float-chip c3" aria-hidden>
              <b>📍</b> Directions · Calendar · Countdown
            </span>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden>
        <div className="marquee-track">
          {Array.from({ length: 2 }, (_, k) => (
            <span key={k}>
              {["Mehndi", "Mayun", "Dholki", "Nikah", "Baraat", "Rukhsati", "Walima", "Birthday", "Aqiqah", "Engagement"].map((t) => (
                <span key={t}>
                  {t} <i>✦</i>{" "}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <Story design={designs.find((d) => !CUSTOM_LAYOUT.has(d.theme)) ?? designs[0]} />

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

      <LiveBuilder designs={[...weddings, ...designs.filter((d) => d.category === "birthday")]} />

      <section className="section features">
        <div className="container">
          <div data-reveal>
            <p className="eyebrow">Inside every card</p>
            <h2 className="display">
              Everything your guests ask, <em>answered once.</em>
            </h2>
          </div>
          <div className="feature-grid">
            {features.map(([icon, title, text], i) => (
              <div key={title} className="feature" data-reveal style={{ ["--d" as string]: `${i * 70}ms` }}>
                <FeatureIcon name={icon} />
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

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
          {faqs.map(([q, a]) => (
            <details key={q} className="faq" data-reveal>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="section cta">
        <div className="hero-bg" aria-hidden>
          <span className="orb o1" />
          <span className="orb o2" />
        </div>
        <div className="container narrow center" data-reveal>
          <h2 className="display light">
            Your story deserves <em>a beautiful beginning.</em>
          </h2>
          <p className="lead">Tell us about your event and we&apos;ll help you pick the right card.</p>
          <div className="cta-row center-row">
            <Link className="btn btn-gold btn-large" href="/designs">
              Choose a design
            </Link>
            <a
              className="btn btn-outline-light btn-large"
              href={whatsappLink(`Assalam o Alaikum! I need help choosing a ${site.name} invitation.`)}
              target="_blank"
              rel="noreferrer"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function FeatureIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    seal: (
      <>
        <circle cx="12" cy="12" r="7" />
        <path d="M12 8.5l1.1 2.3 2.4.3-1.8 1.6.5 2.4L12 14l-2.2 1.1.5-2.4-1.8-1.6 2.4-.3z" />
      </>
    ),
    scroll: (
      <>
        <rect x="7" y="2.5" width="10" height="19" rx="3" />
        <path d="M12 7v6M9.5 10.5 12 13l2.5-2.5" />
      </>
    ),
    pin: (
      <>
        <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    cal: (
      <>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
        <path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" />
      </>
    ),
    link: (
      <>
        <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
        <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
      </>
    ),
    edit: (
      <>
        <path d="M4 20h4L19 9l-4-4L4 16z" />
        <path d="M13.5 6.5l4 4" />
      </>
    ),
  };
  return (
    <svg className="feature-icon" viewBox="0 0 24 24" aria-hidden>
      {paths[name]}
    </svg>
  );
}
