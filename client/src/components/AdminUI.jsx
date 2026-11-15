import { FiX } from 'react-icons/fi';

// Title row at the top of each admin page, with an optional button on the right.
export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="admin-page-head">
      <div>
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
      </div>
      <div className="admin-page-actions">{children}</div>
    </div>
  );
}

export function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <FiX />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}

// Table wrapper that also handles the loading, error and empty states.
export function DataTable({ loading, error, empty, columns, children }) {
  if (loading) return <p className="muted">Loading…</p>;
  return (
    <>
      {error && <p className="alert alert-error">{error}</p>}
      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {empty ? (
              <tr>
                <td colSpan={columns.length} className="muted table-empty">
                  Nothing here yet.
                </td>
              </tr>
            ) : (
              children
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
