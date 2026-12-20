import Link from "next/link";

type Props = {
  pretitle?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
};

/** Admin page: a premium header (icon, title, description, buttons), then the body. title={null} skips the header. */
export default function AdminPage({ pretitle, title, description, icon, actions, children }: Props) {
  return (
    <>
      {title !== null && (
        <div className="container-xl">
          <header className="admin-pagehead">
            {icon && <span className="admin-pagehead-icon">{icon}</span>}
            <div className="admin-pagehead-text">
              {pretitle && <div className="admin-pagehead-pre">{pretitle}</div>}
              <h1 className="admin-pagehead-title">{title}</h1>
              {description && <p className="admin-pagehead-desc">{description}</p>}
            </div>
            {actions && <div className="admin-pagehead-actions">{actions}</div>}
          </header>
        </div>
      )}
      <div className="page-body">
        <div className="container-xl">{children}</div>
      </div>
      <footer className="footer footer-transparent d-print-none">
        <div className="container-xl text-secondary small d-flex flex-wrap gap-2 justify-content-between">
          <span>© {new Date().getFullYear()} DawatBhejo · Admin console</span>
          <span>All times are Pakistan time</span>
        </div>
      </footer>
    </>
  );
}

export function MissingTable({ file, what }: { file: string; what: string }) {
  return (
    <div className="alert alert-warning" role="alert">
      <div className="alert-title">{what} is not switched on yet</div>
      Run <code>{file}</code> in the database (TiDB SQL Editor), then reload this page.
    </div>
  );
}

export type Stat = { label: string; value: React.ReactNode; sub?: React.ReactNode; icon: React.ReactNode; tone?: "teal" | "gold" | "green" | "orange" | "red" | "violet"; href?: string; active?: boolean };

/** A row of small stat tiles. With href they act as filters. */
export function StatStrip({ items }: { items: Stat[] }) {
  return (
    <div className="admin-stats-strip">
      {items.map((s) => {
        const body = (
          <>
            <span className={`strip-icon tone-${s.tone ?? "teal"}`}>{s.icon}</span>
            <span className="strip-text">
              <span className="strip-label">{s.label}</span>
              <span className="strip-value">{s.value}</span>
              {s.sub && <span className="strip-sub">{s.sub}</span>}
            </span>
          </>
        );
        return s.href ? (
          <Link key={s.label} href={s.href} className={`strip-tile is-link${s.active ? " active" : ""}`} aria-current={s.active ? "page" : undefined}>
            {body}
          </Link>
        ) : (
          <div key={s.label} className="strip-tile">{body}</div>
        );
      })}
    </div>
  );
}

/** Segmented tabs with counts, for card headers. */
export function Tabs({ items }: { items: { label: string; href: string; count?: number; active?: boolean }[] }) {
  return (
    <nav className="admin-tabs" aria-label="Filter">
      {items.map((t) => (
        <Link key={t.href} href={t.href} className={`admin-tab${t.active ? " active" : ""}`} aria-current={t.active ? "page" : undefined}>
          {t.label}
          {t.count !== undefined && <span className="admin-tab-count">{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** Friendly empty state inside a card or table. */
export function Empty({ icon, title, text }: { icon: React.ReactNode; title: string; text?: string }) {
  return (
    <div className="admin-empty-state">
      <span className="admin-empty-icon">{icon}</span>
      <b>{title}</b>
      {text && <span className="text-secondary">{text}</span>}
    </div>
  );
}
