import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import { formatDate, shortId } from "../utils/format.js";

export default function CasesPage() {
  const [cases, setCases] = useState(null); // null = still loading
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setError(null);
    setCases(null);
    try {
      setCases(await api.listCases({ limit: 50 }));
    } catch (err) {
      setError(err);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section>
      <div className="page-head">
        <h1>My cases</h1>
        <Link to="/cases/new" className="btn">
          New case
        </Link>
      </div>
      <ErrorBanner error={error} title="Could not load your cases." />
      {error && (
        <button type="button" className="btn btn-secondary" onClick={load}>
          Try again
        </button>
      )}
      {!error && cases === null && <p className="muted">Loading cases...</p>}
      {cases && cases.length === 0 && (
        <div className="card">
          <p>You have no cases yet.</p>
          <Link to="/cases/new" className="btn">
            Create your first case
          </Link>
        </div>
      )}
      {cases && cases.length > 0 && (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case</th>
                <th>Status</th>
                <th>Images</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.case_id}>
                  <td>
                    <Link to={`/cases/${c.case_id}`}>{shortId(c.case_id)}</Link>
                  </td>
                  <td>
                    <StatusBadge status={c.status} />
                  </td>
                  <td>{c.images.length}</td>
                  <td>{formatDate(c.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
