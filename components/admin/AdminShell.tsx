"use client";

import {
  IconCreditCard,
  IconExternalLink,
  IconLayoutDashboard,
  IconLogout,
  IconMenu2,
  IconReceipt,
  IconSettings,
  IconUsers,
  IconUserShield,
} from "@tabler/icons-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/(admin)/admin/actions";
import { LogoMark } from "@/components/Logo";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: IconLayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: IconReceipt },
  { href: "/admin/payments", label: "Payments", icon: IconCreditCard, badge: true },
  { href: "/admin/customers", label: "Customers", icon: IconUsers },
  { href: "/admin/settings", label: "Payment settings", icon: IconSettings },
  { href: "/admin/admins", label: "Admins & password", icon: IconUserShield },
];

export default function AdminShell({ admin, pending, children }: { admin: { username: string; name: string }; pending: number; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const active = (href: string, exact?: boolean) => (exact ? path === href : path === href || path.startsWith(href + "/"));

  return (
    <div className="page">
      <aside className="navbar navbar-vertical navbar-expand-lg admin-sidebar" data-bs-theme="dark">
        <div className="container-fluid">
          <button className="navbar-toggler" type="button" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <IconMenu2 size={22} />
          </button>
          <Link href="/admin" className="navbar-brand navbar-brand-autodark">
            <LogoMark size={34} />
            <span>
              DawatBhejo
              <span className="brand-sub">Admin panel</span>
            </span>
          </Link>
          <div className={`collapse navbar-collapse${open ? " show" : ""}`}>
            <ul className="navbar-nav pt-lg-3">
              {NAV.map(({ href, label, icon: Icon, exact, badge }) => (
                <li key={href} className={`nav-item${active(href, exact) ? " active" : ""}`}>
                  <Link className="nav-link" href={href}>
                    <span className="nav-link-icon d-md-none d-lg-inline-block">
                      <Icon size={20} stroke={1.6} />
                    </span>
                    <span className="nav-link-title">{label}</span>
                    {badge && pending > 0 && <span className="badge bg-orange text-white">{pending}</span>}
                  </Link>
                </li>
              ))}
              <li className="nav-item">
                <a className="nav-link" href="/" target="_blank" rel="noreferrer">
                  <span className="nav-link-icon d-md-none d-lg-inline-block">
                    <IconExternalLink size={20} stroke={1.6} />
                  </span>
                  <span className="nav-link-title">Open website</span>
                </a>
              </li>
            </ul>
            <div className="sidebar-foot mt-auto">
              <b>{admin.name || admin.username}</b>
              <span>@{admin.username}</span>
              <form action={logoutAction} className="mt-2">
                <button className="btn btn-sm btn-outline-light w-100" type="submit">
                  <IconLogout size={16} className="me-1" /> Log out
                </button>
              </form>
            </div>
          </div>
        </div>
      </aside>
      <div className="page-wrapper">{children}</div>
    </div>
  );
}
