"use client";

import {
  IconCreditCard,
  IconExternalLink,
  IconLayoutDashboard,
  IconLogout,
  IconMenu2,
  IconMoon,
  IconReceipt,
  IconSearch,
  IconSettings,
  IconTag,
  IconSun,
  IconUsers,
  IconUserShield,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/(admin)/admin/actions";
import Avatar from "@/components/admin/Avatar";
import { LogoMark } from "@/components/Logo";

const SECTIONS = [
  {
    title: "Overview",
    items: [
      { href: "/admin", label: "Dashboard", icon: IconLayoutDashboard, exact: true },
      { href: "/admin/orders", label: "Orders", icon: IconReceipt },
      { href: "/admin/payments", label: "Payments", icon: IconCreditCard, badge: true },
      { href: "/admin/customers", label: "Customers", icon: IconUsers },
    ],
  },
  {
    title: "Settings",
    items: [
      { href: "/admin/designs", label: "Designs & prices", icon: IconTag },
      { href: "/admin/settings", label: "Payment accounts", icon: IconSettings },
      { href: "/admin/admins", label: "Admins & password", icon: IconUserShield },
    ],
  },
];

const THEME_KEY = "dawat-admin-theme";

export default function AdminShell({ admin, pending, children }: { admin: { username: string; name: string }; pending: number; children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [q, setQ] = useState("");
  useEffect(() => setOpen(false), [path]);
  useEffect(() => setDark(document.documentElement.getAttribute("data-bs-theme") === "dark"), []);
  const active = (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));
  const toggleTheme = () => {
    const next = dark ? "light" : "dark";
    document.documentElement.setAttribute("data-bs-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {}
    setDark(!dark);
  };
  const display = admin.name || admin.username;

  return (
    <div className="page admin-app">
      <aside className={`navbar navbar-vertical navbar-expand-lg admin-sidebar${open ? " is-open" : ""}`} data-bs-theme="dark">
        <div className="container-fluid">
          <button className="navbar-toggler" type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? <IconX size={22} /> : <IconMenu2 size={22} />}
          </button>
          <Link href="/admin" className="navbar-brand admin-brand">
            <span className="admin-brand-mark"><LogoMark size={30} tone="light" /></span>
            <span className="admin-brand-text">
              Dawat<em>Bhejo</em>
              <span className="brand-sub">Admin console</span>
            </span>
          </Link>
          <div className={`collapse navbar-collapse${open ? " show" : ""}`}>
            <nav className="admin-nav" aria-label="Admin">
              {SECTIONS.map((s) => (
                <div key={s.title} className="admin-nav-section">
                  <div className="admin-nav-title">{s.title}</div>
                  <ul className="navbar-nav">
                    {s.items.map(({ href, label, icon: Icon, exact, badge }) => (
                      <li key={href} className={`nav-item${active(href, exact) ? " active" : ""}`}>
                        <Link className="nav-link" href={href} aria-current={active(href, exact) ? "page" : undefined}>
                          <span className="nav-link-icon"><Icon size={20} stroke={1.6} /></span>
                          <span className="nav-link-title">{label}</span>
                          {badge && pending > 0 && <span className="admin-nav-badge">{pending}</span>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
            <div className="admin-sidebar-card mt-auto">
              <div className="d-flex align-items-center gap-2">
                <Avatar name={display} />
                <div className="lh-sm overflow-hidden">
                  <b className="d-block text-truncate">{display}</b>
                  <span className="small opacity-75">@{admin.username}</span>
                </div>
              </div>
              <form action={logoutAction} className="mt-3">
                <button className="btn btn-sm admin-logout w-100" type="submit">
                  <IconLogout size={16} className="me-1" /> Log out
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      <div className="page-wrapper">
        <header className="admin-topbar">
          <div className="container-xl d-flex align-items-center gap-3">
            <form
              className="admin-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                const t = q.trim();
                router.push(t ? `/admin/orders?q=${encodeURIComponent(t)}` : "/admin/orders");
              }}
            >
              <IconSearch size={18} className="admin-search-icon" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders by name, email or code…" aria-label="Search orders" />
              <kbd className="d-none d-md-inline">Enter</kbd>
            </form>
            <div className="ms-auto d-flex align-items-center gap-2">
              <button type="button" className="admin-icon-btn" onClick={toggleTheme} aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} title={dark ? "Light mode" : "Dark mode"}>
                {dark ? <IconSun size={19} /> : <IconMoon size={19} />}
              </button>
              <a className="admin-icon-btn d-none d-sm-inline-flex" href="/" target="_blank" rel="noreferrer" title="Open website" aria-label="Open website">
                <IconExternalLink size={19} />
              </a>
              <Link href="/admin/payments" className="admin-icon-btn position-relative" title="Payments to check" aria-label={`Payments to check: ${pending}`}>
                <IconCreditCard size={19} />
                {pending > 0 && <span className="admin-dot">{pending}</span>}
              </Link>
              <span className="admin-topbar-user d-none d-md-flex">
                <Avatar name={display} />
                <span className="lh-sm">
                  <b className="d-block">{display}</b>
                  <span className="small text-secondary">Administrator</span>
                </span>
              </span>
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
