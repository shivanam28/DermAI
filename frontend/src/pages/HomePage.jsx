import { useState } from "react";
import { Link } from "react-router-dom";
import HeroSkinIllustration from "../components/HeroSkinIllustration.jsx";
import GuidanceModal from "../components/GuidanceModal.jsx";

export default function HomePage() {
  const [isGuidanceOpen, setIsGuidanceOpen] = useState(false);

  return (
    <div className="home-container">
      {/* 1. Hero Section */}
      <section className="home-hero-card">
        <div className="home-hero-content">
          <div className="home-hero-badge">
            <span>AI-Assisted Skin Screening</span>
          </div>

          <h1 className="home-hero-heading">
            Healthy Skin,
            <br />
            <span className="home-hero-gradient">Happy You!</span>
          </h1>

          <p className="home-hero-subtitle">Scan. Learn. Take Care.</p>

          <p className="home-hero-description">
            Scan your skin with our clinical-grade deep learning model for preliminary classification, Top-3 alternative conditions, and visual Grad-CAM explainability.
          </p>

          <div className="home-hero-actions">
            <Link to="/scan" className="home-hero-cta-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              Scan Your Skin →
            </Link>

            <Link to="/learn" className="home-hero-secondary-btn">
              Explore Guide
            </Link>
          </div>

          <div className="home-hero-trust-row">
            <span className="home-trust-item">
              <span className="trust-check">✓</span> Instant AI Assessment
            </span>
            <span className="home-trust-item">
              <span className="trust-check">✓</span> Top-3 Structured Scores
            </span>
            <span className="home-trust-item">
              <span className="trust-check">✓</span> Grad-CAM Heatmaps
            </span>
          </div>
        </div>

        <div className="home-hero-visual">
          <HeroSkinIllustration />
        </div>
      </section>

      {/* 2. Explore DermAI: 4 Feature Cards */}
      <section className="home-section">
        <div className="home-section-header">
          <div>
            <h2 className="home-section-title">Explore DermAI</h2>
            <p className="home-section-sub">Get started with our powerful features</p>
          </div>
          <Link to="/history" className="home-view-all-link">
            View History →
          </Link>
        </div>

        <div className="home-feature-grid">
          {/* Card 1: Scan & Analyze */}
          <Link to="/scan" className="home-feature-card">
            <div className="feature-card-icon-wrap" style={{ background: "#F1E8FF", color: "var(--primary)" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
            </div>
            <h3 className="feature-card-title">Scan & Analyze</h3>
            <p className="feature-card-desc">Capture or upload skin lesions for deep learning triage in seconds.</p>
            <span className="feature-card-action">Start Scan →</span>
          </Link>

          {/* Card 2: Learn Skin Health */}
          <Link to="/learn" className="home-feature-card">
            <div className="feature-card-icon-wrap" style={{ background: "#EBF9FF", color: "#0284C7" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <h3 className="feature-card-title">Learn Skin Health</h3>
            <p className="feature-card-desc">Understand 6 PAD-UFES-20 conditions, ABCDE rules, and benign vs malignant traits.</p>
            <span className="feature-card-action">Read Guide →</span>
          </Link>

          {/* Card 3: Track History */}
          <Link to="/history" className="home-feature-card">
            <div className="feature-card-icon-wrap" style={{ background: "#FDF2F8", color: "#DB2777" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
            </div>
            <h3 className="feature-card-title">Track History</h3>
            <p className="feature-card-desc">Review previous assessments and compare lesion progression over time.</p>
            <span className="feature-card-action">View Past Scans →</span>
          </Link>

          {/* Card 4: Get Guidance */}
          <div className="home-feature-card" onClick={() => setIsGuidanceOpen(true)} role="button" tabIndex={0}>
            <div className="feature-card-icon-wrap" style={{ background: "#ECFDF5", color: "#059669" }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <h3 className="feature-card-title">Get Guidance</h3>
            <p className="feature-card-desc">Prepare for clinical exams and learn when to consult a dermatologist urgently.</p>
            <span className="feature-card-action">View Guidance →</span>
          </div>
        </div>
      </section>

      {/* 3. Educational Skin-Health Banner & Tips */}
      <section className="home-section">
        {/* Banner Card from mockup */}
        <div className="home-tip-banner-card">
          <div className="home-tip-banner-content">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginRight: "0.5rem" }}>
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <p className="home-tip-banner-text">
              <strong>Early detection can make a difference.</strong> Check your skin regularly, even if it looks normal.
            </p>
          </div>
          <Link to="/learn" className="home-tip-banner-btn" aria-label="Learn more about skin checks">
            →
          </Link>
        </div>

        {/* Educational 3-Card Grid */}
        <div className="home-education-grid">
          <div className="education-card">
            <div className="education-badge" style={{ background: "#FFFBEB", color: "#D97706" }}>
              Daily Protection
            </div>
            <h4 className="education-card-title">Apply Broad-Spectrum Sunscreen</h4>
            <p className="education-card-text">
              UV radiation accounts for up to 90% of preventable skin lesions. Wear water-resistant SPF 30+ daily, even on overcast days.
            </p>
          </div>

          <div className="education-card">
            <div className="education-badge" style={{ background: "#F0EBFF", color: "var(--primary)" }}>
              Self-Examination
            </div>
            <h4 className="education-card-title">Follow the ABCDE Checklist</h4>
            <p className="education-card-text">
              Inspect moles monthly for Asymmetry, uneven Borders, variable Color, Diameter &gt; 6mm, or rapid Evolution in shape.
            </p>
          </div>

          <div className="education-card">
            <div className="education-badge" style={{ background: "#E6FBF2", color: "#059669" }}>
              Skin Barrier
            </div>
            <h4 className="education-card-title">Maintain Optimal Hydration</h4>
            <p className="education-card-text">
              Hydrated skin retains its acid mantle defense barrier. Avoid harsh abrasive scrubs on sensitive or active skin lesions.
            </p>
          </div>
        </div>
      </section>

      {/* 4. Dedicated "Scan Your Skin" Section (Replaces old upload form) */}
      <section className="home-section">
        <div className="home-scan-banner-card">
          <div className="scan-banner-left">
            <div className="scan-banner-badge">
              Skin Scanner
            </div>
            <h2 className="scan-banner-title">Scan Your Skin</h2>
            <p className="scan-banner-sub">
              Ready to check a skin spot or mole? Open our 3-step scanner to capture a live photo or upload from your gallery.
            </p>

            <div className="scan-banner-steps">
              <div className="banner-step-pill">
                <span className="step-num">1</span>
                <span>Capture / Upload</span>
              </div>
              <span className="banner-step-sep">→</span>
              <div className="banner-step-pill">
                <span className="step-num">2</span>
                <span>Quality Check</span>
              </div>
              <span className="banner-step-sep">→</span>
              <div className="banner-step-pill">
                <span className="step-num">3</span>
                <span>AI Analysis</span>
              </div>
            </div>

            <div className="scan-banner-action-row">
              <Link to="/scan" className="btn btn-lg scan-banner-primary-btn">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
                Launch Scanner Now →
              </Link>
            </div>
          </div>

          <div className="scan-banner-right">
            <Link to="/scan" className="scan-banner-preview-box" title="Click to open scanner">
              <div className="banner-corner-bracket tl" />
              <div className="banner-corner-bracket tr" />
              <div className="banner-corner-bracket bl" />
              <div className="banner-corner-bracket br" />

              <div className="banner-preview-mole">
                <div className="preview-mole-core" />
              </div>

              <div className="banner-preview-overlay">
                <div className="banner-cam-btn">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
                <span className="banner-cam-label">Open Scanner</span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Trust and Safety Disclaimer */}
      <section className="home-disclaimer-card">
        <div className="disclaimer-icon-wrap">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <div className="disclaimer-body">
          <h4 className="disclaimer-heading">Trust, Privacy & Clinical Disclaimer</h4>
          <p className="disclaimer-text">
            DermAI is an AI-assisted research and preliminary triage tool developed on the PAD-UFES-20 dataset. Predictions and Grad-CAM heatmaps are provided for educational and decision-support purposes only and <strong>do not constitute a definitive medical diagnosis or biopsy</strong>.
          </p>
          <p className="disclaimer-text" style={{ marginTop: "0.35rem" }}>
            Always consult a board-certified dermatologist for any suspicious, rapidly evolving, bleeding, or concerning skin lesions.
          </p>
        </div>
      </section>

      {/* Guidance Modal */}
      <GuidanceModal isOpen={isGuidanceOpen} onClose={() => setIsGuidanceOpen(false)} />
    </div>
  );
}
