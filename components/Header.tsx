"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site, whatsappLink } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setMenu(false), [pathname]);

  const overHero = false; // the header always sits on cream so the logo keeps its own colours

  return (
    <header className={`site-header ${overHero ? "over-hero" : ""} ${menu ? "menu-open" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label={`${site.name} home`}>
          <Logo />
        </Link>
        <nav className="nav">
          <Link href="/designs">Designs</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#pricing">Pricing</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/dashboard">My invitations</Link>
          <a
            className="btn btn-small"
            href={whatsappLink(`Assalam o Alaikum! I'd like to know more about ${site.name} invitations.`)}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp us
          </a>
        </nav>
        <button className="menu-btn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
