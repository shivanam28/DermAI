import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  EDUCATIONAL_TOPICS,
  DISEASE_LIBRARY,
  ABCDE_GUIDE_DATA,
  IMAGE_CAPTURE_TUTORIAL_DATA,
  PREVENTION_DATA,
  UNDERSTANDING_DERMAI_DATA,
} from "../utils/learnData.js";
import { HeroBookIllustration, TopicCardIllustration } from "../components/LearnIllustrations.jsx";
import LearnDetailModal from "../components/LearnDetailModal.jsx";
import SkinHealthQuiz from "../components/SkinHealthQuiz.jsx";

const CATEGORIES = [
  { id: "all", label: "All Modules" },
  { id: "diseases", label: "Disease Library (7)" },
  { id: "abcde", label: "ABCDE Guide" },
  { id: "capture", label: "Capture Tutorial" },
  { id: "prevention", label: "Prevention & UV" },
  { id: "understanding", label: "Understanding DermAI" },
  { id: "quizzes", label: "Interactive Quiz" },
];

function LearnIcon({ name, size = 18, color = "currentColor" }) {
  switch (name) {
    case "sun":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
        </svg>
      );
    case "focus":
    case "search":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    case "ruler":
    case "measure":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12h20M12 2v20M6 8v8M18 8v8" />
        </svg>
      );
    case "lighting":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="2" x2="12" y2="22" />
        </svg>
      );
    case "spf":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      );
    case "clock":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );
    case "hat":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 18h20M6 18c0-5 3-9 6-9s6 4 6 9" />
        </svg>
      );
    case "brain":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9 12h6M12 9v6" />
        </svg>
      );
    case "chart":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
      );
    case "heatmap":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );
    case "alert":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    default:
      return null;
  }
}

