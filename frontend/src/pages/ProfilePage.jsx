import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const email = user?.email || "user@example.com";
  const name = email.split("@")[0].replace(".", " ");
  const formattedName = name.charAt(0).toUpperCase() + name.slice(1);
  const initial = formattedName.charAt(0).toUpperCase();

  return (
    <div style={{ maxWidth: "640px", margin: "0 auto" }}>
      <div style={{ marginBottom: "1.75rem" }}>
        <h1>My Profile</h1>
        <p className="subtitle">Manage your DermAI account and personal preferences</p>
      </div>

      {/* User Info Card */}
      <div className="card" style={{ padding: "2rem", display: "flex", alignItems: "center", gap: "1.5rem" }}>
        <div
          style={{
            width: "72px",
            height: "72px",
            borderRadius: "50%",
            background: "var(--primary-light)",
            color: "var(--primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "2rem",
            fontWeight: 800,
            border: "3px solid var(--primary)",
            flexShrink: 0,
          }}
        >
          {initial}
        </div>

        <div>
          <h2 style={{ margin: "0 0 0.25rem", fontSize: "1.35rem" }}>{formattedName}</h2>
          <div className="muted" style={{ fontSize: "0.95rem" }}>{email}</div>
          <div style={{ marginTop: "0.5rem" }}>
            <span className="badge badge-primary">
              Role: {user?.role || "Patient / General User"}
            </span>
          </div>
        </div>
      </div>

      {/* Account Details */}
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Account Details</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border)", paddingBottom: "0.75rem" }}>
            <span className="muted">Email</span>
            <span style={{ fontWeight: 600 }}>{email}</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--border)", paddingBottom: "0.75rem" }}>
            <span className="muted">Member Since</span>
            <span style={{ fontWeight: 600 }}>November 2026</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", paddingBottom: "0.25rem" }}>
            <span className="muted">AI Screening Version</span>
            <span style={{ fontWeight: 600 }}>DermAI v1.0 (MobileNetV3)</span>
          </div>
        </div>
      </div>

      {/* Quick Action List */}
      <div className="card" style={{ padding: "0.5rem 1rem" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0.5rem", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span>⚙️</span>
              <span style={{ fontWeight: 600 }}>App Settings</span>
            </div>
            <span className="muted">›</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0.5rem", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span>🔒</span>
              <span style={{ fontWeight: 600 }}>Privacy & Data Security</span>
            </div>
            <span className="muted">›</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem 0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <span>ℹ️</span>
              <span style={{ fontWeight: 600 }}>About DermAI & PAD-UFES-20 Dataset</span>
            </div>
            <span className="muted">›</span>
          </div>
        </div>
      </div>

      {/* Logout button */}
      <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
        <button
          type="button"
          className="btn btn-outline"
          style={{ width: "100%", borderColor: "#EF4444", color: "#EF4444" }}
          onClick={handleLogout}
        >
          Sign Out of DermAI
        </button>
      </div>
    </div>
  );
}
