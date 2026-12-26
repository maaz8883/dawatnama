import Link from "next/link";
import { LogoFull } from "@/components/Logo";
import { site, whatsappLink } from "@/lib/site";

const phone = `+${site.whatsapp.slice(0, 2)} ${site.whatsapp.slice(2, 5)} ${site.whatsapp.slice(5)}`;

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link href="/" className="logo" aria-label={`${site.name} home`}>
            <LogoFull width={190} tone="light" />
          </Link>
          <p className="footer-urdu" lang="ur">دعوت بھیجو</p>
          <p className="muted">Thoughtfully made digital invitations for weddings and celebrations worth remembering.</p>
          <div className="footer-social">
            <a href={whatsappLink("Assalam o Alaikum!")} target="_blank" rel="noreferrer" aria-label="WhatsApp">
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8z" />
                <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 1c-1-.5-1.9-1.4-2.4-2.4l1-1-1-2z" />
              </svg>
            </a>
            {site.instagram && (
              <a href={site.instagram} target="_blank" rel="noreferrer" aria-label={`${site.name} on Instagram`}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.2" cy="6.8" r="0.6" />
                </svg>
              </a>
            )}
            {site.facebook && (
              <a href={site.facebook} target="_blank" rel="noreferrer" aria-label={`${site.name} on Facebook`}>
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M14.5 8.5h2V5h-2.6C11.4 5 10 6.6 10 9v2H7.5v3.4H10V21h3.5v-6.6h2.6l.4-3.4h-3V9.3c0-.5.4-.8 1-.8z" />
                </svg>
              </a>
            )}
            {site.email && (
              <a href={`mailto:${site.email}`} aria-label="Email">
                <svg viewBox="0 0 24 24" aria-hidden>
                  <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
              </a>
            )}
          </div>
        </div>
        <div>
          <p className="footer-title">Explore</p>
          <Link href="/designs">Designs</Link>
          <Link href="/#features">What you get</Link>
          <Link href="/#experience">How it opens</Link>
          <Link href="/#pricing">Pricing</Link>
          <Link href="/#faq">FAQ</Link>
        </div>
        <div>
          <p className="footer-title">Invitations</p>
          <Link href="/designs?category=wedding">Wedding cards</Link>
          <Link href="/designs/gulzaar">Mehndi &amp; Mayun cards</Link>
          <Link href="/designs/save-the-date">Save the date</Link>
          <Link href="/designs?category=birthday">Birthday invitations</Link>
          <Link href="/#try">Try a design free</Link>
        </div>
        <div>
          <p className="footer-title">Company</p>
          <Link href="/about">About</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refund">Refunds</Link>
        </div>
        <div>
          <p className="footer-title">Talk to us</p>
          <p className="footer-label">WhatsApp</p>
          <a className="footer-strong" href={whatsappLink("Assalam o Alaikum!")} target="_blank" rel="noreferrer">
            {phone}
          </a>
          {site.email && (
            <>
              <p className="footer-label">Email</p>
              <a className="footer-strong" href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </>
          )}
          <p className="footer-label">Replies</p>
          <p className="footer-note">Usually within a few hours, every day</p>
        </div>
      </div>
      <div className="container footer-bottom">
        <p>© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        <a href="#" className="to-top">
          Back to top <span aria-hidden>↑</span>
        </a>
      </div>
    </footer>
  );
}
