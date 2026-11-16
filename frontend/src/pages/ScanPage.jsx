import { useState, useRef, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as api from "../api/client.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function ScanPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  // Steps: 1 = Capture, 2 = Quality Check, 3 = Analyze
  const [currentStep, setCurrentStep] = useState(1);
  const [captureMode, setCaptureMode] = useState("gallery"); // "camera" | "gallery"
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [cameraLoading, setCameraLoading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  // Step 2: Quality Check states
  const [isCheckingQuality, setIsCheckingQuality] = useState(false);
  const [qualityResult, setQualityResult] = useState(null);
  const [qualityError, setQualityError] = useState("");

  // Step 3: Analysis states
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatusText, setAnalysisStatusText] = useState("");
  const [analysisError, setAnalysisError] = useState(null);

  // Clean up camera stream on unmount or step change
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  // Connect video element to stream whenever camera becomes active or video node mounts
  const setVideoRef = useCallback((node) => {
    videoRef.current = node;
    if (node && streamRef.current) {
      node.srcObject = streamRef.current;
      node.play().catch((err) => console.warn("Camera video play error:", err));
    }
  }, []);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch((err) => console.warn("Camera video play error:", err));
    }
  }, [cameraActive]);

  function stopCameraStream() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setCameraLoading(false);
  }

  // --- Real Camera Access ---
  async function startCamera() {
    setCameraError("");
    setCameraLoading(true);
    setCaptureMode("camera");

    if (!navigator?.mediaDevices?.getUserMedia) {
      setCameraError(
        "Camera access is not supported by your browser or requires a secure connection (HTTPS / localhost). Please choose 'Upload from Gallery'."
      );
      setCameraLoading(false);
      return;
    }

    try {
      let stream;
      try {
        // Try environment camera with ideal dimensions
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });
      } catch {
        // Fallback to default webcam/front camera (desktop laptops)
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
        });
      }

      streamRef.current = stream;
      setCameraActive(true);
      setCameraLoading(false);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch((err) => console.warn("Video play error:", err));
      }
    } catch (err) {
      console.warn("Camera access failed:", err);
      let msg = "Could not access camera. Please allow camera permissions or upload from gallery.";
      if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
        msg = "Camera permission was denied. Please allow camera access in your browser's site settings or choose 'Upload from Gallery'.";
      } else if (err.name === "NotFoundError" || err.name === "DevicesNotFoundError") {
        msg = "No camera found on this device. Please upload an image from your gallery.";
      } else if (err.name === "NotReadableError" || err.name === "TrackStartError") {
        msg = "Camera is already in use by another app or browser tab. Please close other camera apps and try again.";
      }
      setCameraError(msg);
      setCameraActive(false);
      setCameraLoading(false);
    }
  }

  function handleSnapPhoto() {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setCameraError("Failed to capture photo frame. Please try again or upload from gallery.");
          return;
        }
        const file = new File([blob], `skin_scan_${Date.now()}.jpg`, { type: "image/jpeg" });
        stopCameraStream();
        proceedWithFile(file);
      },
      "image/jpeg",
      0.95
    );
  }

  // --- File Upload / Gallery ---
  function handleGallerySelect(event) {
    const file = event.target.files?.[0];
    if (file) {
      stopCameraStream();
      proceedWithFile(file);
    }
  }

  function proceedWithFile(file) {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setCurrentStep(2);
    runQualityCheck(file);
  }

  // --- Step 2: Quality Check API ---
  async function runQualityCheck(file) {
    setIsCheckingQuality(true);
    setQualityError("");
    setQualityResult(null);

    try {
      const res = await api.checkImageQuality(file);
      setQualityResult(res);
    } catch (err) {
      console.warn("Quality check warning:", err);
      setQualityError(err.message || "Quality assessment could not be completed, but you may still proceed.");
    } finally {
      setIsCheckingQuality(false);
    }
  }

  function handleRetake() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setQualityResult(null);
    setQualityError("");
    setAnalysisError(null);
    setCurrentStep(1);
    stopCameraStream();
  }

  // --- Step 3: Analyze API ---
  async function handleContinueToAnalyze() {
    if (!selectedFile || isAnalyzing) return;
    setCurrentStep(3);
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      // Step A: Create Case
      setAnalysisStatusText("Creating clinical case record...");
      const caseRes = await api.createCase();
      const caseId = caseRes.case_id;

      // Step B: Upload Image
      setAnalysisStatusText("Uploading high-resolution image to DermAI server...");
      const upRes = await api.uploadImage(caseId, selectedFile);
      const imageId = upRes.image?.image_id;

      // Step C: Run Inference & Grad-CAM
      setAnalysisStatusText("Running MobileNetV3 deep learning inference & generating Grad-CAM explainability...");
      await api.analyzeImage(caseId, imageId, 3);

      // Navigate to detailed report
      setAnalysisStatusText("Analysis complete! Loading diagnostic report...");
      setTimeout(() => {
        navigate(`/cases/${caseId}`);
      }, 400);
    } catch (err) {
      console.error("Analysis pipeline error:", err);
      setAnalysisError(err);
      setIsAnalyzing(false);
    }
  }

  return (
    <div className="scan-page-container">
      {/* Top Bar with Back, Title & Home */}
      <div className="scan-topbar">
        <button
          type="button"
          className="scan-nav-btn"
          onClick={() => (currentStep > 1 && !isAnalyzing ? handleRetake() : navigate("/"))}
          aria-label="Go back"
          title="Back"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
        </button>

        <h1 className="scan-main-title">Scan Your Skin</h1>

        <Link to="/" className="scan-nav-btn" aria-label="Go to home" title="Home">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        </Link>
      </div>

      {/* 3-Step Progress Indicator */}
      <div className="scan-progress-bar" role="progressbar" aria-valuenow={currentStep} aria-valuemin="1" aria-valuemax="3">
        {/* Step 1 */}
        <div className={`scan-step-node ${currentStep >= 1 ? "active" : ""} ${currentStep > 1 ? "completed" : ""}`}>
          <div className="step-circle">{currentStep > 1 ? "✓" : "1"}</div>
          <span className="step-label">Capture</span>
        </div>

        <div className={`scan-step-line ${currentStep > 1 ? "filled" : ""}`} />

        {/* Step 2 */}
        <div className={`scan-step-node ${currentStep >= 2 ? "active" : ""} ${currentStep > 2 ? "completed" : ""}`}>
          <div className="step-circle">{currentStep > 2 ? "✓" : "2"}</div>
          <span className="step-label">Quality Check</span>
        </div>

        <div className={`scan-step-line ${currentStep > 2 ? "filled" : ""}`} />

        {/* Step 3 */}
        <div className={`scan-step-node ${currentStep >= 3 ? "active" : ""}`}>
          <div className="step-circle">3</div>
          <span className="step-label">Analyze</span>
        </div>
      </div>

      {/* Main Card Viewport */}
      <div className="scan-card">
        {/* Step 1: Capture Phase */}
        {currentStep === 1 && (
          <div className="scan-step-content">
            {/* Mode Switcher: Open Camera vs Upload from Gallery */}
            <div className="scan-mode-tabs">
              <button
                type="button"
                className={`scan-mode-tab ${captureMode === "gallery" && !cameraActive ? "active" : ""}`}
                onClick={() => {
                  stopCameraStream();
                  setCaptureMode("gallery");
                }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                Upload from Gallery
              </button>

              <button
                type="button"
                className={`scan-mode-tab ${cameraActive ? "active" : ""}`}
                onClick={startCamera}
                disabled={cameraLoading}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                {cameraLoading ? "Opening Camera..." : "Open Camera"}
              </button>
            </div>

            {cameraError && (
              <div className="banner banner-error" style={{ marginBottom: "1rem" }}>
                <span>⚠️</span> {cameraError}
              </div>
            )}

            {/* Viewfinder Window with Scanning Brackets */}
            <div className={`scan-viewfinder-box ${cameraActive ? "live-camera" : ""}`}>
              {/* Corner Brackets */}
              <div className="viewfinder-corner tl" />
              <div className="viewfinder-corner tr" />
              <div className="viewfinder-corner bl" />
              <div className="viewfinder-corner br" />

              {cameraActive ? (
                /* Live Camera Feed */
                <div className="viewfinder-live-wrap">
                  <video
                    ref={setVideoRef}
                    autoPlay
                    playsInline
                    muted
                    className="viewfinder-video"
                  />
                  <div className="viewfinder-scan-reticle" />
                  <div className="viewfinder-live-beam" />
                </div>
              ) : (
                /* Gallery / Dropzone placeholder */
                <div
                  className="viewfinder-placeholder"
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                >
                  <div className="viewfinder-sample-lesion">
                    <div className="sample-mole-dot" />
                  </div>

                  <div className="viewfinder-center-action">
                    <div className="viewfinder-cam-icon">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                      </svg>
                    </div>
                    <h3 className="viewfinder-prompt-title">Tap to take a photo</h3>
                    <p className="viewfinder-prompt-sub">or upload from device gallery</p>
                  </div>
                </div>
              )}
            </div>

            {/* Hidden native file input for gallery */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              style={{ display: "none" }}
              onChange={handleGallerySelect}
            />

            {/* Camera Capture Controls when Camera is Active */}
            {cameraActive ? (
              <div className="scan-camera-controls">
                <button type="button" className="btn btn-secondary" onClick={stopCameraStream}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="scan-shutter-btn"
                  onClick={handleSnapPhoto}
                  title="Capture Photo"
                >
                  <div className="scan-shutter-inner" />
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Gallery
                </button>
              </div>
            ) : (
              <div className="scan-gallery-actions">
                <button
                  type="button"
                  className="btn btn-lg"
                  onClick={() => fileInputRef.current?.click()}
                  style={{ minWidth: "200px" }}
                >
                  Choose from Gallery
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Quality Check Phase */}
        {currentStep === 2 && (
          <div className="scan-step-content">
            <div className="scan-viewfinder-box preview-active">
              {/* Corner Brackets */}
              <div className="viewfinder-corner tl" />
              <div className="viewfinder-corner tr" />
              <div className="viewfinder-corner bl" />
              <div className="viewfinder-corner br" />

              <img src={previewUrl} alt="Captured skin lesion" className="viewfinder-preview-img" />

              {/* Quality overlay tag */}
              <div className="viewfinder-quality-overlay">
                {isCheckingQuality ? (
                  <span className="badge badge-warning">
                    <span className="spinner-dot" /> Checking Quality...
                  </span>
                ) : qualityResult?.status === "good_quality" ? (
                  <span className="badge badge-success">✓ Good Quality & Lighting</span>
                ) : (
                  <span className="badge badge-warning">
                    ⚠️ {qualityResult?.status ? qualityResult.status.replace("_", " ") : "Quality Checked"}
                  </span>
                )}
              </div>
            </div>

            {/* Quality Feedback Message */}
            <div className="quality-feedback-banner">
              {isCheckingQuality ? (
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: "#6A5E8E" }}>
                  <span className="spinner-inline" />
                  <span>Evaluating image sharpness, contrast, and resolution...</span>
                </div>
              ) : qualityResult?.status === "good_quality" ? (
                <div className="quality-success-msg">
                  <span className="quality-check-circle">✓</span>
                  <div>
                    <strong>Optimal Capture Detected:</strong> Lesion is sharp and well-lit for PAD-UFES-20 model inference.
                  </div>
                </div>
              ) : (
                <div className="quality-warning-msg">
                  <span className="quality-warn-circle">!</span>
                  <div>
                    <strong>Image Clarity Notice:</strong> Image may have subtle blur or glare. You can still continue, or retake for highest accuracy.
                  </div>
                </div>
              )}
            </div>

            {qualityError && (
              <div className="banner banner-warning" style={{ margin: "0.75rem 0" }}>
                <span>ℹ</span> {qualityError}
              </div>
            )}

            {/* Action Buttons: Retake vs Continue */}
            <div className="scan-action-buttons">
              <button type="button" className="btn btn-secondary" onClick={handleRetake}>
                Retake Photo
              </button>

              <button
                type="button"
                className="btn btn-lg"
                onClick={handleContinueToAnalyze}
                disabled={isCheckingQuality}
              >
                Continue to Analyze →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Analyze Phase (Deep Learning Inference) */}
        {currentStep === 3 && (
          <div className="scan-step-content analysis-mode">
            <div className="scan-viewfinder-box analyzing-active">
              <div className="viewfinder-corner tl" />
              <div className="viewfinder-corner tr" />
              <div className="viewfinder-corner bl" />
              <div className="viewfinder-corner br" />

              <img src={previewUrl} alt="Analyzing skin lesion" className="viewfinder-preview-img analyzing" />
              <div className="viewfinder-active-scanner-line" />
            </div>

            {/* Loading Animation & Progress */}
            <div className="analysis-loading-box">
              <div className="analysis-spinner-ring" />
              <h3 className="analysis-heading">Analyzing Skin Lesion</h3>
              <p className="analysis-subtext">{analysisStatusText}</p>

              <div className="analysis-steps-list">
                <div className="analysis-step-item done">✓ Image preprocessed & normalized</div>
                <div className="analysis-step-item done">✓ Quality verified</div>
                <div className="analysis-step-item active">
                  <span className="pulse-dot" /> MobileNetV3 convolutional feature extraction
                </div>
                <div className="analysis-step-item">○ Grad-CAM attention heatmap overlay</div>
              </div>
            </div>

            {analysisError && (
              <div style={{ marginTop: "1.5rem", width: "100%", maxWidth: "540px" }}>
                <ErrorBanner error={analysisError} title="Analysis could not be completed." />
                <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "1rem" }}>
                  <button type="button" className="btn" onClick={handleContinueToAnalyze}>
                    Retry Analysis
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleRetake}>
                    Retake Photo
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Helpful Instructions & Tips Card (Matches mockup tile 3) */}
      <div className="scan-tips-card">
        <div className="scan-tips-left">
          <div className="tips-header-row">
            <span className="tips-bulb-icon">💡</span>
            <h4 className="tips-title">Tips for a clear image:</h4>
          </div>
          <ul className="tips-checklist">
            <li>
              <span className="tip-bullet">✓</span> Use natural, even lighting (avoid harsh shadows)
            </li>
            <li>
              <span className="tip-bullet">✓</span> Keep the camera steady and hold 10–15 cm from skin
            </li>
            <li>
              <span className="tip-bullet">✓</span> Avoid blur, motion, or extreme angle tilts
            </li>
          </ul>
        </div>

        {/* Thumbnail reference sample */}
        <div className="scan-tips-sample">
          <div className="sample-thumbnail-box">
            <div className="sample-thumbnail-skin">
              <div className="sample-thumbnail-mole" />
            </div>
            <span className="sample-check-badge">✓</span>
          </div>
          <span className="sample-caption">Good Sample</span>
        </div>
      </div>
    </div>
  );
}
