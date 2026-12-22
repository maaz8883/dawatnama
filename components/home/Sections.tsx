import Link from "next/link";
import { site } from "@/lib/site";

/* Small line icons used across the homepage. */
const ICONS: Record<string, React.ReactNode> = {
  phone: <rect x="7" y="2.5" width="10" height="19" rx="2.5" />,
  noapp: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="m9 9 6 6m0-6-6 6" />
    </>
  ),
  seal: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 8.5l1.1 2.3 2.4.3-1.8 1.6.5 2.4L12 14l-2.2 1.1.5-2.4-1.8-1.6 2.4-.3z" />
    </>
  ),
  link: (
    <>
      <path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
      <path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" />
    </>
  ),
  guests: (
    <>
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4" />
      <path d="M16 5.2a3 3 0 0 1 0 5.6M18.5 14.6c1.4.8 2.3 2.6 2.5 5.4" />
    </>
  ),
  cal: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5Z" />
    </>
  ),
  edit: (
    <>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
      <path d="M13.5 6.5l4 4" />
    </>
  ),
  send: <path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" />,
  pin: (
    <>
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  dash: <path d="M7 12h10" />,
  spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8" />,
  heart: <path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z" />,
  arrow: <path d="M7 17 17 7M9 7h8v8" />,
};

export function Icon({ name, className = "ico" }: { name: string; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      {ICONS[name]}
    </svg>
  );
}

const STRIP = [
  ["phone", "Opens on any phone"],
  ["noapp", "Nothing to install"],
  ["seal", "Opens like a real card"],
  ["link", "One link on WhatsApp"],
  ["guests", "A link for each guest"],
  ["cal", "Every event in one place"],
];

