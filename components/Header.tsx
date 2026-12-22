"use client";

import Link from "next/link";
import Logo from "@/components/Logo";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/lib/site";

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

  const overHero = pathname === "/" && !scrolled && !menu;

  return (
    <header className={`site-header ${overHero ? "over-hero on-light" : ""} ${menu ? "menu-open" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="logo" aria-label={`${site.name} home`}>
          <Logo tone="dark" />
        </Link>
        <nav className="nav">
          <Link href="/designs">Designs</Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#pricing">Pricing</Link>
          <Link href="/#faq">FAQ</Link>
          <Link className="btn btn-small" href="/designs">
            Order now
          </Link>
        </nav>
        <button className="menu-btn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}
