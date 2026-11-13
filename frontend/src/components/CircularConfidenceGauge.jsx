export default function CircularConfidenceGauge({ value = 0, size = 140, strokeWidth = 10, label = "Confidence" }) {
  // value is between 0 and 1 or 0 and 100
  const normalizedValue = value > 1 ? value : value * 100;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedValue / 100) * circumference;

  // Color gradient or tone based on confidence level
  const strokeColor = normalizedValue >= 80 ? "#10B981" : normalizedValue >= 50 ? "#7044D4" : "#F59E0B";

  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", position: "relative" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        {/* Background track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="#EAE4F7"
          strokeWidth={strokeWidth}
        />
        {/* Foreground animated progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
        />
      </svg>
      {/* Center label */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: size,
          height: size,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <span style={{ fontSize: size > 120 ? "1.45rem" : "1.1rem", fontWeight: 800, color: "var(--text)", lineHeight: 1.1 }}>
          {normalizedValue.toFixed(1)}%
        </span>
        <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 600, marginTop: "2px" }}>
          {label}
        </span>
      </div>
    </div>
  );
}
