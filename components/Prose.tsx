export default function Prose({ title, updated, children }: { title: string; updated?: string; children: React.ReactNode }) {
  return (
    <section className="section">
      <div className="container narrow prose">
        <h1>{title}</h1>
        {updated && <p className="muted small">Last updated: {updated}</p>}
        {children}
      </div>
    </section>
  );
}
