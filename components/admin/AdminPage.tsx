/** Standard Tabler page: header with title (and optional buttons), then the body. title={null} skips the header. */
export default function AdminPage({ pretitle, title, actions, children }: { pretitle?: React.ReactNode; title: React.ReactNode; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      {title !== null && (
        <div className="page-header d-print-none">
          <div className="container-xl">
            <div className="row g-2 align-items-center">
              <div className="col">
                {pretitle && <div className="page-pretitle">{pretitle}</div>}
                <h2 className="page-title">{title}</h2>
              </div>
              {actions && <div className="col-auto ms-auto d-print-none">{actions}</div>}
            </div>
          </div>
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
