import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { getDiseaseDetails } from "../utils/diseaseInfo.js";

function HistoryItem({ c }) {
  const [prediction, setPrediction] = useState(null);
  const [thumbUrl, setThumbUrl] = useState(null);

  useEffect(() => {
    let cancelled = false;

    // Fetch predictions for this case
    api.listCasePredictions(c.case_id).then((preds) => {
      if (!cancelled && preds && preds.length > 0) {
        setPrediction(preds[0]);
      }
    }).catch(() => {});

    // Fetch thumbnail if image exists
    const firstImg = c.images?.[0];
    if (firstImg) {
      api.fetchImageBlob(c.case_id, firstImg.image_id).then((blob) => {
        if (!cancelled) setThumbUrl(URL.createObjectURL(blob));
      }).catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [c.case_id, c.images]);

  const diseaseCode = prediction?.predicted_class || (c.status === "completed" ? "ANALYZED" : "UPLOADED");
  const dInfo = getDiseaseDetails(diseaseCode);
  const confPct = prediction ? ((prediction.confidence || 0) * 100).toFixed(1) : null;
  const dateStr = new Date(c.created_at).toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
  const timeStr = new Date(c.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <Link to={`/cases/${c.case_id}`} className="history-card">
      <div className="history-left">
        {thumbUrl ? (
          <img src={thumbUrl} alt="Thumbnail" className="history-thumb" />
        ) : (
          <div className="history-thumb" style={{ display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>
            🔬
          </div>
        )}

        <div>
          <div className="history-diag">
            {prediction ? dInfo.name : "Skin Image Analysis"}
          </div>
          <div className="history-time">
            {dateStr} • {timeStr}
          </div>
        </div>
      </div>

      <div className="history-right">
        {confPct ? (
          <span className="badge badge-success" style={{ fontSize: "0.88rem", padding: "0.35rem 0.85rem" }}>
            {confPct}%
          </span>
        ) : (
          <span className="badge badge-neutral">
            {c.status}
          </span>
        )}

        <span style={{ color: "var(--primary)", fontWeight: 700, fontSize: "0.95rem" }}>
          View Details →
        </span>
      </div>
    </Link>
  );
}

export default function HistoryPage() {
  const [cases, setCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    setIsLoading(true);
    api.listCases({ limit: 50 })
      .then((items) => setCases(items || []))
      .catch((err) => setError(err))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h1 style={{ margin: 0 }}>Prediction History</h1>
          <p className="subtitle" style={{ margin: "4px 0 0" }}>
            Your past skin analyses and diagnostic records
          </p>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            style={{ width: "auto", padding: "0.45rem 1rem", fontSize: "0.88rem" }}
          >
            <option value="all">All Analyses</option>
            <option value="recent">Recent First</option>
          </select>

          <Link to="/" className="btn btn-sm">
            + New Analysis
          </Link>
        </div>
      </div>

      <ErrorBanner error={error} title="Could not load your analysis history." />

      {isLoading ? (
        <div className="center muted">Loading history records...</div>
      ) : cases.length === 0 ? (
        <div className="card center" style={{ padding: "3rem 1.5rem" }}>
          <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>📋</div>
          <h2>No Previous Analyses Yet</h2>
          <p className="subtitle">When you capture or upload skin photos, your structured records and Grad-CAM insights will appear here.</p>
          <Link to="/" className="btn btn-lg">
            Start Your First Skin Check →
          </Link>
        </div>
      ) : (
        <div>
          <div className="history-list">
            {cases.map((c) => (
              <HistoryItem key={c.case_id} c={c} />
            ))}
          </div>

          <div className="banner banner-disclaimer" style={{ marginTop: "1.5rem" }}>
            <span>💜</span>
            <div>
              <strong>Skin Health Tracking:</strong> Compare images over time to monitor changes in diameter, borders, or color. If a lesion evolves, consult a clinician.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
