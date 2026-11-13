import { useState } from "react";
import { DISEASE_INFO } from "../utils/diseaseInfo.js";

export default function LearnPage() {
  const [selectedDisease, setSelectedDisease] = useState(null);

  const tips = [
    {
      icon: "☀️",
      title: "Use Broad-Spectrum Sunscreen",
      desc: "Apply sunscreen with SPF 30+ daily, even on cloudy days. Reapply every 2 hours when outdoors to prevent UV damage.",
    },
    {
      icon: "💧",
      title: "Keep Skin Hydrated & Protected",
      desc: "Moisturize regularly to support the skin barrier, and wear wide-brimmed hats and UV-blocking sunglasses in direct sunlight.",
    },
    {
      icon: "🔍",
      title: "Practice the ABCDE Rule",
      desc: "Examine your skin monthly for Asymmetry, Border irregularity, Color variations, Diameter > 6mm, or Evolution over time.",
    },
  ];

  return (
    <div>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1>Skin Health & Disease Guide</h1>
        <p className="subtitle">
          Evidence-based dermatological guidance and understanding common skin lesions.
        </p>
      </div>

      {/* Sunscreen / General Health Tips Banner */}
      <div className="card card-glow" style={{ padding: "1.75rem", marginBottom: "2rem" }}>
        <h2 style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: 0 }}>
          <span>🧴</span> Essential Skin Protection Tips
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1.25rem", marginTop: "1rem" }}>
          {tips.map((t, idx) => (
            <div key={idx} style={{ background: "#fff", padding: "1.25rem", borderRadius: "14px", border: "1px solid var(--border)", boxShadow: "var(--shadow-sm)" }}>
              <div style={{ fontSize: "1.8rem", marginBottom: "0.5rem" }}>{t.icon}</div>
              <h3 style={{ fontSize: "1rem", margin: "0 0 0.4rem" }}>{t.title}</h3>
              <p className="muted small" style={{ margin: 0, lineHeight: 1.45 }}>{t.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Common Skin Conditions in PAD-UFES-20 */}
      <div style={{ marginBottom: "1rem" }}>
        <h2>Common Skin Conditions</h2>
        <p className="subtitle">Learn about the 6 categories detected by the DermAI deep learning system:</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "1.25rem" }}>
        {Object.values(DISEASE_INFO).map((d) => (
          <div
            key={d.code}
            className="card"
            style={{
              padding: "1.5rem",
              cursor: "pointer",
              borderLeft: `5px solid ${d.urgencyColor}`,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
            onClick={() => setSelectedDisease(d)}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                <span className="badge" style={{ background: d.urgencyBg, color: d.urgencyColor }}>
                  ● {d.tier}
                </span>
                <span className="muted small" style={{ fontWeight: 700 }}>{d.code}</span>
              </div>
              <h3 style={{ margin: "0.3rem 0 0.2rem", fontSize: "1.15rem" }}>{d.name}</h3>
              <div className="muted small" style={{ fontWeight: 600, marginBottom: "0.75rem" }}>
                {d.category}
              </div>
              <p style={{ fontSize: "0.88rem", color: "var(--text)", lineHeight: 1.5, margin: 0 }}>
                {d.description}
              </p>
            </div>

            <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border)", fontSize: "0.82rem", color: "var(--primary)", fontWeight: 600 }}>
              💡 {d.tips}
            </div>
          </div>
        ))}
      </div>

      {/* Educational Disclaimer */}
      <div className="banner banner-disclaimer" style={{ marginTop: "2rem" }}>
        <span>⚠️</span>
        <div>
          <strong>Educational Notice:</strong> This reference guide is for informational and educational awareness only. If you notice a new, bleeding, itching, or rapidly changing skin lesion, consult a dermatologist promptly.
        </div>
      </div>
    </div>
  );
}
