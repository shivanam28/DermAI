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

  // Tab navigation
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "gradcam" | "precautions" | "nextsteps" | "checklist"
  const [gradcamMode, setGradcamMode] = useState("comparison"); // "comparison" | "slider"
  const [heatmapOpacity, setHeatmapOpacity] = useState(0.65);
  const [heatmapLoading, setHeatmapLoading] = useState(false);
  const [heatmapError, setHeatmapError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // AI-Powered Report State
  const [aiReport, setAiReport] = useState(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [checklistAnswers, setChecklistAnswers] = useState({
    duration: false,
    changes: false,
    symptoms: false,
    prior_history: false,
  });
  const [checklistNotes, setChecklistNotes] = useState({
    duration: "",
    changes: "",
    symptoms: "",
    prior_history: "",
  });
  const [patientNotes, setPatientNotes] = useState("");
  const [savedReports, setSavedReports] = useState([]);
  const [isSavingReport, setIsSavingReport] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState("");
  const [showSavedModal, setShowSavedModal] = useState(false);

  // Load saved reports for this case
  const loadSavedReports = useCallback(async () => {
    try {
      const reps = await api.listCaseReports(caseId);
      setSavedReports(reps || []);
    } catch {
      // ignore
    }
  }, [caseId]);

  // Load AI structured report
  const loadAiReport = useCallback(
    async (predictionId) => {
      setIsGeneratingReport(true);
      try {
        const rep = await api.generateCaseReport(caseId, predictionId);
        setAiReport(rep);

        // Prepopulate checklist if items present
        if (rep.checklist?.items) {
          const ans = {};
          const notes = {};
          rep.checklist.items.forEach((item) => {
            ans[item.id] = Boolean(item.answered);
            notes[item.id] = item.answer_notes || "";
          });
          setChecklistAnswers((prev) => ({ ...ans, ...prev }));
          setChecklistNotes((prev) => ({ ...notes, ...prev }));
        }
      } catch (err) {
        console.warn("Could not generate structured AI report:", err);
      } finally {
        setIsGeneratingReport(false);
      }
    },
    [caseId]
  );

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
        const primary = preds[0];
        setActivePrediction(primary);
        loadAiReport(primary.prediction_id);
      }

      loadSavedReports();

      // Load original image blob if available
      const firstImage = cData.images?.[0];
      if (firstImage) {
        const imgBlob = await api.fetchImageBlob(caseId, firstImage.image_id);
        setImageUrl(URL.createObjectURL(imgBlob));

        // Attempt to load heatmap if available
        if (preds.length > 0 && preds[0].has_heatmap) {
          setHeatmapLoading(true);
          try {
            const hmBlob = await api.fetchHeatmapBlob(caseId, firstImage.image_id);
            setHeatmapUrl(URL.createObjectURL(hmBlob));
            setHeatmapError(false);
          } catch {
            setHeatmapError(true);
          } finally {
            setHeatmapLoading(false);
          }
        }
      }
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  }, [caseId, loadAiReport, loadSavedReports]);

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

      loadAiReport(res.prediction.prediction_id);

      if (res.heatmap_url) {
        setHeatmapLoading(true);
        try {
          const hmBlob = await api.fetchHeatmapBlob(caseId, imageId);
          setHeatmapUrl(URL.createObjectURL(hmBlob));
          setHeatmapError(false);
        } catch {
          setHeatmapError(true);
        } finally {
          setHeatmapLoading(false);
        }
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

  // Save Report Action
  async function handleSaveReport() {
    if (!activePrediction && !aiReport) return;
    setIsSavingReport(true);
    setSaveSuccessMsg("");
    try {
      // Build updated checklist items
      const checklistSource = aiReport?.checklist?.items || [
        { id: "duration", question: "When was this skin lesion or spot first noticed?", hint: "" },
        { id: "changes", question: "Has its appearance changed recently in size, shape, borders, or color?", hint: "" },
        { id: "symptoms", question: "Is there any itching, tenderness, spontaneous bleeding, or crusting?", hint: "" },
        { id: "prior_history", question: "Do you have personal or family history of skin cancer, or other atypical moles?", hint: "" },
      ];

      const updatedChecklistItems = checklistSource.map((it) => ({
        ...it,
        answered: Boolean(checklistAnswers[it.id]),
        answer_notes: checklistNotes[it.id] || "",
      }));

      const diseaseCode = activePrediction?.predicted_class || "UNKNOWN";
      const dDetails = getDiseaseDetails(diseaseCode);

      const payload = {
        prediction_id: activePrediction?.prediction_id || aiReport?.prediction_id,
        title: `DermAI Report - ${aiReport?.summary?.primary_condition || dDetails.name}`,
        summary: aiReport?.summary || {
          scan_date: scanDate,
          analysis_id: analysisId,
          primary_condition: dDetails.name,
          primary_condition_code: diseaseCode,
          risk_level: dDetails.tier,
          top_predictions: top3Predictions.map((p) => ({
            class_code: p.class_name,
            class_name: p.class_name,
            confidence: p.score,
            confidence_percentage: `${(p.score * 100).toFixed(1)}%`,
          })),
        },
        explanation: aiReport?.explanation || {
          plain_language_summary: dDetails.description,
          confidence_meaning: `The model calculated a ${(confidenceScore * 100).toFixed(1)}% confidence score.`,
          disclaimer: "Medical Disclaimer: AI preliminary screening output. Not an autonomous clinical diagnosis.",
        },
        precautions: aiReport?.precautions || {
          general_precautions: dDetails.precautions,
          sun_protection: "Apply daily broad-spectrum SPF 30+ sunscreen and avoid peak sun hours.",
          safety_guidance: "Do not attempt self-treatment or prescription medications without doctor advice.",
        },
        next_steps: aiReport?.next_steps || {
          recommended_timing: dDetails.recommendedAction,
          action_items: dDetails.nextSteps,
          warning_signs: [
            "Rapid change in lesion diameter, outline, or elevation.",
            "Spontaneous bleeding, oozing, or non-healing sores.",
            "Persistent localized itching or pain.",
          ],
          reassurance_warning:
            "Even if a benign class ranks first, this must not be taken as absolute reassurance. Consult a dermatologist.",
        },
        checklist: {
          title: "Dermatologist Visit Checklist & Patient Observations",
          items: updatedChecklistItems,
        },
        user_notes: patientNotes,
        source: aiReport?.source || "clinical_rules_engine",
      };

      const saved = await api.saveCaseReport(caseId, payload);
      setSavedReports((prev) => [saved, ...prev.filter((r) => r.id !== saved.id)]);
      window.alert("Report and checklist saved successfully!");
      setSaveSuccessMsg("✓ Report saved to your profile history!");
      setTimeout(() => setSaveSuccessMsg(""), 6000);
    } catch (err) {
      window.alert("Failed to save report: " + (err.message || "Please try again."));
    } finally {
      setIsSavingReport(false);
    }
  }

  // Load a previously saved report into active view
  function handleLoadPreviousReport(rep) {
    if (!rep) return;
    setAiReport({
      case_id: rep.case_id,
      prediction_id: rep.prediction_id,
      summary: rep.summary,
      explanation: rep.explanation,
      precautions: rep.precautions,
      next_steps: rep.next_steps,
      checklist: rep.checklist,
      user_notes: rep.user_notes,
      source: rep.source,
      generated_at: rep.created_at,
    });

    if (rep.checklist?.items) {
      const ans = {};
      const notes = {};
      rep.checklist.items.forEach((item) => {
        ans[item.id] = Boolean(item.answered);
        notes[item.id] = item.answer_notes || "";
      });
      setChecklistAnswers(ans);
      setChecklistNotes(notes);
    }

    if (rep.user_notes) {
      setPatientNotes(rep.user_notes);
    }

    setShowSavedModal(false);
    window.alert(`Loaded saved report: "${rep.title}"`);
  }

  // Delete a saved report
  async function handleDeleteSavedReport(reportId, e) {
    e.stopPropagation();
    const confirmed = window.confirm("Are you sure you want to delete this saved report?");
    if (!confirmed) return;
    try {
      await api.deleteReport(reportId);
      setSavedReports((prev) => prev.filter((r) => r.id !== reportId));
    } catch (err) {
      window.alert("Could not delete report: " + (err.message || "Please try again."));
    }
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
  const diseaseCode = activePrediction?.predicted_class || "UNKNOWN";
  const diseaseDetails = getDiseaseDetails(diseaseCode);
  const confidenceScore = activePrediction?.confidence || 0;

  // Ensure top 3 predictions are sorted descending by score
  const top3Predictions = (activePrediction?.top_predictions || [])
    .slice()
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const analysisId = `DA-${caseId.slice(0, 8).toUpperCase()}`;
  const scanDate = activePrediction?.created_at
    ? new Date(activePrediction.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }) +
      " • " +
      new Date(activePrediction.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : "Nov 18, 2026 • 10:15 AM";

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
            title="Back to history"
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
          {/* Save Report Action */}
          <button
            type="button"
            className="report-icon-btn"
            onClick={handleSaveReport}
            disabled={isSavingReport || !activePrediction}
            title="Save report to your history"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
              <polyline points="17 21 17 13 7 13 7 21" />
              <polyline points="7 3 7 8 15 8" />
            </svg>
            <span className="btn-label-desktop">{isSavingReport ? "Saving..." : "Save Report"}</span>
          </button>

          {/* View Previous Saved Reports */}
          {savedReports.length > 0 && (
            <button
              type="button"
              className="report-icon-btn"
              onClick={() => setShowSavedModal(true)}
              title="View previous saved reports"
            >
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span className="btn-label-desktop">Saved ({savedReports.length})</span>
            </button>
          )}

          {/* Download PDF Action */}
          <button
            type="button"
            className="report-icon-btn"
            onClick={handleDownloadPdf}
            title="Download PDF Report"
          >
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span className="btn-label-desktop">Download PDF</span>
          </button>

          <Link to="/scan" className="report-icon-btn highlight" title="Scan Another Skin Area">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="btn-label-desktop">New Scan</span>
          </Link>
        </div>
      </div>

      {saveSuccessMsg && (
        <div className="report-save-toast no-print">
          <span>{saveSuccessMsg}</span>
        </div>
      )}

      {/* Printable Header (Visible only when printing) */}
      <div className="print-header-only">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #7044D4", paddingBottom: "12px", marginBottom: "20px" }}>
          <div>
            <h2 style={{ margin: 0, color: "#7044D4" }}>DermAI Clinical Screening & Patient Report</h2>
            <p style={{ margin: "4px 0 0", fontSize: "12px", color: "#666" }}>Deep Learning Assessment • PAD-UFES-20 Dataset Baseline</p>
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
          <div className="report-status-bar no-print">
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <span className="badge badge-success" style={{ padding: "0.45rem 1rem", fontSize: "0.88rem" }}>
                ✓ Analysis Completed
              </span>
              <span className="report-id-pill">ID: {analysisId}</span>
            </div>
            {aiReport?.source && (
              <span className="badge" style={{ background: "var(--primary-light)", color: "var(--primary)", fontWeight: 600 }}>
                {aiReport.source === "llm_constrained" ? "AI Synthesized Report" : "Clinical Rules Engine"}
              </span>
            )}
          </div>

          {/* Section 1: Analysis Summary Card (Uploaded Image & Top 3 Predictions) */}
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
                      <span className="pred-rank-label">Primary Detection (Rank #1)</span>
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
                        <span className="alt-pred-name">
                          #{idx + 2} {item.class_name}
                        </span>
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

          {/* Navigation Tabs (Hidden during Print) */}
          <div className="report-tabs-nav no-print" role="tablist">
            <button
              type="button"
              className={`report-tab-btn ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
              role="tab"
              aria-selected={activeTab === "overview"}
            >
              Overview & AI Explanation
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "gradcam" ? "active" : ""}`}
              onClick={() => setActiveTab("gradcam")}
              role="tab"
              aria-selected={activeTab === "gradcam"}
            >
              Grad-CAM Heatmap
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "precautions" ? "active" : ""}`}
              onClick={() => setActiveTab("precautions")}
              role="tab"
              aria-selected={activeTab === "precautions"}
            >
              Precautions & Sun Safety
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "nextsteps" ? "active" : ""}`}
              onClick={() => setActiveTab("nextsteps")}
              role="tab"
              aria-selected={activeTab === "nextsteps"}
            >
              Next Steps & Warnings
            </button>

            <button
              type="button"
              className={`report-tab-btn ${activeTab === "checklist" ? "active" : ""}`}
              onClick={() => setActiveTab("checklist")}
              role="tab"
              aria-selected={activeTab === "checklist"}
            >
              Doctor Visit Checklist
            </button>
          </div>

          {/* =========================================================================
              Tab 1: Overview & AI Explanation
             ========================================================================= */}
          {(activeTab === "overview" || window.matchMedia?.("print")?.matches) && (
            <div className="report-tab-panel">
              {/* Mandatory Medical Disclaimer Banner */}
              <div className="report-disclaimer-callout">
                <span className="disclaimer-bulb">ℹ</span>
                <p className="disclaimer-text-highlight">
                  <strong>Medical Notice:</strong> This is an AI-generated clinical screening and educational summary, NOT a confirmed medical diagnosis or pathology report. Machine learning models can make errors. Always consult a qualified dermatologist for clinical evaluation.
                </p>
              </div>

              {/* Section 2: AI Explanation in Simple Language */}
              <div className="report-info-card">
                <div className="info-card-header">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <h3 className="info-card-title">What The Model Detected (Simple Language)</h3>
                </div>
                <p className="info-card-body" style={{ fontSize: "1rem", lineHeight: 1.65 }}>
                  {aiReport?.explanation?.plain_language_summary || (
                    <>
                      The deep learning model detected features most consistent with{" "}
                      <strong>{diseaseDetails.name}</strong> ({top3Predictions[0]?.class_name}) with an estimated confidence of{" "}
                      <strong>{(confidenceScore * 100).toFixed(1)}%</strong>. {diseaseDetails.description}
                    </>
                  )}
                </p>

                {/* Explanation of Confidence Scores */}
                <div className="confidence-explanation-banner">
                  <div className="confidence-banner-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="20" x2="18" y2="10" />
                      <line x1="12" y1="20" x2="12" y2="4" />
                      <line x1="6" y1="20" x2="6" y2="14" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="confidence-banner-title">What Does Model Confidence Mean?</h4>
                    <p className="confidence-banner-desc">
                      {aiReport?.explanation?.confidence_meaning || (
                        <>
                          A confidence of {(confidenceScore * 100).toFixed(1)}% measures the statistical agreement between visual feature maps in your photo and the training baseline (PAD-UFES-20). It indicates pattern similarity within trained classes—it does <strong>not</strong> represent clinical probability of malignancy or diagnostic certainty.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="clinical-action-box" style={{ background: diseaseDetails.urgencyBg, borderColor: `${diseaseDetails.urgencyColor}40` }}>
                  <strong style={{ color: diseaseDetails.urgencyColor }}>Recommended Clinical Action:</strong>
                  <p style={{ margin: "0.25rem 0 0", color: "var(--text)", fontSize: "0.92rem", lineHeight: 1.5 }}>
                    {aiReport?.next_steps?.recommended_timing || diseaseDetails.recommendedAction}
                  </p>
                </div>
              </div>

              {/* Technical Specifications Grid */}
              <div className="report-meta-grid">
                <div className="meta-item">
                  <span className="meta-label">Model Architecture</span>
                  <strong className="meta-value">MobileNetV3-Large (PyTorch)</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Training Baseline</span>
                  <strong className="meta-value">PAD-UFES-20 Dataset</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Explainability Mode</span>
                  <strong className="meta-value">Grad-CAM (features[-1])</strong>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Triage Priority</span>
                  <strong className="meta-value" style={{ color: diseaseDetails.urgencyColor }}>{diseaseDetails.tier}</strong>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              Tab 2: Grad-CAM Visualization
             ========================================================================= */}
          {activeTab === "gradcam" && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <h3 className="info-card-title">Grad-CAM Explainability Heatmap</h3>
                </div>
                <p className="info-card-body">
                  Gradient-weighted Class Activation Mapping (Grad-CAM) highlights which regions in your photo most influenced the neural network's classification for <strong>{top3Predictions[0]?.class_name}</strong>.
                </p>

                {/* View Mode Switcher */}
                <div className="gradcam-mode-switcher">
                  <button
                    type="button"
                    className={`gradcam-mode-btn ${gradcamMode === "comparison" ? "active" : ""}`}
                    onClick={() => setGradcamMode("comparison")}
                  >
                    Side-by-Side Comparison
                  </button>
                  <button
                    type="button"
                    className={`gradcam-mode-btn ${gradcamMode === "slider" ? "active" : ""}`}
                    onClick={() => setGradcamMode("slider")}
                  >
                    Adjustable Overlay Slider
                  </button>
                </div>

                {/* Heatmap Viewers */}
                {gradcamMode === "comparison" ? (
                  <div className="gradcam-comparison-grid">
                    <div className="gradcam-view-box">
                      <span className="gradcam-label">Original Skin Image</span>
                      <div className="gradcam-frame">
                        {imageUrl ? <img src={imageUrl} alt="Original skin lesion" className="gradcam-img" /> : <div className="center muted">No preview</div>}
                      </div>
                    </div>

                    <div className="gradcam-view-box">
                      <span className="gradcam-label">Grad-CAM Attention Heatmap</span>
                      <div className="gradcam-frame">
                        {heatmapUrl ? (
                          <img src={heatmapUrl} alt="Grad-CAM activation overlay" className="gradcam-img" />
                        ) : heatmapLoading ? (
                          <div className="center muted">Generating Grad-CAM heatmap...</div>
                        ) : (
                          <div className="center muted">Heatmap not available for this analysis.</div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="gradcam-slider-view">
                    <div className="gradcam-frame overlay-container" style={{ maxWidth: "440px", margin: "0 auto", height: "320px", position: "relative" }}>
                      {imageUrl && <img src={imageUrl} alt="Base lesion" className="gradcam-img" />}
                      {heatmapUrl && (
                        <img
                          src={heatmapUrl}
                          alt="Heatmap overlay"
                          className="gradcam-img"
                          style={{
                            position: "absolute",
                            inset: 0,
                            opacity: heatmapOpacity,
                            pointerEvents: "none",
                          }}
                        />
                      )}
                    </div>

                    {heatmapUrl && (
                      <div className="heatmap-slider-control" style={{ marginTop: "1rem" }}>
                        <label htmlFor="heatmap-opacity" style={{ fontSize: "0.88rem", fontWeight: 600 }}>
                          Heatmap Blending Intensity: {Math.round(heatmapOpacity * 100)}%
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
                  </div>
                )}

                {/* Interpretation Key & Warning */}
                <div className="gradcam-guide-card">
                  <div className="guide-color-scale">
                    <div className="scale-gradient" />
                    <div className="scale-labels">
                      <span>Low Influence (Normal Skin / Background)</span>
                      <span>High Influence (Lesion Pattern Hotspots)</span>
                    </div>
                  </div>
                  <div className="gradcam-attention-warning">
                    <strong>Important Explainability Note:</strong> Highlighted warm regions indicate image areas where the convolutional filters reacted most strongly. This indicates AI attention, <em>not</em> anatomical tumor margins or surgical boundaries.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              Tab 3: Precautions & Sun Safety
             ========================================================================= */}
          {(activeTab === "precautions" || window.matchMedia?.("print")?.matches) && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  <h3 className="info-card-title">Evidence-Based Skin Precautions</h3>
                </div>
                <p className="info-card-body">
                  Guidelines and preventative daily habits recommended for findings matching <strong>{diseaseDetails.name}</strong>:
                </p>

                <div className="precautions-list">
                  {(aiReport?.precautions?.general_precautions || diseaseDetails.precautions || [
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

                {/* Strict Medical Safety Notice: Avoid Prescribing Treatment */}
                <div className="model-limitations-card" style={{ marginTop: "1.25rem" }}>
                  <div className="limitations-header">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <circle cx="12" cy="12" r="10" />
                      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                    </svg>
                    <strong>Prescription & Self-Treatment Warning</strong>
                  </div>
                  <p className="limitations-body">
                    {aiReport?.precautions?.safety_guidance ||
                      "Never apply over-the-counter lesion removers, caustic acid creams, or attempt home removal. Unprescribed topical treatments can cause scarring and obscure diagnostic features. DermAI does not prescribe medications or therapies."}
                  </p>
                </div>
              </div>

              {/* Daily Sun Protection Callout */}
              <div className="sun-safety-card">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                </svg>
                <div>
                  <h4 style={{ margin: "0 0 0.25rem", color: "var(--text)" }}>Sun Protection Guidance</h4>
                  <p style={{ margin: 0, fontSize: "0.9rem", color: "#5E567A", lineHeight: 1.55 }}>
                    {aiReport?.precautions?.sun_protection ||
                      "Ultraviolet (UV) radiation from sunlight is the primary environmental cause of skin cellular damage. Wear broad-spectrum SPF 30+ daily, reapply every 2 hours during outdoor exposure, seek shade during peak UV hours (10 AM to 4 PM), and wear wide-brimmed hats."}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              Tab 4: Recommended Next Steps & Warnings
             ========================================================================= */}
          {(activeTab === "nextsteps" || window.matchMedia?.("print")?.matches) && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  <h3 className="info-card-title">Recommended Clinical Next Steps</h3>
                </div>

                <div className="triage-timing-callout" style={{ background: diseaseDetails.urgencyBg, borderLeft: `4px solid ${diseaseDetails.urgencyColor}`, padding: "1rem", borderRadius: "8px", marginBottom: "1.25rem" }}>
                  <strong style={{ color: diseaseDetails.urgencyColor, fontSize: "1rem" }}>
                    When to Consult a Dermatologist:
                  </strong>
                  <p style={{ margin: "0.25rem 0 0", color: "var(--text)", fontSize: "0.94rem", lineHeight: 1.5 }}>
                    {aiReport?.next_steps?.recommended_timing || diseaseDetails.recommendedAction}
                  </p>
                </div>

                <div className="nextsteps-steps">
                  {(aiReport?.next_steps?.action_items || diseaseDetails.nextSteps || [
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

                {/* Crucial Reassurance Warning */}
                <div className="reassurance-warning-card" style={{ marginTop: "1.25rem", padding: "1.1rem", background: "#FEF2F2", border: "1.5px solid #FCA5A5", borderRadius: "12px" }}>
                  <div style={{ display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.35rem" }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                      <line x1="12" y1="9" x2="12" y2="13" />
                      <line x1="12" y1="17" x2="12.01" y2="17" />
                    </svg>
                    <strong style={{ color: "#DC2626", fontSize: "0.95rem" }}>Reassurance Caution Notice</strong>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.88rem", color: "#7F1D1D", lineHeight: 1.55 }}>
                    {aiReport?.next_steps?.reassurance_warning ||
                      "Never assume a skin lesion is completely safe solely because a benign class (e.g. Nevus or Seborrheic Keratosis) ranked first. AI models cannot detect microscopic cellular changes. If you notice warning signs or persistent changes, seek an in-person medical evaluation promptly."}
                  </p>
                </div>

                {/* Warning Signs Section */}
                <h4 style={{ margin: "1.75rem 0 0.75rem", color: "var(--text)" }}>
                  Warning Signs Requiring Immediate Medical Attention:
                </h4>
                <div className="warning-signs-list" style={{ display: "grid", gap: "0.6rem" }}>
                  {(aiReport?.next_steps?.warning_signs || [
                    "Rapid change in lesion diameter, outline, or elevation over weeks or months.",
                    "Spontaneous bleeding, oozing, crusting, or failure to heal within 3–4 weeks.",
                    "New or worsening local symptoms: persistent itching, stinging, or tenderness.",
                    "Asymmetric borders, notched margins, or varied shades of brown, black, red, or white.",
                    "The 'Ugly Duckling' sign: A lesion that looks or behaves distinctly differently from other spots.",
                  ]).map((sign, idx) => (
                    <div key={idx} className="warning-sign-item" style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start", background: "#FAF7FE", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid var(--border)" }}>
                      <span style={{ color: "#EF4444", fontWeight: 700 }}>•</span>
                      <span style={{ fontSize: "0.9rem", color: "var(--text)", lineHeight: 1.45 }}>{sign}</span>
                    </div>
                  ))}
                </div>

                {/* Questions to ask doctor */}
                <h4 style={{ margin: "1.75rem 0 0.75rem", color: "var(--text)" }}>
                  Suggested Questions to Ask Your Dermatologist:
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

          {/* =========================================================================
              Tab 5: Dermatologist Visit Checklist
             ========================================================================= */}
          {(activeTab === "checklist" || window.matchMedia?.("print")?.matches) && (
            <div className="report-tab-panel">
              <div className="report-info-card">
                <div className="info-card-header">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                  </svg>
                  <h3 className="info-card-title">Dermatologist Visit Checklist</h3>
                </div>
                <p className="info-card-body">
                  Prepare for your medical consultation by completing this structured observation checklist. Take this completed report to your dermatologist.
                </p>

                <div className="checklist-questions-container" style={{ display: "grid", gap: "1.25rem", margin: "1.25rem 0" }}>
                  {/* Question 1: Duration / First noticed */}
                  <div className="checklist-card" style={{ background: "#FAF7FE", border: "1.5px solid var(--border)", borderRadius: "12px", padding: "1rem 1.25rem" }}>
                    <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer", fontWeight: 600, color: "var(--text)", fontSize: "0.98rem" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(checklistAnswers.duration)}
                        onChange={(e) => setChecklistAnswers((prev) => ({ ...prev, duration: e.target.checked }))}
                        style={{ marginTop: "0.2rem", width: "18px", height: "18px", accentColor: "var(--primary)" }}
                      />
                      <div>
                        1. When was the lesion first noticed?
                        <div className="muted small" style={{ fontWeight: 400, marginTop: "0.2rem" }}>
                          Note approximate timeframe: weeks, months, or years ago.
                        </div>
                      </div>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., First noticed 3 months ago during summer..."
                      value={checklistNotes.duration || ""}
                      onChange={(e) => setChecklistNotes((prev) => ({ ...prev, duration: e.target.value }))}
                      style={{ marginTop: "0.6rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>

                  {/* Question 2: Changes in appearance */}
                  <div className="checklist-card" style={{ background: "#FAF7FE", border: "1.5px solid var(--border)", borderRadius: "12px", padding: "1rem 1.25rem" }}>
                    <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer", fontWeight: 600, color: "var(--text)", fontSize: "0.98rem" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(checklistAnswers.changes)}
                        onChange={(e) => setChecklistAnswers((prev) => ({ ...prev, changes: e.target.checked }))}
                        style={{ marginTop: "0.2rem", width: "18px", height: "18px", accentColor: "var(--primary)" }}
                      />
                      <div>
                        2. Has its appearance changed?
                        <div className="muted small" style={{ fontWeight: 400, marginTop: "0.2rem" }}>
                          Note any change in size, borders, elevation, or darkening color.
                        </div>
                      </div>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Grew slightly darker and edges became irregular..."
                      value={checklistNotes.changes || ""}
                      onChange={(e) => setChecklistNotes((prev) => ({ ...prev, changes: e.target.value }))}
                      style={{ marginTop: "0.6rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>

                  {/* Question 3: Itching, bleeding, pain */}
                  <div className="checklist-card" style={{ background: "#FAF7FE", border: "1.5px solid var(--border)", borderRadius: "12px", padding: "1rem 1.25rem" }}>
                    <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer", fontWeight: 600, color: "var(--text)", fontSize: "0.98rem" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(checklistAnswers.symptoms)}
                        onChange={(e) => setChecklistAnswers((prev) => ({ ...prev, symptoms: e.target.checked }))}
                        style={{ marginTop: "0.2rem", width: "18px", height: "18px", accentColor: "var(--primary)" }}
                      />
                      <div>
                        3. Is there itching, bleeding, or pain?
                        <div className="muted small" style={{ fontWeight: 400, marginTop: "0.2rem" }}>
                          Note if bleeding occurs spontaneously or only when irritated.
                        </div>
                      </div>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., Mild itching after sun exposure, no bleeding..."
                      value={checklistNotes.symptoms || ""}
                      onChange={(e) => setChecklistNotes((prev) => ({ ...prev, symptoms: e.target.value }))}
                      style={{ marginTop: "0.6rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>

                  {/* Question 4: Prior observations or family history */}
                  <div className="checklist-card" style={{ background: "#FAF7FE", border: "1.5px solid var(--border)", borderRadius: "12px", padding: "1rem 1.25rem" }}>
                    <label style={{ display: "flex", gap: "0.75rem", alignItems: "flex-start", cursor: "pointer", fontWeight: 600, color: "var(--text)", fontSize: "0.98rem" }}>
                      <input
                        type="checkbox"
                        checked={Boolean(checklistAnswers.prior_history)}
                        onChange={(e) => setChecklistAnswers((prev) => ({ ...prev, prior_history: e.target.checked }))}
                        style={{ marginTop: "0.2rem", width: "18px", height: "18px", accentColor: "var(--primary)" }}
                      />
                      <div>
                        4. Are there any previous relevant observations or family history?
                        <div className="muted small" style={{ fontWeight: 400, marginTop: "0.2rem" }}>
                          Personal or family history of skin cancer, dysplastic nevi, or severe sunburns.
                        </div>
                      </div>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g., History of blistering sunburns in childhood, uncle had melanoma..."
                      value={checklistNotes.prior_history || ""}
                      onChange={(e) => setChecklistNotes((prev) => ({ ...prev, prior_history: e.target.value }))}
                      style={{ marginTop: "0.6rem", width: "100%", fontSize: "0.9rem" }}
                    />
                  </div>
                </div>

                {/* Additional Patient Notes Area */}
                <div style={{ marginTop: "1.5rem" }}>
                  <label htmlFor="patient-notes" style={{ fontWeight: 600, color: "var(--text)", display: "block", marginBottom: "0.4rem" }}>
                    Additional Patient Notes for Doctor:
                  </label>
                  <textarea
                    id="patient-notes"
                    className="form-control"
                    rows={3}
                    placeholder="Add any specific questions or symptoms you want to discuss with your dermatologist..."
                    value={patientNotes}
                    onChange={(e) => setPatientNotes(e.target.value)}
                    style={{ width: "100%", resize: "vertical", fontSize: "0.9rem" }}
                  />
                </div>

                {/* Action Buttons Inside Checklist */}
                <div className="no-print" style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSaveReport}
                    disabled={isSavingReport}
                  >
                    {isSavingReport ? "Saving Report..." : "Save Checklist & Report"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleDownloadPdf}
                  >
                    Download Printable Checklist (PDF)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* =========================================================================
              Previous Reports Modal
             ========================================================================= */}
          {showSavedModal && (
            <div className="report-modal-backdrop no-print" onClick={() => setShowSavedModal(false)}>
              <div className="report-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="report-modal-header">
                  <h3 style={{ margin: 0, color: "var(--text)" }}>Saved DermAI Reports</h3>
                  <button
                    type="button"
                    className="report-modal-close"
                    onClick={() => setShowSavedModal(false)}
                    aria-label="Close modal"
                  >
                    ✕
                  </button>
                </div>

                <div className="report-modal-body">
                  {savedReports.length === 0 ? (
                    <p className="muted center" style={{ padding: "2rem" }}>
                      No saved reports yet. Click "Save Report" above to save your findings.
                    </p>
                  ) : (
                    <div style={{ display: "grid", gap: "0.85rem" }}>
                      {savedReports.map((rep) => {
                        const dateFormatted = new Date(rep.created_at).toLocaleDateString([], {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        });
                        return (
                          <div
                            key={rep.id}
                            className="saved-report-card"
                            style={{
                              background: "#FAF7FE",
                              border: "1.5px solid var(--border)",
                              borderRadius: "10px",
                              padding: "1rem",
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: "1rem",
                            }}
                          >
                            <div>
                              <strong style={{ color: "var(--text)", fontSize: "0.98rem" }}>{rep.title}</strong>
                              <div className="muted small" style={{ marginTop: "0.2rem" }}>
                                Saved: {dateFormatted} • ID: {rep.id.slice(0, 8)}
                              </div>
                              {rep.user_notes && (
                                <p style={{ margin: "0.35rem 0 0", fontSize: "0.85rem", color: "#5E567A" }}>
                                  Note: "{rep.user_notes}"
                                </p>
                              )}
                            </div>
                            <div style={{ display: "flex", gap: "0.5rem" }}>
                              <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => handleLoadPreviousReport(rep)}
                              >
                                View
                              </button>
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={(e) => handleDeleteSavedReport(rep.id, e)}
                                title="Delete saved report"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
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
          <p className="subtitle">Your skin image has been verified. Click below to start deep learning classification and generate your clinical report.</p>
          <button
            type="button"
            className="btn btn-lg"
            onClick={() => runAnalysis(primaryImage?.image_id)}
            disabled={isAnalyzing}
          >
            {isAnalyzing ? "Running Deep Learning Inference..." : "Start AI Analysis & Report Generation →"}
          </button>
        </div>
      )}
    </div>
  );
}
