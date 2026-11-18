import { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import UserAvatar from "./UserAvatar.jsx";

export default function Layout() {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();
  const signedIn = status === "authenticated";

  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarData, setAvatarData] = useState({ avatarType: "female", customAvatarUrl: null, fullName: "" });
  const notifRef = useRef(null);

  // Close mobile drawer on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setNotifOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  // Sync avatar and profile name from localStorage
  useEffect(() => {
    function loadProfile() {
      if (!user?.user_id) return;
      try {
        const raw = localStorage.getItem(`dermai_profile_${user.user_id}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          setAvatarData({
            avatarType: parsed.avatarType || "female",
            customAvatarUrl: parsed.customAvatarUrl || null,
            fullName: parsed.fullName || "",
          });
        }
      } catch {
        // Fallback
      }
    }

    loadProfile();
    window.addEventListener("dermai_profile_updated", loadProfile);
    return () => window.removeEventListener("dermai_profile_updated", loadProfile);
  }, [user?.user_id]);

  // Close notifications on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const initial = user?.email ? user.email.charAt(0).toUpperCase() : "U";
  const userDisplayName = user?.email ? user.email.split("@")[0] : "Shivani";

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand" title="DermAI Home">
          <img src="/dermai-logo.png" alt="DermAI" className="brand-logo-img" />
        </Link>

        {signedIn ? (
          <nav className="main-nav">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/history">
              History
            </NavLink>
            <NavLink to="/learn">
              Learn
            </NavLink>
            <NavLink to="/profile">
              Profile
            </NavLink>
          </nav>
        ) : (
          <nav className="main-nav">
            <NavLink to="/login">Log in</NavLink>
            <NavLink to="/register">Register</NavLink>
          </nav>
        )}

        <div className="spacer" />

        <div className="topbar-actions">
          {/* Notification Bell Button & Popover */}
          <div className="notif-wrapper" ref={notifRef}>
            <button
              type="button"
              className="notif-bell-btn"
              onClick={() => {
                setNotifOpen(!notifOpen);
                if (unreadCount > 0) setUnreadCount(0);
              }}
              aria-label="View notifications"
              title="Notifications"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}
            </button>

            {notifOpen && (
              <div className="notif-dropdown">
                <div className="notif-header">
                  <span style={{ fontWeight: 700, color: "var(--text)" }}>Notifications</span>
                  <span className="muted small">Skin Health Alerts</span>
                </div>
                <div className="notif-list">
                  <div className="notif-item unread">
                    <div className="notif-icon-circle" style={{ background: "var(--primary-light)", color: "var(--primary)" }}>
                      ✨
                    </div>
                    <div className="notif-body">
                      <p className="notif-text">
                        <strong>Calibrated AI Ready:</strong> Model v1.0 running on PAD-UFES-20 dataset with Top-3 analysis.
                      </p>
                      <span className="notif-time">Just now</span>
                    </div>
                  </div>

                  <div className="notif-item">
                    <div className="notif-icon-circle" style={{ background: "var(--warning-light)", color: "var(--warning)" }}>
                      ☀️
                    </div>
                    <div className="notif-body">
                      <p className="notif-text">
                        <strong>UV Protection Tip:</strong> Remember to apply broad-spectrum SPF 30+ daily.
                      </p>
                      <span className="notif-time">Today</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar (Desktop/Tablet) */}
          {signedIn && user ? (
            <Link to="/profile" className="user-avatar-btn desktop-only-avatar" title="View Profile">
              <UserAvatar
                avatarUrl={avatarData.customAvatarUrl}
                avatarType={avatarData.avatarType}
                size="sm"
              />
              <span className="user-nav-name">{avatarData.fullName || userDisplayName}</span>
            </Link>
          ) : (
            <Link to="/profile" className="user-avatar-btn desktop-only-avatar" title="View Profile">
              <div className="avatar avatar-guest">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            </Link>
          )}

          {/* Mobile Hamburger Toggle Button */}
          <button
            type="button"
            className={`hamburger-btn ${mobileMenuOpen ? "open" : ""}`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle mobile menu"
            aria-expanded={mobileMenuOpen}
          >
            <span className="hamburger-line line-1" />
            <span className="hamburger-line line-2" />
            <span className="hamburger-line line-3" />
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer & Backdrop */}
      {mobileMenuOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          role="presentation"
        />
      )}

      <div className={`mobile-nav-drawer ${mobileMenuOpen ? "open" : ""}`}>
        <div className="mobile-nav-header">
          <Link to="/" className="brand" onClick={() => setMobileMenuOpen(false)}>
            <img src="/dermai-logo.png" alt="DermAI" className="brand-logo-img" />
          </Link>
          <button
            type="button"
            className="mobile-nav-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close menu"
          >
            ✕
          </button>
        </div>

        {signedIn && user && (
          <div className="mobile-user-card">
            <UserAvatar
              avatarUrl={avatarData.customAvatarUrl}
              avatarType={avatarData.avatarType}
              size="md"
            />
            <div className="mobile-user-details">
              <div className="mobile-user-name">{avatarData.fullName || userDisplayName}</div>
              <div className="mobile-user-email">{user.email}</div>
            </div>
          </div>
        )}

        <div className="mobile-nav-links">
          <NavLink
            to="/"
            end
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="mobile-nav-icon">🏠</span>
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/scan"
            className="mobile-nav-link mobile-scan-highlight"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="mobile-nav-icon">📸</span>
            <span>Scan Your Skin</span>
          </NavLink>

          <NavLink
            to="/learn"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="mobile-nav-icon">📖</span>
            <span>Learn Center</span>
          </NavLink>

          {signedIn ? (
            <>
              <NavLink
                to="/history"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">🕒</span>
                <span>Scan History</span>
              </NavLink>

              <NavLink
                to="/profile"
                end
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">📊</span>
                <span>Dashboard</span>
              </NavLink>

              <NavLink
                to="/profile?tab=settings"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">⚙️</span>
                <span>Profile Settings</span>
              </NavLink>

              <NavLink
                to="/profile?tab=about"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">ℹ️</span>
                <span>About DermAI</span>
              </NavLink>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">🔑</span>
                <span>Log In</span>
              </NavLink>

              <NavLink
                to="/register"
                className="mobile-nav-link"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="mobile-nav-icon">✨</span>
                <span>Register</span>
              </NavLink>
            </>
          )}
        </div>

        <div className="mobile-nav-footer">
          {signedIn ? (
            <button
              type="button"
              className="mobile-logout-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Logout</span>
            </button>
          ) : (
            <div className="mobile-auth-actions">
              <Link
                to="/login"
                className="btn btn-secondary btn-block"
                onClick={() => setMobileMenuOpen(false)}
              >
                Log In
              </Link>
              <Link
                to="/register"
                className="btn btn-primary btn-block"
                onClick={() => setMobileMenuOpen(false)}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      <main className="content">
        <Outlet />
      </main>

      <footer className="footer">
        <span>Healthy Skin. Happier You.</span>
        <span className="footer-heart">💜</span>
        <span>• DermAI AI-assisted preliminary screening • Not a standalone medical diagnosis</span>
      </footer>
    </div>
  );
}
