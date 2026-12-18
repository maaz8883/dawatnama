import Link from "next/link";
import { site, whatsappLink } from "@/lib/site";

export default function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="logo">
          {site.name}
        </Link>
        <nav className="nav">
          <Link href="/designs">Designs</Link>
          <Link href="/#pricing">Pricing</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/dashboard">My invitations</Link>
          <a className="btn btn-small" href={whatsappLink(`Assalam o Alaikum! I'd like to know more about ${site.name} invitations.`)} target="_blank" rel="noreferrer">
            WhatsApp us
          </a>
        </nav>
      </div>
    </header>
  );
}
