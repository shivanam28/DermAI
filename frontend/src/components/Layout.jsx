import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";

export default function Layout() {
  const { status, user, logout } = useAuth();
  const navigate = useNavigate();
  const signedIn = status === "authenticated";

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const initial = user?.email ? user.email.charAt(0).toUpperCase() : "U";

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          <svg className="brand-icon" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C10.5 5 7.5 8 4 9C7.5 10 10.5 13 12 16C13.5 13 16.5 10 20 9C16.5 8 13.5 5 12 2Z" opacity="0.4" />
            <path d="M12 7C10.8 9.5 8.5 12 5.5 12.8C8.5 13.6 10.8 16.1 12 18.6C13.2 16.1 15.5 13.6 18.5 12.8C15.5 12 13.2 9.5 12 7Z" />
            <path d="M12 14C11.5 15.5 10.2 17 8.5 17.5C10.2 18 11.5 19.5 12 21C12.5 19.5 13.8 18 15.5 17.5C13.8 17 12.5 15.5 12 14Z" opacity="0.7" />
          </svg>
          DermAI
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

        {signedIn && user && (
          <div className="userbox">
            <Link to="/profile" className="user-avatar-btn" title="View Profile">
              <div className="avatar">{initial}</div>
              <span className="muted small" style={{ fontWeight: 600 }}>{user.email.split("@")[0]}</span>
            </Link>
          </div>
        )}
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