/** A row of short promises under the hero. */
export function FeatureStrip() {
  return (
    <div className="strip" aria-label="What every card includes">
      <ul className="container strip-row">
        {[...STRIP, ...STRIP].map(([icon, text], i) => (
          <li key={i} className={i >= STRIP.length ? "dup" : undefined} aria-hidden={i >= STRIP.length || undefined}>
            <Icon name={icon} />
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** "Everything in one place": small working-looking previews of what comes with every card. */
export function Bento() {
  return (
    <section className="bento-wrap" id="features">
      <div className="container">
        <div className="bento-head" data-reveal>
          <p className="kicker">What you get</p>
          <p className="bento-aside">One invitation, and everything around it, yours to change any time.</p>
        </div>
        <h2 className="bento-title" data-reveal>
          Everything you need to invite, <em>in one place.</em>
        </h2>

        <div className="bento">
          <article className="tile t-dash" data-reveal>
            <div className="tile-copy">
              <Icon name="edit" className="tile-ico" />
              <h3>Your own dashboard</h3>
              <p>Names, dates, venues and the letter to your guests. Change any of it, even after sending: every link shows the latest.</p>
            </div>
            <div className="mock-form" aria-hidden>
              <p className="mock-title">Edit card</p>
              <label>
                <span>Groom</span>
                <b>Zain</b>
              </label>
              <label className="focus">
                <span>Bride</span>
                <b>
                  Alizeh<i className="caret" />
                </b>
              </label>
              <ul>
                <li>
                  <i className="toggle" />
                  Mayun <small>Thu, 4:00 pm</small>
                </li>
                <li>
                  <i className="toggle" />
                  Mehndi <small>Fri, 8:00 pm</small>
                </li>
                <li>
                  <i className="toggle" />
                  Walima <small>Sun, 1:00 pm</small>
                </li>
              </ul>
            </div>
            <img className="tile-art" src="/designs/gulzaar/garden.webp" alt="" loading="lazy" />
          </article>

          <article className="tile t-art" data-reveal>
            <div className="mini-phone" aria-hidden>
              <img src="/designs/gulzaar/doors.webp" alt="" loading="lazy" />
            </div>
            <h3>Picture-perfect designs</h3>
            <p>Painted doors, gardens and halls that look real, with music, motion and a moment to open.</p>
            <Link href="/designs" className="tile-chip">
              {">"} See the designs
            </Link>
          </article>

          <article className="tile t-guests" data-reveal>
            <Icon name="guests" className="tile-ico" />
            <h3>A link for every guest</h3>
            <p>Greeted by name, shown only the events they are invited to.</p>
            <ul className="mock-guests" aria-hidden>
              {[
                ["K", "Khala", "Mehndi · Baraat", "4 coming"],
                ["M", "Mamu & family", "Baraat · Walima", "6 coming"],
                ["S", "Sara", "Walima", "2 coming"],
              ].map(([a, n, e, c]) => (
                <li key={n}>
                  <span className="av">{a}</span>
                  <span>
                    <b>{n}</b>
                    <small>{e}</small>
                  </span>
                  <em>{c}</em>
                </li>
              ))}
            </ul>
          </article>

          <article className="tile t-link" data-reveal>
            <Icon name="link" className="tile-ico" />
            <h3>One link, or one per event</h3>
            <p className="mock-url" aria-hidden>
              <Icon name="check" className="ico tiny" />
              {site.domain}/i/<b>9a2b3c4d5e</b>
            </p>
            <p className="mock-tags" aria-hidden>
              <span>all events</span>
              <span>mehndi only</span>
              <span>walima only</span>
            </p>
          </article>

          <article className="tile t-wa" data-reveal>
            <Icon name="send" className="tile-ico" />
            <h3>Sent on WhatsApp</h3>
            <div className="wa-bubble" aria-hidden>
              <p>Assalam o Alaikum Khala! You&apos;re invited to Zain &amp; Alizeh&apos;s wedding 💐</p>
              <p className="wa-link">{site.domain}/i/9a2b3c4d5e</p>
              <small>9:41 ✓✓</small>
            </div>
          </article>

          <article className="tile t-rsvp" data-reveal>
            <Icon name="heart" className="tile-ico" />
            <h3>Replies, counted for you</h3>
            <div className="mock-bars" aria-hidden>
              {[
                ["Mayun", 38],
                ["Mehndi", 72],
                ["Walima", 94],
              ].map(([n, v]) => (
                <p key={n}>
                  <span>{n}</span>
                  <i style={{ ["--v" as string]: `${v}%` }} />
                  <b>{Math.round((Number(v) * 1.6))}</b>
                </p>
              ))}
            </div>
            <p className="small-note">Download the guest list for Excel any time.</p>
          </article>

          <article className="tile t-lang" data-reveal>
            <Icon name="globe" className="tile-ico" />
            <h3>Urdu where it matters</h3>
            <p>Bismillah, event names and duas in Urdu script, alongside English.</p>
            <p className="mock-urdu" lang="ur" aria-hidden>
              مہندی · بارات · ولیمہ
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}

const ROWS: [string, string, [boolean, boolean]][] = [
  ["The invitation", "", [true, true]],
  ["link", "Its own web link", [true, false]],
  ["seal", "Opens with motion and music", [true, false]],
  ["pin", "Maps and calendar in one tap", [true, false]],
  ["Your guests", "", [true, true]],
  ["guests", "A personal link for each guest", [true, false]],
  ["heart", "RSVP and a counted guest list", [true, false]],
  ["send", "Sent on WhatsApp", [true, true]],
  ["Your control", "", [true, true]],
  ["edit", "Change details after sending", [true, false]],
  ["spark", "Try it with your names before paying", [true, false]],
];

/** Why a card on its own link beats a picture forwarded on WhatsApp. */
export function Compare() {
  const ours = ROWS.filter((r) => r[1]).length;
  const theirs = ROWS.filter((r) => r[1] && r[2][1]).length;
  return (
    <section className="section compare" id="why">
      <div className="container compare-grid">
        <div className="compare-copy" data-reveal>
          <p className="kicker">Why {site.name}</p>
          <h2 className="compare-title">More than a picture on WhatsApp.</h2>
          <p className="muted">
            Most e-cards are an image that gets forwarded and forgotten. Yours is a whole invitation on its own link: you can change it, send it to each guest by
            name, and see who is coming.
          </p>
          <div className="score">
            <p>
              <span>{site.name}</span>
              <b>
                {ours}/{ours}
              </b>
            </p>
            <i style={{ ["--v" as string]: "100%" }} />
            <p className="dim">
              <span>A picture card</span>
              <b>
                {theirs}/{ours}
              </b>
            </p>
            <i className="dim" style={{ ["--v" as string]: `${(theirs / ours) * 100}%` }} />
          </div>
          <Link href="/#try" className="pill-btn dark">
            Try a design free
            <span className="pill-ico" aria-hidden>
              <Icon name="arrow" className="ico" />
            </span>
          </Link>
        </div>

        <div className="compare-table" data-reveal>
          <div className="ct-head">
            <span>What you get</span>
            <span className="ct-us">{site.name}</span>
            <span>Picture card</span>
          </div>
          {ROWS.map(([icon, label, [us, them]]) =>
            label ? (
              <div className="ct-row" key={label}>
                <span>
                  <Icon name={icon} />
                  {label}
                </span>
                <span className="ct-us">
                  <i className="yes">
                    <Icon name={us ? "check" : "dash"} />
                  </i>
                </span>
                <span>
                  <i className={them ? "yes dim" : "no"}>
                    <Icon name={them ? "check" : "dash"} />
                  </i>
                </span>
              </div>
            ) : (
              <p className="ct-group" key={icon}>
                {icon}
                <span className="ct-us" />
              </p>
            ),
          )}
        </div>
      </div>
    </section>
  );
}
