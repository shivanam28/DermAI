import { useState } from "react";
import { getDiseaseDetails } from "../utils/diseaseInfo.js";

export default function TopPredictionsList({ predictions = [], defaultCount = 3 }) {
  const [showAll, setShowAll] = useState(false);

  if (!predictions || predictions.length === 0) {
    return <div className="muted small">No prediction data available.</div>;
  }

  const items = showAll ? predictions : predictions.slice(0, defaultCount);

  return (
    <div style={{ margin: "1rem 0" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.85rem" }}>
        <h3 style={{ margin: 0, fontSize: "1.1rem" }}>
          Top {showAll ? predictions.length : defaultCount} Predictions
        </h3>
        {predictions.length > defaultCount && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowAll(!showAll)}
          >
            {showAll ? "Show Top 3" : `View All ${predictions.length}`}
          </button>
        )}
      </div>

      <div className="predictions-list">
        {items.map((item, idx) => {
          const info = getDiseaseDetails(item.class_name);
          const pct = (item.score * 100).toFixed(1);
          const isTop = idx === 0;

          return (
            <div key={item.class_name} className={`pred-item ${isTop ? "top-rank" : ""}`}>
              {/* Circular disease code tag */}
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "50%",
                  background: isTop ? "#7044D4" : "#EAE4F7",
                  color: isTop ? "#fff" : "#7044D4",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 800,
                  fontSize: "0.8rem",
                  flexShrink: 0,
                }}
              >
                {item.class_name}
              </div>

              {/* Title & subtitle */}
              <div className="pred-info">
                <div className="pred-title">{info.name}</div>
                <div className="pred-subtitle">{info.subtitle}</div>
                <div className="pred-bar-bg">
                  <div
                    className="pred-bar-fill"
                    style={{
                      width: `${pct}%`,
                      background: isTop ? "#7044D4" : "#9B76E6",
                    }}
                  />
                </div>
              </div>

              {/* Score */}
              <div className="pred-score-block">
                <div className="pred-pct">{pct}%</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
