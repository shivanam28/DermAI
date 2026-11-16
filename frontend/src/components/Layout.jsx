import { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Layout() {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();
  const signedIn = status === "authenticated";

  const [notifOpen, setNotifOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(2);
  const notifRef = useRef(null);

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

          {/* User Profile Avatar */}
          {signedIn && user ? (
            <Link to="/profile" className="user-avatar-btn" title="View Profile">
              <div className="avatar">{initial}</div>
              <span className="user-nav-name">{userDisplayName}</span>
            </Link>
          ) : (
            <Link to="/profile" className="user-avatar-btn" title="View Profile">
              <div className="avatar avatar-guest">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
            </Link>
          )}
        </div>
      </header>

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
