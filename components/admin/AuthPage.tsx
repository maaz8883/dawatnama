import { LogoMark } from "@/components/Logo";

/** Centred card for the admin login and setup pages. */
export default function AuthPage({ title, children, foot }: { title: string; children: React.ReactNode; foot?: React.ReactNode }) {
  return (
    <div className="page page-center admin-login">
      <div className="container container-tight py-4">
        <div className="text-center mb-4">
          <span className="brand-big">
            <LogoMark size={44} /> <span>Dawat<em>Bhejo</em></span>
          </span>
          <div className="text-secondary mt-1 small text-uppercase" style={{ letterSpacing: "0.14em" }}>Admin panel</div>
        </div>
        <div className="card card-md">
          <div className="card-body">
            <h2 className="h2 text-center mb-4">{title}</h2>
            {children}
          </div>
        </div>
        {foot && <div className="text-center text-secondary mt-3">{foot}</div>}
      </div>
    </div>
  );
}
