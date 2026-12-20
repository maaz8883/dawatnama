import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container narrow center">
        <h1>Page not found</h1>
        <p className="lead">This page doesn&apos;t exist, or the link has changed.</p>
        <Link className="btn" href="/designs">Browse designs</Link>
      </div>
    </section>
  );
}
