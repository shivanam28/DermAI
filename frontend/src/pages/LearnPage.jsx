import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { EDUCATIONAL_TOPICS } from "../utils/learnData.js";
import { HeroBookIllustration, TopicCardIllustration } from "../components/LearnIllustrations.jsx";
import LearnDetailModal from "../components/LearnDetailModal.jsx";
import SkinHealthQuiz from "../components/SkinHealthQuiz.jsx";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "guides", label: "Guides" },
  { id: "diseases", label: "Diseases" },
  { id: "prevention", label: "Prevention" },
  { id: "quizzes", label: "Quizzes" },
];

export default function LearnPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopic, setSelectedTopic] = useState(null);

  // Filter topics based on active tab and search query
  const filteredTopics = useMemo(() => {
    return EDUCATIONAL_TOPICS.filter((topic) => {
      // Category filter
      if (activeCategory === "quizzes") {
        return false; // Quiz view is shown instead of card grid
      }
      if (activeCategory === "guides" && topic.category !== "Guides") {
        return false;
      }
      if (activeCategory === "diseases" && topic.category !== "Diseases") {
        return false;
      }
      if (activeCategory === "prevention" && topic.category !== "Prevention") {
        return false;
      }

      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesTitle = topic.title.toLowerCase().includes(query);
        const matchesSummary = topic.summary.toLowerCase().includes(query);
        const matchesBadge = topic.badge.toLowerCase().includes(query);
        const matchesHighlights = topic.highlights?.some((h) => h.toLowerCase().includes(query));
        return matchesTitle || matchesSummary || matchesBadge || matchesHighlights;
      }

      return true;
    });
  }, [activeCategory, searchQuery]);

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
            <span className="learn-page-tagline">Clinical guides, lesion libraries, and sun protection awareness</span>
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
            <span className="hero-chip-sparkle">✨</span> Evidence-Based Dermatology Hub
          </div>
          <h2 className="learn-hero-title">Know. Prevent. Protect.</h2>
          <p className="learn-hero-desc">
            Your complete guide to skin health, early detection signs, and AI-assisted screening awareness.
          </p>

          <div className="learn-hero-stat-row">
            <div className="hero-stat-pill">
              <span className="stat-pill-icon">🔬</span>
              <span><strong>6</strong> Lesion Types</span>
            </div>
            <div className="hero-stat-pill">
              <span className="stat-pill-icon">🔍</span>
              <span><strong>ABCDE</strong> Guide</span>
            </div>
            <div className="hero-stat-pill">
              <span className="stat-pill-icon">🎯</span>
              <span>Interactive Quiz</span>
            </div>
            <div className="hero-stat-pill">
              <span className="stat-pill-icon">🧴</span>
              <span>SPF Defense</span>
            </div>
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
                {cat.id === "quizzes" && <span className="tab-icon">🎯</span>}
                {cat.id === "diseases" && <span className="tab-icon">🔬</span>}
                {cat.id === "guides" && <span className="tab-icon">📖</span>}
                {cat.id === "prevention" && <span className="tab-icon">🛡️</span>}
                {cat.id === "all" && <span className="tab-icon">✨</span>}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Content Area: Cards Grid or Quiz View */}
      {activeCategory !== "quizzes" ? (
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
                    <span className="topic-read-badge">⏱️ {topic.readTime}</span>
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
              <div className="empty-icon">🔍</div>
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
              <div className="quiz-invite-badge">🎯 Skin Health Quiz</div>
              <h3>Ready to test what you learned?</h3>
              <p>Take our quick 5-question interactive quiz to check your ABCDE and sun safety knowledge.</p>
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
      ) : (
        /* Dedicated Quiz View when "Quizzes" Tab is selected */
        <SkinHealthQuiz
          onBrowseGuides={() => {
            setActiveCategory("all");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {/* 5. Medical Responsibility Notice */}
      <div className="learn-footer-disclaimer">
        <div className="disclaimer-icon-wrapper">
          <span>🛡️</span>
        </div>
        <div className="disclaimer-text-wrapper">
          <strong>Trust & Medical Safety Disclaimer:</strong> All educational content, articles, and interactive quizzes in the DermAI Education Center are developed strictly for public health awareness and self-monitoring guidance. They do not constitute autonomous medical diagnosis, clinical staging, or prescription treatment recommendations. If you notice any suspicious, new, bleeding, or evolving skin lesion, always seek immediate clinical evaluation from a certified dermatologist.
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
