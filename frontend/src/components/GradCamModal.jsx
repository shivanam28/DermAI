import { useState } from "react";
import { getDiseaseDetails } from "../utils/diseaseInfo.js";

export default function GradCamModal({
  isOpen,
  onClose,
  originalImageUrl,
  heatmapUrl,
  prediction,
  imageQuality,
  analysisId,
  analyzedAt,
}) {
  const [activeTab, setActiveTab] = useState("gradcam");

  if (!isOpen) return null;

  const predClass = prediction?.predicted_class || "UNKNOWN";
  const info = getDiseaseDetails(predClass);
  const confPct = ((prediction?.confidence || 0) * 100).toFixed(1);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Detailed Analysis & Explainability</h2>
            <div className="muted small" style={{ marginTop: "2px" }}>
              Analysis ID: {analysisId || "DA-20261113-001"} • {analyzedAt ? new Date(analyzedAt).toLocaleString() : ""}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: "50%", width: "36px", height: "36px", padding: 0 }}
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* Tab strip */}
        <div className="modal-tabs">
          <button
            type="button"
            className={`tab-btn ${activeTab === "gradcam" ? "active" : ""}`}
            onClick={() => setActiveTab("gradcam")}
          >
            Grad-CAM Heatmap
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "classifications" ? "active" : ""}`}
            onClick={() => setActiveTab("classifications")}
          >
            Class Probabilities
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "details" ? "active" : ""}`}
            onClick={() => setActiveTab("details")}
          >
            Technical Details
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {activeTab === "gradcam" && (
            <div>
              <div className="side-by-side">
                <div className="cam-panel">
                  <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>Original Photo</div>
                  <img src={originalImageUrl} alt="Original Lesion" />
                  <span className="muted small">Uploaded skin image (normalized for model)</span>
                </div>

                <div className="cam-panel">
                  <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "var(--primary)" }}>
                    Grad-CAM Overlay
                  </div>
                  {heatmapUrl ? (
                    <img src={heatmapUrl} alt="Grad-CAM Heatmap" />
                  ) : (
                    <div style={{ padding: "3rem 1rem", textAlign: "center", background: "#f8f8f8", borderRadius: "12px" }}>
                      Generating heatmap overlay...
                    </div>
                  )}
                  <span className="muted small">Class activation heatmap on features[-1]</span>
                </div>
              </div>

              <div className="banner banner-disclaimer" style={{ marginTop: "1.25rem" }}>
                <div>
                  <strong>Explainability Guide:</strong> The warm colors (red / yellow) indicate image regions that most strongly influenced the deep learning model's prediction for <strong>{info.name}</strong> ({confPct}%). Note: Grad-CAM is an interpretability tool showing attention, not an autonomous surgical margin or segmentation mask.
                </div>
              </div>
            </div>
          )}

          {activeTab === "classifications" && (
            <div>
              <h3>All 6 Disease Probability Scores</h3>
              <p className="subtitle">Differential diagnosis ranking from the softmax output layer:</p>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                {(prediction?.top_predictions || []).map((item, idx) => {
                  const dInfo = getDiseaseDetails(item.class_name);
                  const scorePct = (item.score * 100).toFixed(1);
                  return (
                    <div
                      key={item.class_name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.75rem 1rem",
                        background: idx === 0 ? "#F3EEFE" : "#FAF8FF",
                        borderRadius: "10px",
                        border: "1px solid var(--border)",
                      }}
                    >
                      <div>
                        <strong>{dInfo.name}</strong> ({item.class_name})
                        <div className="muted small">{dInfo.category}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span style={{ fontWeight: 800, color: "var(--primary)" }}>{scorePct}%</span>
                        <div style={{ width: "120px", height: "5px", background: "#E8E0F7", borderRadius: "99px", marginTop: "4px" }}>
                          <div style={{ width: `${scorePct}%`, height: "100%", background: "var(--primary)", borderRadius: "99px" }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === "details" && (
            <div>
              <h3>Model & Diagnostic Audit</h3>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginTop: "1rem" }}>
                <div className="card" style={{ padding: "1rem" }}>
                  <div className="muted small">Model Architecture</div>
                  <div style={{ fontWeight: 700, marginTop: "4px" }}>
                    {prediction?.model?.architecture || "MobileNetV3-Large"}
                  </div>
                </div>

                <div className="card" style={{ padding: "1rem" }}>
                  <div className="muted small">Model Version</div>
                  <div style={{ fontWeight: 700, marginTop: "4px" }}>
                    {prediction?.model?.version || "v1.0 (Class-Weighted)"}
                  </div>
                </div>

                <div className="card" style={{ padding: "1rem" }}>
                  <div className="muted small">Clinical Triage Tier</div>
                  <div style={{ fontWeight: 700, marginTop: "4px", color: info.urgencyColor }}>
                    {info.tier}
                  </div>
                </div>

                <div className="card" style={{ padding: "1rem" }}>
                  <div className="muted small">Image Quality Assessment</div>
                  <div style={{ fontWeight: 700, marginTop: "4px", color: "var(--success)" }}>
                    {imageQuality || "Good Quality"}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "1rem" }}>
                <strong>Recommended Clinical Action:</strong>
                <p style={{ marginTop: "4px", color: "var(--text)" }}>{info.recommendedAction}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
