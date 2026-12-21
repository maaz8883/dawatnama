import Link from "next/link";
import InviteExperience from "@/components/experience/InviteExperience";
import PhoneFrame from "@/components/experience/PhoneFrame";
import { getDesign } from "@/lib/designs";

/**
 * Three phones fanned out in the hero. The middle one is the real Gulzaar card, live: visitors can
 * tap its doors and scroll inside. The two behind it are still pictures of other designs.
 */
export default function HeroShowcase() {
  const gulzaar = getDesign("gulzaar");
  const qufl = getDesign("save-the-date");
  if (!gulzaar || !qufl) return null;
  const q = qufl.sample;
  const g = gulzaar.sample;
  return (
    <div className="showcase">
      <Link href={`/designs/${qufl.slug}`} className="showcase-side left" aria-label={`Open ${qufl.name}`}>
        <PhoneFrame>
          <div className="still still-lock">
            <img src="/designs/qufl/lock.webp" alt="" />
            <span className="still-names">
              {q.nameA} &amp; {q.nameB}
            </span>
            <span className="still-hint">Tap to unlock</span>
          </div>
        </PhoneFrame>
      </Link>

      <div className="showcase-main">
        <PhoneFrame>
          <div className="phone-app">
            <InviteExperience theme={gulzaar.theme} data={gulzaar.sample} demo />
          </div>
        </PhoneFrame>
        <span className="showcase-tip" aria-hidden>
          Tap the doors
        </span>
      </div>

      <Link href={`/designs/${gulzaar.slug}`} className="showcase-side right" aria-label={`Open ${gulzaar.name}`}>
        <PhoneFrame>
          <div className="still still-garden">
            <img src="/designs/gulzaar/garden.webp" alt="" />
            <span className="still-kicker">{g.hosts}</span>
            <span className="still-script">
              {g.nameA} <i>&amp;</i> {g.nameB}
            </span>
            <span className="still-kicker">are getting married</span>
          </div>
        </PhoneFrame>
      </Link>

      <div className="showcase-bar">
        <span className="showcase-name">{gulzaar.name}</span>
        <Link href={`/designs/${gulzaar.slug}`} className="pill-btn dark">
          Make it yours
          <span className="pill-ico" aria-hidden>
            <svg viewBox="0 0 24 24">
              <path d="M4 20h4L19 9l-4-4L4 16z" />
            </svg>
          </span>
        </Link>
      </div>
    </div>
  );
}
