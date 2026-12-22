import { IconChartBar, IconCreditCard, IconShieldCheck } from "@tabler/icons-react";
import { LogoMark } from "@/components/Logo";

/** Split-screen page for the admin login and setup: brand panel on the left, the form on the right. */
export default function AuthPage({ title, subtitle, children, foot }: { title: string; subtitle?: string; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="admin-auth">
      <aside className="admin-auth-brand" aria-hidden>
        <div className="aab-pattern" />
        <div className="aab-glow" />
        <div className="aab-inner">
          <span className="aab-logo">
            <span className="aab-plate"><LogoMark size={40} /></span> <span>Dawat<em>Bhejo</em></span>
          </span>
          <div className="aab-copy">
            <span className="aab-kicker">Admin console</span>
            <h2>Every invitation, payment and guest, in one place.</h2>
            <ul>
              <li><IconCreditCard size={18} /> Approve payments in one click</li>
              <li><IconChartBar size={18} /> Daily revenue and orders at a glance</li>
              <li><IconShieldCheck size={18} /> Private, admin-only access</li>
            </ul>
          </div>
          <span className="aab-urdu" lang="ur">دعوت بھیجو</span>
        </div>
      </aside>
      <main className="admin-auth-main">
        <div className="admin-auth-box">
          <span className="aab-logo mobile-only">
            <LogoMark size={38} /> <span>Dawat<em>Bhejo</em></span>
          </span>
          <h1 className="admin-auth-title">{title}</h1>
          {subtitle && <p className="admin-auth-sub">{subtitle}</p>}
          {children}
          {foot && <div className="admin-auth-foot">{foot}</div>}
        </div>
      </main>
    </div>
  );
}
