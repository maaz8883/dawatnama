import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div className="page page-center">
      <div className="container-tight py-4">
        <div className="empty">
          <div className="empty-header">404</div>
          <p className="empty-title">Not found</p>
          <p className="empty-subtitle text-secondary">This order or page doesn&apos;t exist.</p>
          <div className="empty-action"><Link href="/admin" className="btn btn-primary">Back to the dashboard</Link></div>
        </div>
      </div>
    </div>
  );
}
