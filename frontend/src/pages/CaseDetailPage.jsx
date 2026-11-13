import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import * as api from "../api/client.js";
import CircularConfidenceGauge from "../components/CircularConfidenceGauge.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import GradCamModal from "../components/GradCamModal.jsx";
import TopPredictionsList from "../components/TopPredictionsList.jsx";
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

  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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

        // Attempt to load heatmap if already present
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

  // Handle auto-analysis if triggered from upload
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
      const res = await api.analyzeImage(caseId, imageId, 6);
      setActivePrediction(res.prediction);

      // Refresh predictions list
      const updatedPreds = await api.listCasePredictions(caseId);
      setPredictions(updatedPreds);

      // Fetch newly generated heatmap overlay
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

  function handleDownloadReport() {
    if (!activePrediction) return;
    const reportData = {
      analysis_id: `DA-${caseId.slice(0, 8).toUpperCase()}`,
      case_id: caseId,
      date: activePrediction.created_at,
      predicted_condition: activePrediction.predicted_class,
      confidence_score: activePrediction.confidence,
      top_predictions: activePrediction.top_predictions,
      risk_triage: activePrediction.risk_triage,
      model_version: activePrediction.model?.version,
      disclaimer: activePrediction.disclaimer,
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `DermAI_Report_${reportData.analysis_id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (isLoading) {
    return (
      <div className="center">
        <p className="muted">Loading case and AI analysis records...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div style={{ marginBottom: "1rem" }}>
          <Link to="/history" className="btn btn-secondary btn-sm">
            ← Back to History
          </Link>
        </div>
        <ErrorBanner error={error} title="Could not load analysis details." />
      </div>
    );
  }

  const primaryImage = caseData?.images?.[0];
  const diseaseCode = activePrediction?.predicted_class;
  const diseaseDetails = getDiseaseDetails(diseaseCode);
  const confidenceScore = activePrediction?.confidence || 0;
  const analysisId = `DA-${caseId.slice(0, 8).toUpperCase()}`;
  const qualityStatus = primaryImage?.quality_status ? primaryImage.quality_status.replace("_", " ") : "Good";

  return (
    <div>
      {/* Top action & status banner */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
        <Link to="/history" className="btn btn-secondary btn-sm" style={{ boxShadow: "none" }}>
          ← Back
        </Link>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          {activePrediction ? (
            <span className="badge badge-success">
              ✓ Analysis Completed
            </span>
          ) : (
            <span className="badge badge-neutral">
              Image Uploaded
            </span>
          )}
        </div>
      </div>

      {/* Main Analysis Result Layout */}
      {activePrediction ? (
        <div className="analysis-grid">
          {/* Left Column: Image, Gauge, Meta */}
          <div className="image-panel">
            <div className="card" style={{ padding: "1.25rem", textAlign: "center" }}>
              <div className="image-frame">
                {imageUrl ? (
                  <img src={imageUrl} alt="Skin lesion" />
                ) : (
                  <div className="center muted">No image preview</div>
                )}
                <div className="image-badge-overlay">
                  <span className="badge badge-success" style={{ background: "rgba(255,255,255,0.92)", color: "var(--success)", backdropFilter: "blur(4px)" }}>
                    ✓ Quality: {qualityStatus}
                  </span>
                </div>
              </div>

              {/* Circular Confidence Meter */}
              <div className="gauge-panel">
                <CircularConfidenceGauge value={confidenceScore} size={150} strokeWidth={11} label="Confidence" />
              </div>

              {/* Metadata pill list */}
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "1rem", display: "flex", flexDirection: "column", gap: "0.4rem", textAlign: "left", fontSize: "0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Analyzed on</span>
                  <span style={{ fontWeight: 600 }}>{new Date(activePrediction.created_at).toLocaleDateString()} • {new Date(activePrediction.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Model Version</span>
                  <span style={{ fontWeight: 600 }}>v1.0 (MobileNetV3)</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span className="muted">Analysis ID</span>
                  <span style={{ fontWeight: 600 }}>{analysisId}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Prediction, Top 3, Risk Triage, Actions */}
          <div className="details-panel">
            <div className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "0.5rem" }}>
                <div>
                  <span className="muted small" style={{ textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}>
                    Predicted Condition
                  </span>
                  <h1 style={{ margin: "0.2rem 0 0.25rem", color: "var(--text)" }}>
                    {diseaseDetails.name}
                  </h1>
                  <p className="muted" style={{ margin: 0, fontSize: "0.95rem" }}>
                    {diseaseDetails.subtitle}
                  </p>
                </div>

                {/* Triage Tier Badge */}
                <div>
                  <span
                    className="badge"
                    style={{
                      background: diseaseDetails.urgencyBg,
                      color: diseaseDetails.urgencyColor,
                      fontSize: "0.85rem",
                      padding: "0.4rem 0.95rem",
                      border: `1px solid ${diseaseDetails.urgencyColor}40`,
                    }}
                  >
                    ● {diseaseDetails.tier}
                  </span>
                </div>
              </div>

              {/* Top 3 Predictions Bar */}
              <TopPredictionsList predictions={activePrediction.top_predictions} defaultCount={3} />

              {/* Triage Action Guidance Card */}
              <div
                style={{
                  background: diseaseDetails.urgencyBg,
                  borderRadius: "14px",
                  padding: "1.1rem 1.25rem",
                  border: `1px solid ${diseaseDetails.urgencyColor}30`,
                  margin: "1.25rem 0",
                }}
              >
                <div style={{ fontWeight: 700, fontSize: "0.92rem", color: diseaseDetails.urgencyColor, marginBottom: "0.25rem" }}>
                  Clinical Decision Support:
                </div>
                <div style={{ fontSize: "0.88rem", color: "var(--text)" }}>
                  {diseaseDetails.recommendedAction}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "0.85rem", flexWrap: "wrap", margin: "1.5rem 0 1rem" }}>
                <button
                  type="button"
                  className="btn"
                  onClick={() => setIsModalOpen(true)}
                >
                  <span>🔍</span> View Detailed Analysis & Grad-CAM →
                </button>

                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDownloadReport}
                >
                  <span>📥</span> Download Report
                </button>
              </div>

              {/* Medical Disclaimer Banner */}
              <div className="banner banner-disclaimer">
                <span>ℹ️</span>
                <div>
                  <strong>Medical Disclaimer:</strong> This is a preliminary AI screening output designed to support clinical evaluation. It is not an autonomous medical diagnosis. Please consult a qualified dermatologist for definitive diagnostic assessment.
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Image uploaded but not yet analyzed */
        <div className="card center" style={{ padding: "3rem 1.5rem" }}>
          {imageUrl && (
            <div style={{ maxWidth: "280px", margin: "0 auto 1.5rem", borderRadius: "14px", overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
              <img src={imageUrl} alt="Uploaded lesion" style={{ width: "100%", height: "200px", objectFit: "cover", display: "block" }} />
            </div>
          )}
          <h2>Image Ready for Analysis</h2>
          <p className="subtitle">Your skin image has been verified and stored. Click below to start deep learning classification.</p>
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

      {/* Grad-CAM & Explainability Modal */}
      <GradCamModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        originalImageUrl={imageUrl}
        heatmapUrl={heatmapUrl}
        prediction={activePrediction}
        imageQuality={qualityStatus}
        analysisId={analysisId}
        analyzedAt={activePrediction?.created_at}
      />
    </div>
  );
}