export default function LearnPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState(null);

  // Module-specific interactive state
  const [activeDiseaseId, setActiveDiseaseId] = useState("melanoma");
  const [activeAbcdeLetter, setActiveAbcdeLetter] = useState("A");

  // Get active disease in Disease Library
  const activeDisease = useMemo(() => {
    return DISEASE_LIBRARY.find((d) => d.id === activeDiseaseId) || DISEASE_LIBRARY[0];
  }, [activeDiseaseId]);

  // Get active ABCDE item
  const activeAbcde = useMemo(() => {
    return ABCDE_GUIDE_DATA.find((item) => item.letter === activeAbcdeLetter) || ABCDE_GUIDE_DATA[0];
  }, [activeAbcdeLetter]);

  // Filter topics for the "all" view and search
  const filteredTopics = useMemo(() => {
    return EDUCATIONAL_TOPICS.filter((topic) => {
      if (!searchQuery.trim()) return true;
      const query = searchQuery.toLowerCase().trim();
      const matchesTitle = topic.title.toLowerCase().includes(query);
      const matchesSummary = topic.summary.toLowerCase().includes(query);
      const matchesBadge = topic.badge.toLowerCase().includes(query);
      const matchesHighlights = topic.highlights?.some((h) => h.toLowerCase().includes(query));
      return matchesTitle || matchesSummary || matchesBadge || matchesHighlights;
    });
  }, [searchQuery]);

  // Filter diseases when searching in Disease Library
  const filteredDiseases = useMemo(() => {
    if (!searchQuery.trim()) return DISEASE_LIBRARY;
    const query = searchQuery.toLowerCase().trim();
    return DISEASE_LIBRARY.filter(
      (d) =>
        d.name.toLowerCase().includes(query) ||
        d.code.toLowerCase().includes(query) ||
        d.overview.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  function handleStartQuizFromModal() {
    setSelectedTopic(null);
    setActiveCategory("quizzes");
    setTimeout(() => {
      const el = document.getElementById("skin-health-quiz");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

  return (
    <div className="learn-center-page">
      {/* 1. Header Navigation Bar */}
      <div className="learn-header-nav">
        <div className="learn-header-left">
          <button
            type="button"
            className="learn-back-btn"
            onClick={() => navigate(-1)}
            aria-label="Go back"
            title="Go back"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
          </button>
          <div>
            <h1 className="learn-page-title">Skin Health Education Center</h1>
            <span className="learn-page-tagline">Clinical guides, lesion libraries, and UV prevention awareness</span>
          </div>
        </div>

        {/* Search Input Bar in Header */}
        <div className="learn-header-search">
          <svg className="search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="text"
            className="learn-search-input"
            placeholder="Search guides, conditions, symptoms..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search educational guides"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* 2. Hero Card: "Know. Prevent. Protect." */}
      <div className="learn-hero-card">
        <div className="learn-hero-content">
          <div className="learn-hero-chip">
            Evidence-Based Dermatology Hub
          </div>
          <h2 className="learn-hero-title">Know. Prevent. Protect.</h2>
          <p className="learn-hero-desc">
            Explore our interactive modules: 7 clinical disease profiles, ABCDE early detection, smartphone capture tutorial, sun defense, and AI explainability.
          </p>

          <div className="learn-hero-stat-row">
            <button
              type="button"
              className="hero-stat-pill-btn"
              onClick={() => setActiveCategory("diseases")}
            >
              <span><strong>7</strong> Disease Classes</span>
            </button>
            <button
              type="button"
              className="hero-stat-pill-btn"
              onClick={() => setActiveCategory("abcde")}
            >
              <span><strong>ABCDE</strong> Guide</span>
            </button>
            <button
              type="button"
              className="hero-stat-pill-btn"
              onClick={() => setActiveCategory("capture")}
            >
              <span>Photo Tutorial</span>
            </button>
            <button
              type="button"
              className="hero-stat-pill-btn"
              onClick={() => setActiveCategory("prevention")}
            >
              <span>SPF & UV Scale</span>
            </button>
            <button
              type="button"
              className="hero-stat-pill-btn"
              onClick={() => setActiveCategory("quizzes")}
            >
              <span>Interactive Quiz</span>
            </button>
          </div>
        </div>

        {/* Right Art: Open Book + Shield */}
        <HeroBookIllustration />
      </div>

      {/* 3. Category Filter Tabs */}
      <div className="learn-tabs-wrapper">
        <div className="learn-tabs-bar" role="tablist">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`learn-tab-btn ${isActive ? "active" : ""}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* =======================================================================
          MODULE 1: DISEASE LIBRARY (ALL 7 CLASSES)
         ======================================================================= */}
      {activeCategory === "diseases" && (
        <div className="learn-module-container">
          <div className="module-intro-box">
            <span className="module-badge">Module 1: Comprehensive Disease Library</span>
            <h2 className="module-heading">The 7 Supported Clinical Classes</h2>
            <p className="module-desc">
              DermAI evaluates seven core diagnostic categories. Select any condition below to explore its clinical overview, characteristics, risk factors, awareness tips, and medical attention triggers.
            </p>
          </div>

          {/* Interactive Disease Pill Switcher */}
          <div className="disease-pill-bar">
            {filteredDiseases.map((d) => {
              const isSelected = activeDisease.id === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  className={`disease-pill-btn ${isSelected ? "active" : ""}`}
                  onClick={() => setActiveDiseaseId(d.id)}
                  style={isSelected ? { background: d.urgencyColor, borderColor: d.urgencyColor } : {}}
                >
                  <span className="disease-pill-code">{d.code}</span>
                  <span className="disease-pill-name">{d.name}</span>
                </button>
              );
            })}
          </div>

          {/* Active Disease Feature Detail Card */}
          {activeDisease && (
            <div className="disease-feature-card" style={{ borderColor: activeDisease.urgencyColor }}>
              <div className="disease-feature-header">
                <div>
                  <div className="disease-badge-row">
                    <span
                      className="badge"
                      style={{ background: activeDisease.urgencyBg, color: activeDisease.urgencyColor, fontWeight: 700 }}
                    >
                      ● {activeDisease.tier}
                    </span>
                    <span className="badge badge-neutral">{activeDisease.category}</span>
                  </div>
                  <h3 className="disease-feature-title">
                    {activeDisease.name} ({activeDisease.code})
                  </h3>
                </div>

                <div className="disease-feature-art">
                  <TopicCardIllustration type={activeDisease.illustrationKey} />
                </div>
              </div>

              {/* 1. Overview */}
              <div className="disease-section-block">
                <h4 className="disease-section-label">Clinical Overview</h4>
                <p className="disease-section-text">{activeDisease.overview}</p>
              </div>

              {/* 2. Common Characteristics */}
              <div className="disease-section-block">
                <h4 className="disease-section-label">Common Characteristics</h4>
                <div className="disease-bullets-grid">
                  {activeDisease.commonCharacteristics.map((item, idx) => (
                    <div key={idx} className="disease-bullet-item">
                      <span className="bullet-check">✓</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 3. Risk Factors */}
              <div className="disease-section-block">
                <h4 className="disease-section-label">Key Risk Factors</h4>
                <ul className="disease-risk-list">
                  {activeDisease.riskFactors.map((rf, idx) => (
                    <li key={idx}>{rf}</li>
                  ))}
                </ul>
              </div>

              {/* 4. General Awareness Information */}
              <div className="disease-section-block">
                <h4 className="disease-section-label">General Awareness & Clinical Pearl</h4>
                <div className="clinical-pearl-callout">
                  <p className="pearl-text">{activeDisease.generalAwareness}</p>
                </div>
              </div>

              {/* 5. When to Seek Medical Attention */}
              <div className="disease-section-block">
                <h4 className="disease-section-label" style={{ color: activeDisease.urgencyColor }}>
                  When to Seek Medical Attention
                </h4>
                <div className="seek-attention-box" style={{ background: activeDisease.urgencyBg, borderColor: `${activeDisease.urgencyColor}40` }}>
                  {activeDisease.whenToSeekAttention.map((trigger, idx) => (
                    <div key={idx} className="seek-attention-item">
                      <span className="seek-alert-bullet">•</span>
                      <span>{trigger}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =======================================================================
          MODULE 2: ABCDE GUIDE (INTERACTIVE VISUAL CRITERIA)
         ======================================================================= */}
      {activeCategory === "abcde" && (
        <div className="learn-module-container">
          <div className="module-intro-box">
            <span className="module-badge">Module 2: Early Detection Rule</span>
            <h2 className="module-heading">Interactive ABCDE Melanoma Guide</h2>
            <p className="module-desc">
              Developed by dermatologists, the ABCDE criteria represent the worldwide gold standard for identifying potential melanoma early. Click on each letter to see the visual comparison between benign moles and atypical warning signs.
            </p>
          </div>

          {/* Letter Switcher Bar (A B C D E) */}
          <div className="abcde-selector-row">
            {ABCDE_GUIDE_DATA.map((item) => {
              const isSelected = activeAbcde.letter === item.letter;
              return (
                <button
                  key={item.letter}
                  type="button"
                  className={`abcde-letter-tab ${isSelected ? "active" : ""}`}
                  onClick={() => setActiveAbcdeLetter(item.letter)}
                  style={isSelected ? { background: item.accentColor, color: "#FFFFFF" } : {}}
                >
                  <span className="abcde-letter-char">{item.letter}</span>
                  <span className="abcde-letter-word">{item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active Letter Detail Display */}
          {activeAbcde && (
            <div className="abcde-detail-card" style={{ borderColor: activeAbcde.accentColor }}>
              <div className="abcde-card-top">
                <div>
                  <span className="abcde-letter-badge" style={{ background: activeAbcde.bgSoft, color: activeAbcde.accentColor }}>
                    Criteria {activeAbcde.letter}
                  </span>
                  <h3 className="abcde-card-title">
                    {activeAbcde.letter} is for {activeAbcde.title}
                  </h3>
                  <p className="abcde-card-subtitle">{activeAbcde.subtitle}</p>
                </div>
                <div className="abcde-art-box">
                  <TopicCardIllustration type="mole-abcde" />
                </div>
              </div>

              <p className="abcde-explanation-text">{activeAbcde.explanation}</p>

              {/* Side-by-Side Visual Comparison (Benign vs Atypical) */}
              <div className="abcde-compare-grid">
                <div className="abcde-compare-col benign">
                  <div className="compare-col-header">
                    <span className="col-icon" style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#10B981", marginRight: "6px" }} />
                    <strong>Benign / Typical Mole</strong>
                  </div>
                  <p className="compare-col-desc">{activeAbcde.benignCriteria}</p>
                </div>

                <div className="abcde-compare-col atypical">
                  <div className="compare-col-header">
                    <span className="col-icon" style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#EF4444", marginRight: "6px" }} />
                    <strong>Atypical / Potential Warning</strong>
                  </div>
                  <p className="compare-col-desc">{activeAbcde.atypicalCriteria}</p>
                </div>
              </div>

              {/* Self-check clinical tip */}
              <div className="abcde-tip-callout">
                <span className="tip-icon">
                  <LearnIcon name="alert" size={16} color="var(--primary)" />
                </span>
                <div>
                  <strong>Self-Exam Clinical Tip:</strong> {activeAbcde.selfCheckTip}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =======================================================================
          MODULE 3: IMAGE CAPTURE TUTORIAL (GOOD VS POOR EXAMPLES)
         ======================================================================= */}
      {activeCategory === "capture" && (
        <div className="learn-module-container">
          <div className="module-intro-box">
            <span className="module-badge">Module 3: Smartphone Photography Guide</span>
            <h2 className="module-heading">Image Capture Tutorial: Good vs Poor Examples</h2>
            <p className="module-desc">
              AI convolutional neural networks depend on crisp edge resolution and authentic color reproduction. Master the four imaging essentials below to ensure accurate, clinical-grade assessment.
            </p>
          </div>

          <div className="capture-tutorial-grid">
            {IMAGE_CAPTURE_TUTORIAL_DATA.map((item) => (
              <div key={item.id} className="capture-tutorial-card">
                <div className="capture-card-header">
                  <span className="capture-header-icon">
                    <LearnIcon name={item.icon} size={20} color="var(--primary)" />
                  </span>
                  <div>
                    <h3 className="capture-header-title">{item.title}</h3>
                    <p className="capture-header-sub">{item.summary}</p>
                  </div>
                </div>

                {/* Good vs Poor Comparison Columns */}
                <div className="capture-compare-row">
                  <div className="capture-sample-box good">
                    <div className="sample-badge good">✓ {item.goodTitle}</div>
                    <p className="sample-text">{item.goodDesc}</p>
                  </div>

                  <div className="capture-sample-box poor">
                    <div className="sample-badge poor">✕ {item.poorTitle}</div>
                    <p className="sample-text">{item.poorDesc}</p>
                  </div>
                </div>

                <div className="capture-protip-box">
                  <strong>Pro Camera Tip:</strong> {item.proTip}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =======================================================================
          MODULE 4: PREVENTION AND SKIN HEALTH (SUN & UV GUIDANCE)
         ======================================================================= */}
      {activeCategory === "prevention" && (
        <div className="learn-module-container">
          <div className="module-intro-box">
            <span className="module-badge">Module 4: Prevention & Barrier Wellness</span>
            <h2 className="module-heading">{PREVENTION_DATA.heroTitle}</h2>
            <p className="module-desc">
              Over 85% of non-melanoma skin cancers and 90% of premature photoaging are directly linked to cumulative solar ultraviolet (UV) radiation. Protect your skin with these evidence-based daily habits.
            </p>
          </div>

          {/* 4 Sun Protection Pillars */}
          <div className="prevention-pillars-grid">
            {PREVENTION_DATA.sunProtection.map((pillar, idx) => (
              <div key={idx} className="prevention-pillar-card">
                <div className="pillar-icon-box">
                  <LearnIcon name={pillar.icon} size={22} color="var(--primary)" />
                </div>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-desc">{pillar.desc}</p>
              </div>
            ))}
          </div>

          {/* UV Index Scale Table / Guide */}
          <div className="uv-index-guide-card">
            <h3 className="uv-guide-title">Understanding the Daily UV Index Scale</h3>
            <p className="uv-guide-desc">
              The international UV Index measures solar ultraviolet irradiance. Take corresponding protection measures whenever the index is 3 or above.
            </p>

            <div className="uv-scale-grid">
              {PREVENTION_DATA.uvIndexScale.map((scale, idx) => (
                <div key={idx} className="uv-scale-card" style={{ borderLeftColor: scale.color }}>
                  <div className="uv-scale-header">
                    <span className="uv-range-badge" style={{ background: scale.color }}>
                      UV {scale.range}
                    </span>
                    <strong className="uv-level-label" style={{ color: scale.color }}>
                      {scale.level}
                    </strong>
                  </div>
                  <p className="uv-scale-advice">{scale.advice}</p>
                </div>
              ))}
            </div>
          </div>

          {/* General Skin Health Best Practices */}
          <div className="general-health-card">
            <h3 className="general-health-title">Daily Skin Barrier & Self-Examination Habits</h3>
            <div className="general-health-grid">
              {PREVENTION_DATA.generalSkinHealth.map((item, idx) => (
                <div key={idx} className="health-rule-item">
                  <div className="rule-dot" />
                  <div>
                    <h4 className="rule-title">{item.title}</h4>
                    <p className="rule-text">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          MODULE 6: UNDERSTANDING DERMAI (AI, CONFIDENCE, GRAD-CAM & LIMITS)
         ======================================================================= */}
      {activeCategory === "understanding" && (
        <div className="learn-module-container">
          <div className="module-intro-box">
            <span className="module-badge">Module 5: Explainable AI in Medicine</span>
            <h2 className="module-heading">{UNDERSTANDING_DERMAI_DATA.title}</h2>
            <p className="module-desc">{UNDERSTANDING_DERMAI_DATA.subtitle}</p>
          </div>

          <div className="understanding-ai-grid">
            {UNDERSTANDING_DERMAI_DATA.sections.map((sec, idx) => (
              <div key={idx} className="ai-explainer-card">
                <div className="ai-explainer-header">
                  <span className="ai-explainer-icon">
                    <LearnIcon name={sec.icon} size={20} color="var(--primary)" />
                  </span>
                  <h3 className="ai-explainer-title">{sec.title}</h3>
                </div>
                <p className="ai-explainer-text">{sec.text}</p>
              </div>
            ))}
          </div>

          {/* Visual Grad-CAM Diagram Callout */}
          <div className="gradcam-explainer-banner">
            <div className="banner-text-col">
              <span className="badge badge-success">Visual Explainability</span>
              <h3>How to Read a Grad-CAM Heatmap</h3>
              <p>
                In your analysis report, Grad-CAM overlays a thermal activation map onto your uploaded photo. Warm red/orange areas denote where convolutional feature filters detected strong lesion cues. Cool blue areas represent ignored background skin. This transparently proves that the neural network attended to lesion pathology rather than skin folds or hairs.
              </p>
            </div>
            <div className="banner-art-col">
              <TopicCardIllustration type="ai-heatmap" />
            </div>
          </div>
        </div>
      )}

      {/* =======================================================================
          MODULE 5: INTERACTIVE QUIZ
         ======================================================================= */}
      {activeCategory === "quizzes" && (
        <SkinHealthQuiz
          onBrowseGuides={() => {
            setActiveCategory("all");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {/* =======================================================================
          "ALL MODULES" HUB OVERVIEW (Cards Grid + Search)
         ======================================================================= */}
      {activeCategory === "all" && (
        <>
          {filteredTopics.length > 0 ? (
            <div className="learn-cards-grid">
              {filteredTopics.map((topic) => (
                <div
                  key={topic.id}
                  className="learn-topic-card"
                  onClick={() => setSelectedTopic(topic)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedTopic(topic);
                    }
                  }}
                >
                  <div className="topic-card-top">
                    <span
                      className="topic-badge-pill"
                      style={{ background: topic.bgSoft, color: topic.accentColor }}
                    >
                      {topic.badge}
                    </span>
                    <span className="topic-read-badge">{topic.readTime}</span>
                  </div>

                  <div className="topic-card-body">
                    <div className="topic-card-text">
                      <h3 className="topic-card-title">{topic.title}</h3>
                      <p className="topic-card-summary">{topic.summary}</p>
                    </div>

                    <div className="topic-card-art">
                      <TopicCardIllustration type={topic.illustrationType} />
                    </div>
                  </div>

                  <div className="topic-card-footer">
                    <div className="topic-category-tag">
                      <span className="dot" style={{ background: topic.accentColor }} />
                      <span>{topic.category}</span>
                    </div>

                    <button
                      type="button"
                      className="topic-card-arrow-btn"
                      aria-label={`Read ${topic.title}`}
                      style={{ background: topic.bgSoft, color: topic.accentColor }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="learn-empty-state">
              <div className="empty-icon">
                <LearnIcon name="search" size={32} color="#8E85B0" />
              </div>
              <h3>No matching guides found</h3>
              <p>Try searching for a different keyword or condition name (e.g., "melanoma", "sunscreen", "camera").</p>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("all");
                }}
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Quick Quiz Invitation Banner at the bottom of guides */}
          <div className="quiz-invite-banner">
            <div className="quiz-invite-left">
              <div className="quiz-invite-badge">Skin Health Quiz</div>
              <h3>Ready to test what you learned?</h3>
              <p>Take our quick interactive quiz to check your ABCDE, sun safety, and AI explainability knowledge.</p>
            </div>
            <button
              type="button"
              className="btn btn-primary quiz-invite-cta"
              onClick={() => {
                setActiveCategory("quizzes");
                setTimeout(() => {
                  const el = document.getElementById("skin-health-quiz");
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 100);
              }}
            >
              Start Quiz Now →
            </button>
          </div>
        </>
      )}

      {/* 5. Medical Responsibility Notice */}
      <div className="learn-footer-disclaimer">
        <div className="disclaimer-icon-wrapper">
          <LearnIcon name="spf" size={20} color="var(--primary)" />
        </div>
        <div className="disclaimer-text-wrapper">
          <strong>Trust & Medical Safety Notice:</strong> All educational modules, lesion libraries, and quizzes in the DermAI Learn Hub are designed strictly for public health education, early detection awareness, and self-monitoring guidance. They do not constitute personalized medical advice, formal clinical staging, or prescription treatment plans. If you observe an evolving, irregular, bleeding, or suspicious skin lesion, schedule an in-person clinical examination with a certified dermatologist immediately.
        </div>
      </div>

      {/* 6. Detail View Modal when any card is clicked */}
      {selectedTopic && (
        <LearnDetailModal
          topic={selectedTopic}
          onClose={() => setSelectedTopic(null)}
          onStartQuiz={handleStartQuizFromModal}
        />
      )}
    </div>
  );
}
