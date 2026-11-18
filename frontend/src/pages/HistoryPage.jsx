import { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { getDiseaseDetails } from "../utils/diseaseInfo.js";

function HistoryItem({ c, onDeleteCase }) {
  const [prediction, setPrediction] = useState(null);
  const [thumbUrl, setThumbUrl] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    // Fetch predictions for this case
    api
      .listCasePredictions(c.case_id)
      .then((preds) => {
        if (!cancelled && preds && preds.length > 0) {
          setPrediction(preds[0]);
        }
      })
      .catch(() => {});

    // Fetch thumbnail if image exists
    const firstImg = c.images?.[0];
    if (firstImg) {
      api
        .fetchImageBlob(c.case_id, firstImg.image_id)
        .then((blob) => {
          if (!cancelled) setThumbUrl(URL.createObjectURL(blob));
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [c.case_id, c.images]);

  async function handleDelete(e) {
    e.preventDefault();
    e.stopPropagation();

    const confirmed = window.confirm(
      "Are you sure you want to delete this skin analysis record? This action cannot be undone."
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      await api.deleteCase(c.case_id);
      window.alert("Deleted successfully.");
      if (onDeleteCase) {
        onDeleteCase(c.case_id);
      }
    } catch (err) {
      if (err.status === 404 || err.message?.includes("No case exists") || err.message?.includes("not found")) {
        window.alert("Deleted successfully.");
        if (onDeleteCase) {
          onDeleteCase(c.case_id);
        }
        return;
      }
      window.alert("Failed to delete case: " + (err.message || "Please try again."));
      setIsDeleting(false);
    }
  }

  const diseaseCode = prediction?.predicted_class || (c.status === "completed" ? "ANALYZED" : "UPLOADED");
  const dInfo = getDiseaseDetails(diseaseCode);
  const confPct = prediction ? ((prediction.confidence || 0) * 100).toFixed(1) : null;
  const dateStr = new Date(c.created_at).toLocaleDateString([], { day: "2-digit", month: "short", year: "numeric" });
  const timeStr = new Date(c.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div
      className={`history-card-wrapper ${isDeleting ? "is-deleting" : ""}`}
      style={isDeleting ? { opacity: 0.35, pointerEvents: "none", transition: "opacity 0.2s" } : undefined}
    >
      <Link to={`/cases/${c.case_id}`} className="history-card">
        <div className="history-left">
          {thumbUrl ? (
            <img src={thumbUrl} alt="Thumbnail" className="history-thumb" />
          ) : (
            <div
              className="history-thumb"
              style={{ display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary)" }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 18h8" />
                <path d="M3 22h18" />
                <path d="M14 22a7 7 0 1 0-14 0" />
                <path d="M9 14h2" />
                <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
              </svg>
            </div>
          )}

          <div className="history-info-col">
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

          <span className="history-view-link">
            View Details →
          </span>
        </div>
      </Link>

      {/* Delete button option */}
      <button
        type="button"
        className="history-delete-btn"
        onClick={handleDelete}
        disabled={isDeleting}
        title="Delete this analysis"
        aria-label="Delete this analysis"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6" />
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          <line x1="10" y1="11" x2="10" y2="17" />
          <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
      </button>
    </div>
  );
}

export default function HistoryPage() {
  const [cases, setCases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("recent"); // "recent" | "oldest" | "completed" | "all"
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setIsLoading(true);
    api
      .listCases({ limit: 100 })
      .then((items) => setCases(items || []))
      .catch((err) => setError(err))
      .finally(() => setIsLoading(false));
  }, []);

  function handleCaseDeleted(deletedCaseId) {
    setCases((prev) => prev.filter((item) => item.case_id !== deletedCaseId));
  }

  // Filter and Sort cases (including "Oldest First" and search filtering)
  const filteredCases = useMemo(() => {
    let result = [...cases];

    if (filter === "completed") {
      result = result.filter((c) => c.status === "completed");
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter((c) => {
        const idMatch = c.case_id.toLowerCase().includes(q);
        const statusMatch = c.status?.toLowerCase().includes(q);
        const dateMatch = new Date(c.created_at).toLocaleDateString().toLowerCase().includes(q);
        return idMatch || statusMatch || dateMatch;
      });
    }

    if (filter === "oldest") {
      // Oldest first: sort ascending by date
      result.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    } else {
      // Recent first (or all): sort descending by date
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    return result;
  }, [cases, filter, searchQuery]);

  return (
    <div className="history-page-container">
      <div className="history-top-header">
        <div>
          <h1 style={{ margin: 0 }}>Prediction History</h1>
          <p className="subtitle" style={{ margin: "4px 0 0" }}>
            Your past skin analyses and diagnostic records
          </p>
        </div>

        <div className="history-header-actions">
          {/* Real-time search input */}
          <div className="history-search-wrapper">
            <span className="history-search-icon">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Search by ID or date..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="history-search-input"
              aria-label="Search analyses"
            />
            {searchQuery && (
              <button
                type="button"
                className="history-clear-search"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="history-filter-select"
            aria-label="Filter analyses"
          >
            <option value="recent">Recent First (Newest)</option>
            <option value="oldest">Oldest First</option>
            <option value="completed">Completed Analyses Only</option>
            <option value="all">All Analyses</option>
          </select>

          {/* New Analysis button directs to /scan */}
          <Link to="/scan" className="btn btn-primary history-new-analysis-btn">
            + New Analysis
          </Link>
        </div>
      </div>

      <ErrorBanner error={error} title="Could not load your analysis history." />

      {isLoading ? (
        <div className="center muted" style={{ padding: "3rem 0" }}>
          <div className="analysis-spinner-ring" style={{ margin: "0 auto 1rem" }} />
          Loading history records...
        </div>
      ) : cases.length === 0 ? (
        <div className="card center history-empty-card">
          <div style={{ marginBottom: "1rem", color: "var(--primary)" }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
          </div>
          <h2>No Previous Analyses Yet</h2>
          <p className="subtitle">
            When you capture or upload skin photos, your structured records and Grad-CAM insights will appear here.
          </p>
          <Link to="/scan" className="btn btn-lg">
            Start Your First Skin Check →
          </Link>
        </div>
      ) : filteredCases.length === 0 ? (
        <div className="card center history-empty-card">
          <div style={{ marginBottom: "0.5rem", color: "var(--muted)" }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <h3>No Matching Analyses Found</h3>
          <p className="subtitle">
            No records matched your search query. Try clearing the search or changing the filter.
          </p>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSearchQuery("");
              setFilter("recent");
            }}
          >
            Clear Search & Filters
          </button>
        </div>
      ) : (
        <div>
          <div className="history-list">
            {filteredCases.map((c) => (
              <HistoryItem key={c.case_id} c={c} onDeleteCase={handleCaseDeleted} />
            ))}
          </div>

          <div className="banner banner-disclaimer" style={{ marginTop: "1.5rem" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div>
              <strong>Skin Health Tracking:</strong> Compare images over time to monitor changes in diameter, borders, or color. If a lesion evolves, consult a clinician.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
