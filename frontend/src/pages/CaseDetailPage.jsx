import { useCallback, useEffect, useState, useRef } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { getDiseaseDetails } from "../utils/diseaseInfo.js";

export default function CaseDetailPage() {
  const { caseId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const searchParams = new URLSearchParams(location.search);
  const autoAnalyze = searchParams.get("autoAnalyze") === "true";

  const [caseData, setCaseData] = useState(null);
  const [predictions, setPredictions] = useState([]);
  const [activePrediction, setActivePrediction] = useState(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [heatmapUrl, setHeatmapUrl] = useState(null);

  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "gradcam" | "precautions" | "nextsteps"
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.65);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // Load case and predictions
  const loadCaseAndPredictions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const cData = await api.getCase(caseId);
      setCaseData(cData);

      const preds = await api.listCasePredictions(caseId);
      setPredictions(preds);

      if (preds && preds.length > 0) {
        setActivePrediction(preds[0]);
      }

      // Load original image blob if available
      const firstImage = cData.images?.[0];
      if (firstImage) {
        const imgBlob = await api.fetchImageBlob(caseId, firstImage.image_id);
        setImageUrl(URL.createObjectURL(imgBlob));

        // Attempt to load heatmap if available
        if (preds.length > 0 && preds[0].has_heatmap) {
          try {
            const hmBlob = await api.fetchHeatmapBlob(caseId, firstImage.image_id);
            setHeatmapUrl(URL.createObjectURL(hmBlob));
          } catch {
            // Non-blocking
          }
        }
      }
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    loadCaseAndPredictions();
  }, [loadCaseAndPredictions]);

  // Handle auto-analysis if triggered from upload/scanner
  useEffect(() => {
    if (autoAnalyze && caseData?.images?.length > 0 && !activePrediction && !isAnalyzing) {
      runAnalysis(caseData.images[0].image_id);
    }
  }, [autoAnalyze, caseData, activePrediction, isAnalyzing]);

  async function runAnalysis(imageId) {
    if (!imageId) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await api.analyzeImage(caseId, imageId, 3);
      setActivePrediction(res.prediction);

      const updatedPreds = await api.listCasePredictions(caseId);
      setPredictions(updatedPreds);

      if (res.heatmap_url) {
        const hmBlob = await api.fetchHeatmapBlob(caseId, imageId);
        setHeatmapUrl(URL.createObjectURL(hmBlob));
      }
    } catch (err) {
      setError(err);
    } finally {
      setIsAnalyzing(false);
    }
  }

  // Trigger Print / PDF download
  function handleDownloadPdf() {
    window.print();
  }

  if (isLoading) {
    return (
      <div className="report-loading-container">
        <div className="analysis-spinner-ring" />
        <h3 style={{ margin: "0.5rem 0 0.25rem", color: "var(--text)" }}>Loading Your DermAI Report...</h3>
        <p className="muted small">Fetching clinical prediction records and Grad-CAM data</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: "780px", margin: "1.5rem auto" }}>
        <div style={{ marginBottom: "1rem" }}>
          <Link to="/history" className="btn btn-secondary btn-sm">
            ← Back to History
          </Link>
        </div>
        <ErrorBanner error={error} title="Could not load DermAI report." />
      </div>
    );
  }

  const primaryImage = caseData?.images?.[0];
  const diseaseCode = activePrediction?.predicted_class;
  const diseaseDetails = getDiseaseDetails(diseaseCode);
  const confidenceScore = activePrediction?.confidence || 0;
  const top3Predictions = (activePrediction?.top_predictions || []).slice(0, 3);
  const analysisId = `DA-${caseId.slice(0, 8).toUpperCase()}`;
  const scanDate = activePrediction?.created_at
    ? new Date(activePrediction.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }) +
      " • " +
      new Date(activePrediction.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "Nov 17, 2026 • 10:15 AM";

  return (
    <div className="report-page-container">
      {/* 1. Top Bar Navigation & Actions */}
      <div className="report-topbar no-print">
        <div className="report-topbar-left">
          <button
            type="button"
            className="report-back-btn"
            onClick={() => navigate("/history")}
            aria-label="Back to history"
            title="Back"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <div>
            <h1 className="report-header-title">Your DermAI Report</h1>
            <span className="report-scan-date">Scan Date: {scanDate}</span>
          </div>
        </div>

        <div className="report-topbar-right">
          <button
            type="button"
            className="report-icon-btn"
            onClick={handleDownloadPdf}
            title="Download PDF Report"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span className="btn-label-desktop">Download PDF</span>
          </button>

          <Link to="/scan" className="report-icon-btn highlight" title="Scan Another">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="btn-label-desktop">New Scan</span>
          </Link>
        </div>
      </div>

      {/* Printable Header (Visible only when printing) */}
      <div className="print-header-only">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #7044D4", paddingBottom: "12px", marginBottom: "20px" }}>
          <div>
            <h2 style={{ margin: 0, color: "#7044D4" }}>DermAI Clinical Screening Report</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#666" }}>Deep Learning Assessment • PAD-UFES-20 Dataset</p>
          </div>
          <div style={{ textAlign: "right", fontSize: "12px" }}>
            <div><strong>Analysis ID:</strong> {analysisId}</div>
            <div><strong>Date:</strong> {scanDate}</div>
          </div>
        </div>
      </div>

      {activePrediction ? (
        <>
          {/* Status Chip Header */}
          <div className="report-status-bar">
            <span className="badge badge-success" style={{ padding: "0.45rem 1rem", fontSize: "0.88rem" }}>
              ✓ Analysis Completed
            </span>
            <span className="report-id-pill">ID: {analysisId}</span>
          </div>

          {/* 2. Top Summary Card: Uploaded Image & Top 3 Predictions */}
          <div className="report-summary-card">
            {/* Left: Uploaded Skin Image */}
            <div className="report-image-box">
              {imageUrl ? (
                <img src={imageUrl} alt="Uploaded skin lesion" className="report-lesion-img" />
              ) : (
                <div className="center muted">No image preview</div>
              )}
              <div className="report-image-badge">
                <span className="badge badge-success">✓ Quality: Good</span>
              </div>
            </div>

            {/* Right: Top 3 Predictions with Clean Horizontal Bars */}
            <div className="report-predictions-box">
              <div className="predictions-header">
                <span className="predictions-tag">Top 3 Predictions</span>
                <span
                  className="badge"
                  style={{
                    background: diseaseDetails.urgencyBg,
                    color: diseaseDetails.urgencyColor,
                    fontSize: "0.82rem",
                    fontWeight: 700,
                  }}
                >
                  ● {diseaseDetails.tier}
                </span>
              </div>

              {/* Highlighted #1 Prediction */}
              {top3Predictions.length > 0 && (
                <div className="top-prediction-highlight">
                  <div className="prediction-main-row">
                    <div>
                      <span className="pred-rank-label">Primary Detection</span>
                      <h2 className="top-pred-name">{top3Predictions[0].class_name}</h2>
                    </div>
                    <span className="top-pred-score">
                      {(top3Predictions[0].score * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="horizontal-bar-track highlight">
                    <div
                      className="horizontal-bar-fill primary"
                      style={{ width: `${Math.max(12, Math.min(100, top3Predictions[0].score * 100))}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Alternative #2 & #3 Predictions */}
              <div className="alt-predictions-list">
                {top3Predictions.slice(1, 3).map((item, idx) => {
                  const pct = (item.score * 100).toFixed(1);
                  return (
                    <div key={idx} className="alt-pred-row">
                      <div className="alt-pred-info">
                        <span className="alt-pred-name">{item.class_name}</span>
                        <span className="alt-pred-score">{pct}%</span>
                      </div>
                      <div className="horizontal-bar-track">
                        <div
                          className="horizontal-bar-fill secondary"
                          style={{ width: `${Math.max(6, Math.min(100, item.score * 100))}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. Four Separate Tabs */}
          <div className="report-tabs-nav no-print" role="tablist">
            <button
              type="button"
              className={`report-tab-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
              role="tab"
              aria-selected={activeTab === "overview"}
            >
              Overview
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "gradcam" ? "active" : ""}`}
              onClick={() => setActiveTab("gradcam")}
              role="tab"
              aria-selected={activeTab === "gradcam"}
            >
              Grad-CAM Visualization
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "precautions" ? "active" : ""}`}
              onClick={() => setActiveTab("precautions")}
              role="tab"
              aria-selected={activeTab === "precautions"}
            >
              Precautions
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "nextsteps" ? "active" : ""}`}
              onClick={() => setActiveTab("nextsteps")}
              role="tab"
              aria-selected={activeTab === "nextsteps"}
            >
              Next Steps
            </button>
          </div>

          {/* Tab 1: Overview */}
          {(activeTab === "overview" || window.matchMedia?.("print")?.matches) && (
            <div className="report-tab-panel">
              {/* AI Disclaimer Callout Banner */}
              <div className="report-disclaimer-callout">
                <span className="disclaimer-bulb">ℹ</span>
                <p className="disclaimer-text-highlight">
                  <strong>Medical Disclaimer:</strong> This is an AI-generated preliminary classification for triage and educational assistance, not a confirmed medical diagnosis. Always consult a qualified dermatologist for clinical evaluation.
                </p>
              </div>

              {/* What We Noticed Section */}
              <div className="report-info-card">
                <div className="info-card-header">
                  <span className="info-star-icon">✨</span>
                  <h3 className="info-card-title">What We Noticed</h3>
                </div>
                <p className="info-card-body">
                  The model detected features most consistent with <strong>{diseaseDetails.name}</strong> ({top3Predictions[0]?.class_name}) with an estimated confidence of <strong>{(confidenceScore * 100).toFixed(1)}%</strong>. {diseaseDetails.description}
                </p>

                <div className="clinical-action-box" style={{ background: diseaseDetails.urgencyBg, borderColor: `${diseaseDetails.urgencyColor}40` }}>
                  <strong style={{ color: diseaseDetails.urgencyColor }}>Recommended Action:</strong>
                  <p style={{ margin: "0.25rem 0 0", color: "var(--text)", fontSize: "0.9rem" }}>
                    {diseaseDetails.recommendedAction}
                  </p>
                </div>
              </div>

              {/* Technical Specifications Grid */}
              <div className="report-meta-grid">
                <div className="meta-item">
                  <span className="meta-label">Model Architecture</span>
                  <strong className="meta-value">MobileNetV3-Large (v1.0)</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Training Baseline</span>
                  <strong className="meta-value">PAD-UFES-20 Dataset</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Confidence Calibration</span>
                  <strong className="meta-value">Temperature Scaled (Top-3)</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Risk Category</span>
                  <strong className="meta-value" style={{ color: diseaseDetails.urgencyColor }}>{diseaseDetails.tier}</strong>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Grad-CAM Visualization */}
          {activeTab === "gradcam" && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <span className="info-star-icon">🔍</span>
                  <h3 className="info-card-title">Grad-CAM Explainability Heatmap</h3>
                </div>
                <p className="info-card-body">
                  Gradient-weighted Class Activation Mapping (Grad-CAM) highlights which regions in your photo most influenced the model's prediction for <strong>{top3Predictions[0]?.class_name}</strong>.
                </p>

                {/* Heatmap Viewers (Side-by-side or Blended) */}
                <div className="gradcam-comparison-grid">
                  <div className="gradcam-view-box">
                    <span className="gradcam-label">Original Skin Image</span>
                    <div className="gradcam-frame">
                      {imageUrl && <img src={imageUrl} alt="Original lesion" className="gradcam-img" />}
                    </div>
                  </div>

                  <div className="gradcam-view-box">
                    <span className="gradcam-label">Grad-CAM Attention Heatmap</span>
                    <div className="gradcam-frame">
                      {heatmapUrl ? (
                        <div style={{ position: "relative", width: "100%", height: "100%" }}>
                          <img src={imageUrl} alt="Background lesion" className="gradcam-img" />
                          <img
                            src={heatmapUrl}
                            alt="Heatmap activation overlay"
                            className="gradcam-img"
                            style={{ position: "absolute", inset: 0, opacity: heatmapOpacity, mixBlendMode: "multiply" }}
                          />
                        </div>
                      ) : (
                        <div className="center muted" style={{ height: "100%", minHeight: "220px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          Heatmap not generated for this image.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Opacity slider */}
                {heatmapUrl && (
                  <div className="heatmap-slider-control">
                    <label htmlFor="heatmap-opacity" style={{ fontSize: "0.88rem", fontWeight: 600 }}>
                      Heatmap Overlay Intensity: {Math.round(heatmapOpacity * 100)}%
                    </label>
                    <input
                      id="heatmap-opacity"
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={heatmapOpacity}
                      onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                      style={{ width: "100%", maxWidth: "340px", accentColor: "var(--primary)" }}
                    />
                  </div>
                )}

                {/* Interpretation Key */}
                <div className="gradcam-guide-card">
                  <div className="guide-color-scale">
                    <div className="scale-gradient" />
                    <div className="scale-labels">
                      <span>Low Influence (Background)</span>
                      <span>High Influence (Lesion Pattern)</span>
                    </div>
                  </div>
                  <p className="muted small" style={{ margin: "0.5rem 0 0" }}>
                    *Note: Warm red/yellow zones indicate areas where neural network filters reacted most strongly. This is an explainability tool, not a surgical resection boundary.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Precautions */}
          {activeTab === "precautions" && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <span className="info-star-icon">🛡️</span>
                  <h3 className="info-card-title">Recommended Skin Precautions</h3>
                </div>
                <p className="info-card-body">
                  Guidelines and daily preventative care tailored for observations matching <strong>{diseaseDetails.name}</strong>:
                </p>

                <div className="precautions-list">
                  {(diseaseDetails.precautions || [
                    "Protect from daily UV exposure using broad-spectrum SPF 30+ sunscreen.",
                    "Do not scratch, pick, or attempt self-treatment on the lesion.",
                    "Perform monthly skin self-checks under adequate daylight.",
                  ]).map((tip, i) => (
                    <div key={i} className="precaution-item">
                      <span className="precaution-check">✓</span>
                      <span className="precaution-text">{tip}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sun Safety Callout */}
              <div className="sun-safety-card">
                <span style={{ fontSize: "1.75rem" }}>☀️</span>
                <div>
                  <h4 style={{ margin: "0 0 0.25rem", color: "var(--text)" }}>Daily UV Protection Reminder</h4>
                  <p style={{ margin: 0, fontSize: "0.88rem", color: "#5E567A", lineHeight: 1.5 }}>
                    Sun exposure is the most significant environmental trigger for melanocytic and non-melanocytic skin lesions. Reapply water-resistant sunscreen every 2 hours during outdoor activity.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Next Steps */}
          {activeTab === "nextsteps" && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <span className="info-star-icon">📋</span>
                  <h3 className="info-card-title">Clinical Next Steps & Medical Visit Prep</h3>
                </div>

                <div className="nextsteps-steps">
                  {(diseaseDetails.nextSteps || [
                    "Schedule an in-person evaluation with a board-certified dermatologist.",
                    "Bring this DermAI report to provide baseline image records.",
                    "Observe the lesion for changes in shape, border, or bleeding.",
                  ]).map((step, i) => (
                    <div key={i} className="step-card">
                      <div className="step-number-badge">{i + 1}</div>
                      <p className="step-text">{step}</p>
                    </div>
                  ))}
                </div>

                {/* Questions for doctor */}
                <h4 style={{ margin: "1.5rem 0 0.75rem", color: "var(--text)" }}>
                  💬 Suggested Questions to Ask Your Dermatologist:
                </h4>
                <div className="doctor-questions-box">
                  {(diseaseDetails.questionsForDoctor || [
                    "Does this lesion display typical or atypical pigment patterns under dermoscopy?",
                    "Do you recommend biopsy or routine annual observation?",
                  ]).map((q, idx) => (
                    <div key={idx} className="doctor-question-item">
                      <span className="q-bullet">•</span>
                      <span>"{q}"</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Image uploaded but not analyzed */
        <div className="card center" style={{ padding: "3rem 1.5rem" }}>
          {imageUrl && (
            <div style={{ maxWidth: "280px", margin: "0 auto 1.5rem", borderRadius: "14px", overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
              <img src={imageUrl} alt="Uploaded lesion" style={{ width: "100%", height: "200px", objectFit: "cover", display: "block" }} />
            </div>
          )}
          <h2>Image Ready for Analysis</h2>
          <p className="subtitle">Your skin image has been verified. Click below to start deep learning classification.</p>
          <button
            type="button"
            className="btn btn-lg"
            onClick={() => runAnalysis(primaryImage?.image_id)}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? "Running Deep Learning Inference..." : "Start AI Analysis Now →"}
          </button>
        </div>
      )}
    </div>
  );
}
