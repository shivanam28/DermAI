import { Link } from "react-router-dom";
import HeroSkinIllustration from "../components/HeroSkinIllustration.jsx";

export default function LandingPage() {
  return (
    <div className="landing-container">
      {/* 1. Public Hero Section */}
      <section className="landing-hero-card">
        <div className="landing-hero-content">
          <div className="landing-badge">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            <span>Clinical-Grade AI Dermatology Screening</span>
          </div>

          <h1 className="landing-heading">
            AI-Powered Skin Image Analysis
            <br />
            <span className="landing-heading-highlight">For Early Lesion Triage</span>
          </h1>

          <p className="landing-lead">
            DermAI is an evidence-based dermatological screening platform powered by a deep learning MobileNetV3 architecture trained on the clinical PAD-UFES-20 dataset. It provides instant preliminary classification, Top-3 alternative conditions, and visual Grad-CAM explainability.
          </p>

          <div className="landing-actions">
            <Link to="/scan" className="btn btn-primary btn-lg landing-cta-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>Start Skin Analysis</span>
            </Link>

            <Link to="/login" className="btn btn-secondary btn-lg">
              <span>Sign In</span>
            </Link>
          </div>

          <div className="landing-trust-bar">
            <div className="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Instant AI Triage</span>
            </div>
            <div className="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Top-3 Structured Predictions</span>
            </div>
            <div className="trust-item">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Visual Grad-CAM Attention</span>
            </div>
          </div>
        </div>

        <div className="landing-hero-visual">
          <HeroSkinIllustration />
        </div>
      </section>

      {/* 2. Supported Clinical Capabilities */}
      <section className="landing-section">
        <div className="landing-section-header">
          <h2 className="landing-section-title">Supported Clinical Classes</h2>
          <p className="landing-section-sub">
            Trained on biopsy-verified dermatological cases from the PAD-UFES-20 clinical dataset
          </p>
        </div>

        <div className="landing-classes-grid">
          <div className="class-card high-risk">
            <div className="class-card-header">
              <span className="class-code-badge">MEL</span>
              <span className="urgency-pill high">High Priority</span>
            </div>
            <h3 className="class-name">Melanoma</h3>
            <p className="class-desc">Malignant melanocytic neoplasm requiring prompt excisional evaluation.</p>
          </div>

          <div className="class-card high-risk">
            <div className="class-card-header">
              <span className="class-code-badge">BCC</span>
              <span className="urgency-pill high">High Priority</span>
            </div>
            <h3 className="class-name">Basal Cell Carcinoma</h3>
            <p className="class-desc">The most common form of non-melanoma skin cancer with localized tissue risk.</p>
          </div>

          <div className="class-card high-risk">
            <div className="class-card-header">
              <span className="class-code-badge">SCC</span>
              <span className="urgency-pill high">High Priority</span>
            </div>
            <h3 className="class-name">Squamous Cell Carcinoma</h3>
            <p className="class-desc">Malignant proliferation of epidermal keratinocytes requiring timely biopsy.</p>
          </div>

          <div className="class-card mod-risk">
            <div className="class-card-header">
              <span className="class-code-badge">ACK</span>
              <span className="urgency-pill moderate">Moderate Priority</span>
            </div>
            <h3 className="class-name">Actinic Keratosis</h3>
            <p className="class-desc">Pre-cancerous sun-induced keratotic lesion suitable for early intervention.</p>
          </div>

          <div className="class-card low-risk">
            <div className="class-card-header">
              <span className="class-code-badge">NEV</span>
              <span className="urgency-pill low">Low Priority</span>
            </div>
            <h3 className="class-name">Melanocytic Nevus</h3>
            <p className="class-desc">Common benign mole. Monitored for changes via the clinical ABCDE rule.</p>
          </div>

          <div className="class-card low-risk">
            <div className="class-card-header">
              <span className="class-code-badge">SEK</span>
              <span className="urgency-pill low">Low Priority</span>
            </div>
            <h3 className="class-name">Seborrheic Keratosis</h3>
            <p className="class-desc">Benign non-cancerous skin growth common in older individuals.</p>
          </div>
        </div>
      </section>

      {/* 3. The 4-Step Clinical Workflow */}
      <section className="landing-section">
        <div className="landing-section-header">
          <h2 className="landing-section-title">End-to-End Clinical Workflow</h2>
          <p className="landing-section-sub">
            How DermAI processes images from acquisition to structured clinical reporting
          </p>
        </div>

        <div className="landing-workflow-grid">
          {/* Step 1 */}
          <div className="workflow-step-card">
            <div className="step-num-badge">1</div>
            <div className="step-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <h3 className="step-title">Upload Image</h3>
            <p className="step-desc">
              Capture a skin lesion directly with your device camera or upload a clear photo from your gallery.
            </p>
          </div>

          {/* Step 2 */}
          <div className="workflow-step-card">
            <div className="step-num-badge">2</div>
            <div className="step-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <h3 className="step-title">Image Quality Check</h3>
            <p className="step-desc">
              Automated quality assessment evaluates blur, lighting, contrast, and resolution before model submission.
            </p>
          </div>

          {/* Step 3 */}
          <div className="workflow-step-card">
            <div className="step-num-badge">3</div>
            <div className="step-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            </div>
            <h3 className="step-title">AI Analysis & Grad-CAM</h3>
            <p className="step-desc">
              Trained MobileNetV3 CNN produces Top-3 probability predictions and generates spatial Grad-CAM attention heatmaps.
            </p>
          </div>

          {/* Step 4 */}
          <div className="workflow-step-card">
            <div className="step-num-badge">4</div>
            <div className="step-icon-box">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
              </svg>
            </div>
            <h3 className="step-title">Results & Report</h3>
            <p className="step-desc">
              Review confidence breakdowns, complete dermatologist visit checklists, and save or export formal PDF reports.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Medical and Clinical Disclaimer */}
      <section className="landing-disclaimer-card">
        <div className="disclaimer-icon-wrap">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div className="disclaimer-content">
          <h4 className="disclaimer-title">Clinical Disclaimer & Purpose</h4>
          <p className="disclaimer-paragraph">
            DermAI is designed strictly as an artificial intelligence preliminary screening and decision-support instrument. The model scores, Top-3 class rankings, and Grad-CAM saliency heatmaps <strong>do not constitute a formal clinical diagnosis, histopathological biopsy, or medical treatment prescription</strong>.
          </p>
          <p className="disclaimer-paragraph" style={{ marginTop: "0.5rem" }}>
            Always consult a licensed dermatologist or qualified healthcare provider for clinical evaluation of any lesion that exhibits asymmetric growth, bleeding, rapid evolution, or concerning symptoms.
          </p>
        </div>
      </section>
    </div>
  );
}
