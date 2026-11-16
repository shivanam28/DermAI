import { useEffect, useState } from "react";
import { DISEASE_INFO } from "../utils/diseaseInfo.js";
import { TopicCardIllustration } from "./LearnIllustrations.jsx";

export default function LearnDetailModal({ topic, onClose, onStartQuiz }) {
  const [activeConditionKey, setActiveConditionKey] = useState("MEL");

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!topic) return null;

  const isConditionLibrary = topic.id === "skin-conditions";
  const activeCondition = isConditionLibrary ? DISEASE_INFO[activeConditionKey] || DISEASE_INFO.MEL : null;

  return (
    <div className="learn-modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="learn-modal-dialog"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="learn-modal-title"
      >
        {/* Modal Header */}
        <div className="learn-modal-header" style={{ borderBottomColor: topic.accentColor }}>
          <div className="learn-modal-header-meta">
            <span
              className="learn-topic-badge"
              style={{ background: topic.bgSoft, color: topic.accentColor }}
            >
              {topic.badge}
            </span>
            <span className="learn-read-time">⏱️ {topic.readTime}</span>
          </div>

          <button
            type="button"
            className="learn-modal-close-btn"
            onClick={onClose}
            aria-label="Close article modal"
          >
            ✕
          </button>
        </div>

        {/* Modal Hero Banner */}
        <div className="learn-modal-banner" style={{ background: `linear-gradient(135deg, ${topic.bgSoft} 0%, #FFFFFF 100%)` }}>
          <div className="learn-modal-banner-info">
            <h2 id="learn-modal-title" className="learn-modal-title">
              {topic.title}
            </h2>
            <p className="learn-modal-subtitle">{topic.summary}</p>
          </div>
          <div className="learn-modal-banner-art">
            <TopicCardIllustration type={topic.illustrationType} />
          </div>
        </div>

        {/* Modal Body Scroll Area */}
        <div className="learn-modal-body">
          {/* Key Highlights Pill Box */}
          {topic.highlights && topic.highlights.length > 0 && (
            <div className="learn-highlights-card">
              <div className="learn-highlights-header">
                <span>✨</span> <strong>Key Highlights</strong>
              </div>
              <ul className="learn-highlights-list">
                {topic.highlights.map((h, i) => (
                  <li key={i}>{h}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Special Interactive Section for Skin Conditions Library */}
          {isConditionLibrary && (
            <div className="condition-library-section">
              <h3 className="section-title">Explore PAD-UFES-20 Conditions:</h3>
              <div className="condition-tab-pills">
                {Object.values(DISEASE_INFO).map((d) => (
                  <button
                    key={d.code}
                    type="button"
                    className={`condition-pill ${activeConditionKey === d.code ? "active" : ""}`}
                    onClick={() => setActiveConditionKey(d.code)}
                    style={
                      activeConditionKey === d.code
                        ? { background: d.urgencyColor, color: "#FFFFFF", borderColor: d.urgencyColor }
                        : {}
                    }
                  >
                    <span>{d.code}</span> • {d.name}
                  </button>
                ))}
              </div>

              {activeCondition && (
                <div className="active-condition-card" style={{ borderColor: activeCondition.urgencyColor }}>
                  <div className="active-condition-head">
                    <div>
                      <div className="active-condition-title">{activeCondition.name} ({activeCondition.code})</div>
                      <div className="active-condition-category">{activeCondition.category}</div>
                    </div>
                    <span
                      className="badge active-condition-badge"
                      style={{ background: activeCondition.urgencyBg, color: activeCondition.urgencyColor }}
                    >
                      ● {activeCondition.tier}
                    </span>
                  </div>

                  <p className="active-condition-desc">{activeCondition.description}</p>

                  <div className="active-condition-box action-box">
                    <strong>Recommended Action:</strong> {activeCondition.recommendedAction}
                  </div>

                  <div className="condition-two-col">
                    <div className="condition-subcard">
                      <div className="subcard-title">🛡️ Precautions</div>
                      <ul>
                        {activeCondition.precautions.map((p, idx) => (
                          <li key={idx}>{p}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="condition-subcard">
                      <div className="subcard-title">🩺 Next Steps</div>
                      <ul>
                        {activeCondition.nextSteps.map((s, idx) => (
                          <li key={idx}>{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="condition-subcard questions-subcard">
                    <div className="subcard-title">❓ Questions for Your Dermatologist</div>
                    <ul>
                      {activeCondition.questionsForDoctor.map((q, idx) => (
                        <li key={idx}>{q}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* General Article Sections */}
          {topic.sections.map((sec, idx) => (
            <div key={idx} className="learn-article-section">
              {sec.heading && <h3 className="section-title">{sec.heading}</h3>}
              {sec.content && <p className="section-paragraph">{sec.content}</p>}

              {sec.bullets && (
                <ul className="section-bullets">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}

              {sec.pearl && (
                <div className="clinical-pearl-callout">
                  <div className="pearl-badge">💡 Clinical Pearl</div>
                  <p className="pearl-text">{sec.pearl}</p>
                </div>
              )}
            </div>
          ))}

          {/* Educational Disclaimer */}
          <div className="learn-disclaimer-alert">
            <span className="disclaimer-icon">⚠️</span>
            <div className="disclaimer-content">
              <strong>Educational Reference Notice:</strong> This article is developed for public health literacy and personal awareness. It is not an alternative to medical consultation. Any suspicious or changing lesion should be evaluated by a certified dermatologist.
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="learn-modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Close Guide
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              onClose();
              if (onStartQuiz) onStartQuiz();
            }}
          >
            <span>🎯</span> Test Your Knowledge (Quiz)
          </button>
        </div>
      </div>
    </div>
  );
}
