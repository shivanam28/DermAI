import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { checkImageQuality, createCase, uploadImage } from "../api/client.js";

export default function HomePage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [qualityResult, setQualityResult] = useState(null);
  const [isCheckingQuality, setIsCheckingQuality] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);

  async function handleFileSelect(file) {
    if (!file) return;
    setErrorMsg("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    // Run technical quality pre-check
    setIsCheckingQuality(true);
    try {
      const qRes = await checkImageQuality(file);
      setQualityResult(qRes);
    } catch (err) {
      // Quality check error is non-blocking for preview
      console.warn("Quality check warning:", err);
    } finally {
      setIsCheckingQuality(false);
    }
  }

  function onDrop(e) {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileSelect(file);
  }

  function onDragOver(e) {
    e.preventDefault();
    setIsDragOver(true);
  }

  function onDragLeave() {
    setIsDragOver(false);
  }

  async function handleStartAnalysis() {
    if (!selectedFile) return;
    setIsSubmitting(true);
    setErrorMsg("");

    try {
      // 1. Create a case
      const caseRes = await createCase();
      const newCaseId = caseRes.case_id;

      // 2. Upload the selected image
      const upRes = await uploadImage(newCaseId, selectedFile);
      const uploadedImageId = upRes.image?.image_id;

      // 3. Navigate to analysis screen
      navigate(`/cases/${newCaseId}?autoAnalyze=true&imageId=${uploadedImageId || ""}`);
    } catch (err) {
      setErrorMsg(err.message || "Failed to upload image. Please try again.");
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      {/* Hero Section */}
      <div className="hero-section">
        <div className="hero-text">
          <h1>
            Smart Skin Check,<br />
            <span style={{ color: "var(--primary)" }}>Healthier You</span>
          </h1>
          <p className="subtitle">
            Capture or upload a skin lesion image and receive preliminary AI-assisted classification with Top-3 predictions and Grad-CAM explainability in seconds.
          </p>

          <div className="hero-badges">
            <div className="feature-pill">
              <span>⚡</span> Instant Results
            </div>
            <div className="feature-pill">
              <span>🔍</span> Explainable Insights
            </div>
            <div className="feature-pill">
              <span>🔒</span> Privacy First
            </div>
          </div>
        </div>

        {/* Tips card */}
        <div className="tips-card card-glow">
          <h3 style={{ margin: "0 0 0.5rem" }}>Tips for a Clear Photo</h3>
          <div className="tips-list">
            <div className="tip-item">
              <span className="tip-check">✓</span>
              <span><strong>Good lighting:</strong> Natural daylight is best; avoid harsh flash.</span>
            </div>
            <div className="tip-item">
              <span className="tip-check">✓</span>
              <span><strong>Keep steady:</strong> Hold camera 10–15 cm from skin with sharp focus.</span>
            </div>
            <div className="tip-item">
              <span className="tip-check">✓</span>
              <span><strong>Center lesion:</strong> Ensure lesion is clearly visible and centered.</span>
            </div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="banner banner-error">
          <span>⚠️</span> {errorMsg}
        </div>
      )}

      {/* Main Upload Card */}
      <div className="card" style={{ padding: "2rem" }}>
        <h2 style={{ textAlign: "center", marginBottom: "0.25rem" }}>Upload Your Skin Image</h2>
        <p className="subtitle" style={{ textAlign: "center", marginBottom: "1.75rem" }}>
          Upload a clear photo of the skin area for instant AI assessment
        </p>

        {!previewUrl ? (
          <div
            className={`upload-card ${isDragOver ? "drag-over" : ""}`}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              style={{ display: "none" }}
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />

            <div className="upload-icon">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>

            <div className="upload-instructions">
              <h3>Drag & drop your image here</h3>
              <p>or click to browse from your device</p>
              <button type="button" className="btn btn-secondary">
                Browse Files
              </button>
              <div className="muted small" style={{ marginTop: "1rem" }}>
                Supports JPG, PNG • Max size 10MB
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem" }}>
            <div style={{ position: "relative", maxWidth: "340px", width: "100%", borderRadius: "16px", overflow: "hidden", boxShadow: "var(--shadow-md)" }}>
              <img
                src={previewUrl}
                alt="Selected preview"
                style={{ width: "100%", height: "260px", objectFit: "cover", display: "block" }}
              />

              {qualityResult && (
                <div style={{ position: "absolute", top: "12px", left: "12px" }}>
                  <span className={`badge ${qualityResult.status === "good_quality" ? "badge-success" : "badge-warning"}`}>
                    ✓ Quality: {qualityResult.status.replace("_", " ")}
                  </span>
                </div>
              )}
            </div>

            {isCheckingQuality && (
              <span className="muted small">Checking image sharpness and lighting...</span>
            )}

            <div style={{ display: "flex", gap: "0.85rem", marginTop: "0.5rem" }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl(null);
                  setQualityResult(null);
                }}
                disabled={isSubmitting}
              >
                Change Photo
              </button>

              <button
                type="button"
                className="btn btn-lg"
                onClick={handleStartAnalysis}
                disabled={isSubmitting}
              >
                {isSubmitting ? "Starting Analysis..." : "Analyze Skin Now →"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
