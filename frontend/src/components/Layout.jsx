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

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/" className="brand">
          DermAI
        </Link>
        {signedIn && (
          <nav>
            <NavLink to="/cases" end>
              My cases
            </NavLink>
            <NavLink to="/cases/new">New case</NavLink>
          </nav>
        )}
        <div className="spacer" />
        {signedIn && user && (
          <div className="userbox">
            <span className="muted">{user.email}</span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Log out
            </button>
          </div>
        )}
      </header>
      <main className="content">
        <Outlet />
      </main>
      <footer className="footer">
        Research and decision-support prototype. Not a medical diagnosis. No AI analysis is performed in this version.
      </footer>
    </div>
  );
}
