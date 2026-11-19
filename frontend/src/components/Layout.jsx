import { useState, useRef, useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import UserAvatar from "./UserAvatar.jsx";

export default function Layout() {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const signedIn = status === "authenticated";
  const isLandingPage = location.pathname === "/" || location.pathname === "/landing";

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [avatarData, setAvatarData] = useState({ avatarType: "female", customAvatarUrl: null, fullName: "" });

  const userMenuRef = useRef(null);

  // Close modals/drawers on Escape key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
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

  // Close profile dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  function handleNavAnchor(e, sectionId) {
    if (location.pathname === "/" || location.pathname === "/landing") {
      e.preventDefault();
      const elem = document.getElementById(sectionId);
      if (elem) {
        elem.scrollIntoView({ behavior: "smooth" });
        window.history.pushState(null, "", `#${sectionId}`);
      }
    } else {
      navigate(`/#${sectionId}`);
    }
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }

  const userDisplayName = user?.email ? user.email.split("@")[0] : "Shivani";

  return (
    <div className="app">
      <header className="topbar">
        {/* Brand Logo + DermAI Name */}
        <Link to="/" className="brand" title="DermAI">
          <img src="/dermai-logo.png" alt="DermAI" className="brand-logo-img" />
          <span className="brand-name-text">DermAI</span>
        </Link>

        {/* Desktop Navigation Links */}
        {signedIn ? (
          <nav className="main-nav">
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "home")}
            >
              Home
            </button>
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "how-it-works")}
            >
              How It Works
            </button>
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "features")}
            >
              Features
            </button>
            <NavLink to="/learn" className="nav-link-anchor">
              Learn
            </NavLink>
            <NavLink to="/dashboard" className="nav-link-anchor">
              User Dashboard
            </NavLink>
          </nav>
        ) : (
          <nav className="main-nav">
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "home")}
            >
              Home
            </button>
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "how-it-works")}
            >
              How It Works
            </button>
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "features")}
            >
              Features
            </button>
            <NavLink to="/learn" className="nav-link-anchor">
              Learn
            </NavLink>
            <button
              type="button"
              className="nav-link-anchor"
              onClick={(e) => handleNavAnchor(e, "about")}
            >
              About
            </button>
          </nav>
        )}

        <div className="spacer" />

        <div className="topbar-actions">
          {/* Unauthenticated CTAs: Login & Get Started */}
          {!signedIn && (
            <div className="topbar-auth-group">
              <Link to="/login" className="btn-nav-login">
                Login
              </Link>
              <Link to="/register" className="btn-nav-cta">
                Get Started
              </Link>
            </div>
          )}

          {/* Authenticated: Profile Picture with Name & Side Dropdown */}
          {signedIn && (
            <div className="user-menu-wrapper" ref={userMenuRef}>
              <button
                type="button"
                className="user-profile-trigger"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
                title="Account Menu"
              >
                <UserAvatar
                  avatarUrl={avatarData.customAvatarUrl}
                  avatarType={avatarData.avatarType}
                  size="sm"
                />
                <span className="user-trigger-name">{avatarData.fullName || userDisplayName}</span>
                <svg
                  className={`user-trigger-chevron ${userMenuOpen ? "open" : ""}`}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {userMenuOpen && (
                <div className="user-dropdown-menu">
                  <div className="user-dropdown-header">
                    <UserAvatar
                      avatarUrl={avatarData.customAvatarUrl}
                      avatarType={avatarData.avatarType}
                      size="sm"
                    />
                    <div className="dropdown-user-info">
                      <span className="dropdown-user-fullname">{avatarData.fullName || userDisplayName}</span>
                      <span className="dropdown-user-email">{user?.email}</span>
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    className="user-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>Profile</span>
                  </Link>

                  <button
                    type="button"
                    className="user-dropdown-item"
                    onClick={(e) => {
                      setUserMenuOpen(false);
                      handleNavAnchor(e, "about");
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                    <span>About</span>
                  </button>

                  <Link
                    to="/profile?tab=settings"
                    className="user-dropdown-item"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                    <span>Settings</span>
                  </Link>

                  <button
                    type="button"
                    className="user-dropdown-item logout"
                    onClick={() => {
                      setUserMenuOpen(false);
                      handleLogout();
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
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
            <span className="brand-name-text">DermAI</span>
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

        {/* 1. User Info Box */}
        <div className="mobile-user-card">
          {signedIn && user ? (
            <>
              <UserAvatar
                avatarUrl={avatarData.customAvatarUrl}
                avatarType={avatarData.avatarType}
                size="md"
              />
              <div className="mobile-user-details">
                <div className="mobile-user-name">{avatarData.fullName || userDisplayName}</div>
                <div className="mobile-user-email">{user.email}</div>
              </div>
            </>
          ) : (
            <>
              <div className="avatar avatar-guest" style={{ width: "42px", height: "42px" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <div className="mobile-user-details">
                <div className="mobile-user-name">Guest User</div>
                <div className="mobile-user-email">Skin Health Screening</div>
              </div>
            </>
          )}
        </div>

        {/* 2-6. Navigation Links: Home, How It Works, Features, Learn, User Dashboard only */}
        <div className="mobile-nav-links">
          <button
            type="button"
            className="mobile-nav-link"
            onClick={(e) => handleNavAnchor(e, "home")}
          >
            <span className="mobile-nav-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </span>
            <span>Home</span>
          </button>

          <button
            type="button"
            className="mobile-nav-link"
            onClick={(e) => handleNavAnchor(e, "how-it-works")}
          >
            <span className="mobile-nav-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </span>
            <span>How It Works</span>
          </button>

          <button
            type="button"
            className="mobile-nav-link"
            onClick={(e) => handleNavAnchor(e, "features")}
          >
            <span className="mobile-nav-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </span>
            <span>Features</span>
          </button>

          <NavLink
            to="/learn"
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="mobile-nav-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </span>
            <span>Learn</span>
          </NavLink>

          <NavLink
            to={signedIn ? "/dashboard" : "/login"}
            end
            className="mobile-nav-link"
            onClick={() => setMobileMenuOpen(false)}
          >
            <span className="mobile-nav-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </span>
            <span>User Dashboard</span>
          </NavLink>
        </div>
      </div>

      {/* Main Content Area */}
      <main className={`content ${isLandingPage ? "content-full" : ""}`}>
        <Outlet />
      </main>

      {/* Standalone footer for non-landing pages */}
      {!isLandingPage && (
        <footer className="footer">
          <span>Healthy Skin. Happier You.</span>
          <span>•</span>
          <span>DermAI AI-assisted preliminary screening • Not a standalone medical diagnosis</span>
        </footer>
      )}
    </div>
  );
}
