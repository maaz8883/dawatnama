import Link from "next/link";
import Logo from "@/components/Logo";
import { site, whatsappLink } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div>
          <Link href="/" className="logo" aria-label={`${site.name} home`}>
            <Logo size={38} />
          </Link>
          <p className="footer-urdu" lang="ur">دعوت بھیجو</p>
          <p className="muted">{site.tagline}.</p>
        </div>
        <div>
          <p className="footer-title">Invitations</p>
          <Link href="/designs?category=wedding">Wedding</Link>
          <Link href="/designs?category=birthday">Birthday</Link>
          <Link href="/#pricing">Pricing</Link>
        </div>
        <div>
          <p className="footer-title">Company</p>
          <Link href="/about">About us</Link>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms &amp; conditions</Link>
          <Link href="/refund">Refund policy</Link>
        </div>
        <div>
          <p className="footer-title">Contact</p>
          <a href={whatsappLink("Assalam o Alaikum!")} target="_blank" rel="noreferrer">WhatsApp</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
      </div>
      <p className="container copyright">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
    </footer>
  );
}
