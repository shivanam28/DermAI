import { useEffect, useState, useRef, useMemo } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import * as api from "../api/client.js";
import UserAvatar from "../components/UserAvatar.jsx";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { getDiseaseDetails } from "../utils/diseaseInfo.js";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const fileInputRef = useRef(null);

  // Active navigation tab inside Dashboard / Profile view
  const tabParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState(() => {
    if (tabParam && ["dashboard", "reports", "settings", "about"].includes(tabParam)) {
      return tabParam;
    }
    return "dashboard";
  });

  // Sync state if URL query param changes
  useEffect(() => {
    if (tabParam && ["dashboard", "reports", "settings", "about"].includes(tabParam)) {
      setActiveTab(tabParam);
    } else if (!tabParam) {
      setActiveTab("dashboard");
    }
  }, [tabParam]);

  function handleTabChange(tab) {
    setActiveTab(tab);
    setSearchParams({ tab });
  }

  // User database scan cases & stats
  const [cases, setCases] = useState([]);
  const [casePredictions, setCasePredictions] = useState({});
  const [caseThumbnails, setCaseThumbnails] = useState({});
  const [isLoadingCases, setIsLoadingCases] = useState(true);
  const [casesError, setCasesError] = useState(null);

  // Saved Reports state
  const [userReports, setUserReports] = useState([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportsError, setReportsError] = useState(null);
  const [reportSearchQuery, setReportSearchQuery] = useState("");

  // Profile preferences (stored per user ID)
  const defaultDisplayName = user?.email
    ? user.email.split("@")[0].replace(/[._-]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Shivani";

  const storageKey = user?.user_id ? `dermai_profile_${user.user_id}` : "dermai_profile_default";

  const [profileData, setProfileData] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback
    }
    return {
      fullName: defaultDisplayName,
      phone: "+91 98765 43210",
      skinType: "Fitzpatrick Type III (Medium)",
      avatarType: "female", // "female" | "doctor" | "custom"
      customAvatarUrl: null,
      notificationsEnabled: true,
    };
  });

  const [editForm, setEditForm] = useState(profileData);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [savedReportsCount, setSavedReportsCount] = useState(null);

  // Fetch real user cases and saved reports from database
  useEffect(() => {
    let cancelled = false;
    setIsLoadingCases(true);
    setIsLoadingReports(true);
    setCasesError(null);
    setReportsError(null);

    // Fetch saved reports from database
    api
      .listUserReports()
      .then((reps) => {
        if (!cancelled && reps) {
          setUserReports(reps);
          setSavedReportsCount(reps.length);
        }
      })
      .catch((err) => {
        if (!cancelled) setReportsError(err);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingReports(false);
      });

    api
      .listCases({ limit: 50 })
      .then(async (userCases) => {
        if (cancelled) return;
        setCases(userCases || []);

        // Load predictions and thumbnails for the top 5 recent cases
        const topCases = (userCases || []).slice(0, 5);
        for (const c of topCases) {
          // Fetch prediction
          api
            .listCasePredictions(c.case_id)
            .then((preds) => {
              if (!cancelled && preds && preds.length > 0) {
                setCasePredictions((prev) => ({ ...prev, [c.case_id]: preds[0] }));
              }
            })
            .catch(() => {});

          // Fetch thumbnail
          const firstImg = c.images?.[0];
          if (firstImg) {
            api
              .fetchImageBlob(c.case_id, firstImg.image_id)
              .then((blob) => {
                if (!cancelled) {
                  const url = URL.createObjectURL(blob);
                  setCaseThumbnails((prev) => ({ ...prev, [c.case_id]: url }));
                }
              })
              .catch(() => {});
          }
        }
      })
      .catch((err) => {
        if (!cancelled) setCasesError(err);
      })
      .finally(() => {
        if (!cancelled) setIsLoadingCases(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  // Profile save
  function handleSaveProfile(e) {
    e.preventDefault();
    setProfileData(editForm);
    try {
      localStorage.setItem(storageKey, JSON.stringify(editForm));
      window.dispatchEvent(new Event("dermai_profile_updated"));
    } catch {
      // Storage unavailable
    }
    window.alert("Profile changes saved successfully!");
  }

  // Avatar upload handler
  function handleAvatarFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      window.alert("Please upload a valid image file (PNG, JPG, JPEG).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      const updated = {
        ...editForm,
        avatarType: "custom",
        customAvatarUrl: result,
      };
      setEditForm(updated);
      setProfileData(updated);
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
        window.dispatchEvent(new Event("dermai_profile_updated"));
      } catch {
        // Fallback
      }
      window.alert("Profile picture uploaded and updated successfully!");
    };
    reader.readAsDataURL(file);
  }

  // Change password submission
  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(false);

    if (newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      window.alert("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      window.alert("New passwords do not match.");
      return;
    }

    setPasswordLoading(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      setPasswordSuccess(true);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      window.alert("Password updated successfully!");
    } catch (err) {
      const errMsg = err.message || "Failed to change password. Check your current password.";
      setPasswordError(errMsg);
      window.alert("Password update failed: " + errMsg);
    } finally {
      setPasswordLoading(false);
    }
  }

  // Delete saved clinical report
  async function handleDeleteReport(reportId) {
    const confirmed = window.confirm("Are you sure you want to delete this saved clinical report?");
    if (!confirmed) return;
    try {
      await api.deleteReport(reportId);
      setUserReports((prev) => prev.filter((r) => r.id !== reportId));
      setSavedReportsCount((prev) => Math.max(0, (prev || 1) - 1));
      window.alert("Report deleted successfully.");
    } catch (err) {
      if (err.status === 404 || err.message?.includes("not found")) {
        setUserReports((prev) => prev.filter((r) => r.id !== reportId));
        setSavedReportsCount((prev) => Math.max(0, (prev || 1) - 1));
        window.alert("Report deleted successfully.");
        return;
      }
      window.alert("Failed to delete report: " + (err.message || "Please try again."));
    }
  }

  // Filter saved reports by search query
  const filteredReports = useMemo(() => {
    if (!reportSearchQuery.trim()) return userReports;
    const q = reportSearchQuery.toLowerCase().trim();
    return userReports.filter((r) => {
      const titleMatch = r.title?.toLowerCase().includes(q);
      const topPredMatch = r.summary_json?.top_predictions?.some((p) => p.class_name?.toLowerCase().includes(q));
      const caseMatch = r.case_id?.toLowerCase().includes(q);
      const dateMatch = new Date(r.created_at).toLocaleDateString().toLowerCase().includes(q);
      return titleMatch || topPredMatch || caseMatch || dateMatch;
    });
  }, [userReports, reportSearchQuery]);

  // Calculate real metrics from database
  const totalScans = cases.length;
  const completedScans = cases.filter((c) => c.status === "completed" || c.images?.length > 0).length;
  const lastScanDate = cases.length > 0
    ? new Date(cases[0].created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "No scans yet";

  const recentScansList = cases.slice(0, 4);

  return (
    <div className="dash-container">
      {/* Mobile Top Navigation Tabs (Visible on mobile/tablet <= 768px) */}
      <div className="dash-mobile-tabs">
        <button
          type="button"
          className={`dash-mobile-tab-btn ${activeTab === "dashboard" ? "active" : ""}`}
          onClick={() => handleTabChange("dashboard")}
        >
          Dashboard
        </button>
        <button
          type="button"
          className={`dash-mobile-tab-btn ${activeTab === "reports" ? "active" : ""}`}
          onClick={() => handleTabChange("reports")}
        >
          Reports {savedReportsCount !== null && `(${savedReportsCount})`}
        </button>
        <button
          type="button"
          className={`dash-mobile-tab-btn ${activeTab === "settings" ? "active" : ""}`}
          onClick={() => handleTabChange("settings")}
        >
          Settings
        </button>
        <button
          type="button"
          className={`dash-mobile-tab-btn ${activeTab === "about" ? "active" : ""}`}
          onClick={() => handleTabChange("about")}
        >
          About
        </button>
      </div>

      {/* =========================================================================
          1. SIDEBAR NAVIGATION (Desktop)
          ========================================================================= */}
      <aside className="dash-sidebar">
        <div className="dash-sidebar-header">
          <Link to="/" className="sidebar-brand-link">
            <img src="/dermai-logo.png" alt="DermAI" className="sidebar-logo-img" />
          </Link>
        </div>

        <nav className="dash-sidebar-nav">
          <button
            type="button"
            className={`dash-nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => handleTabChange("dashboard")}
          >
            <span className="dash-nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </span>
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`dash-nav-item ${activeTab === "reports" ? "active" : ""}`}
            onClick={() => handleTabChange("reports")}
          >
            <span className="dash-nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </span>
            <span>Saved Reports</span>
            {savedReportsCount > 0 && <span className="dash-nav-badge">{savedReportsCount}</span>}
          </button>

          <Link to="/history" className="dash-nav-item">
            <span className="dash-nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </span>
            <span>Scan History</span>
          </Link>

          <Link to="/learn" className="dash-nav-item">
            <span className="dash-nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </span>
            <span>Learn</span>
          </Link>

          <button
            type="button"
            className={`dash-nav-item ${activeTab === "settings" ? "active" : ""}`}
            onClick={() => handleTabChange("settings")}
          >
            <span className="dash-nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </span>
            <span>Settings</span>
          </button>

          <button
            type="button"
            className={`dash-nav-item ${activeTab === "about" ? "active" : ""}`}
            onClick={() => handleTabChange("about")}
          >
            <span className="dash-nav-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </span>
            <span>About</span>
          </button>
        </nav>

        {/* Sidebar Footer Logout */}
        <div className="dash-sidebar-footer">
          <button type="button" className="sidebar-logout-btn" onClick={handleLogout} title="Log out">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* =========================================================================
          2. MAIN CONTENT AREA
          ========================================================================= */}
      <main className="dash-main">
        {/* Top Header with Greeting & Avatar */}
        <div className="dash-header">
          <div className="dash-greeting-box">
            <h1 className="dash-greeting-title">
              Hello, {profileData.fullName || "Shivani"}!
            </h1>
            <p className="dash-greeting-sub">Here is your skin health overview</p>
          </div>

          <div className="dash-header-right">
            <Link to="/scan" className="btn btn-primary dash-new-scan-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                <circle cx="12" cy="13" r="4" />
              </svg>
              <span>Scan Skin</span>
            </Link>

            <button
              type="button"
              className="dash-header-avatar-btn"
              onClick={() => handleTabChange("settings")}
              title="Edit Profile Settings"
            >
              <UserAvatar
                avatarUrl={profileData.customAvatarUrl}
                avatarType={profileData.avatarType}
                size="md"
              />
            </button>
          </div>
        </div>

        {/* TAB 1: DASHBOARD OVERVIEW */}
        {activeTab === "dashboard" && (
          <div className="dash-content-body">
            {/* 3 Summary Cards Row */}
            <div className="dash-summary-grid">
              {/* Total Scans Card */}
              <div className="dash-summary-card">
                <div className="summary-icon-box lavender">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                </div>
                <div className="summary-text-box">
                  <div className="summary-label">Total Scans</div>
                  <div className="summary-val">{isLoadingCases ? "..." : totalScans}</div>
                </div>
              </div>

              {/* Last Scan Card */}
              <div className="dash-summary-card">
                <div className="summary-icon-box purple">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div className="summary-text-box">
                  <div className="summary-label">Last Scan</div>
                  <div className="summary-val text-sm">{isLoadingCases ? "..." : lastScanDate}</div>
                </div>
              </div>

              {/* Saved Reports Card */}
              <div
                className="dash-summary-card clickable"
                onClick={() => handleTabChange("reports")}
                role="button"
                tabIndex={0}
                title="Click to view saved clinical reports"
              >
                <div className="summary-icon-box green">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div className="summary-text-box">
                  <div className="summary-label">Saved Reports</div>
                  <div className="summary-val">
                    {isLoadingCases
                      ? "..."
                      : savedReportsCount !== null
                      ? savedReportsCount
                      : completedScans}
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Scans Section */}
            <div className="dash-section-card">
              <div className="dash-section-header">
                <div>
                  <h2 className="dash-section-title">Your Recent Scans</h2>
                  <p className="dash-section-sub">Latest skin lesion assessments and analysis reports</p>
                </div>
                <Link to="/history" className="dash-view-all-link">
                  View All →
                </Link>
              </div>

              {casesError && <ErrorBanner error={casesError} title="Could not load recent scans" />}

              {isLoadingCases ? (
                <div className="dash-scans-loading">
                  <div className="analysis-spinner-ring" />
                  <p className="muted small">Loading your recent clinical assessments...</p>
                </div>
              ) : recentScansList.length > 0 ? (
                <div className="dash-recent-scans-list">
                  {recentScansList.map((c) => {
                    const pred = casePredictions[c.case_id];
                    const thumb = caseThumbnails[c.case_id];
                    const disease = pred ? getDiseaseDetails(pred.predicted_class) : null;
                    const confPct = pred ? ((pred.confidence || 0) * 100).toFixed(0) : null;
                    const scanDate = new Date(c.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });

                    return (
                      <div key={c.case_id} className="dash-scan-item-card">
                        <div className="dash-scan-item-left">
                          <div className="dash-scan-thumb-box">
                            {thumb ? (
                              <img src={thumb} alt="Lesion thumbnail" className="dash-scan-thumb" />
                            ) : (
                              <div className="dash-scan-thumb-placeholder">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M6 18h8" />
                                  <path d="M3 22h18" />
                                  <path d="M14 22a7 7 0 1 0-14 0" />
                                  <path d="M9 14h2" />
                                  <path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
                                  <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
                                </svg>
                              </div>
                            )}
                          </div>

                          <div className="dash-scan-item-details">
                            <h3 className="dash-scan-condition-title">
                              {disease ? disease.name : c.status === "completed" ? "Analyzed Lesion" : "Uploaded Scan"}
                            </h3>
                            <div className="dash-scan-meta-row">
                              <span className="dash-scan-date">
                                Date: {scanDate}
                              </span>
                              <span className="dash-scan-id">
                                ID: DA-{c.case_id.slice(0, 6).toUpperCase()}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="dash-scan-item-right">
                          {confPct && (
                            <span className="badge badge-success dash-scan-conf-badge">
                              {confPct}% Confidence
                            </span>
                          )}
                          <Link to={`/cases/${c.case_id}`} className="btn btn-secondary btn-sm dash-view-btn">
                            View Report →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="dash-empty-scans">
                  <div className="empty-icon-circle">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                  </div>
                  <h3>No skin scans recorded yet</h3>
                  <p>Capture or upload your first skin image to receive an AI assessment and track your skin health.</p>
                  <Link to="/scan" className="btn btn-primary">
                    Start Your First Scan
                  </Link>
                </div>
              )}
            </div>

            {/* Educational Skin Health Tip Card (Mockup Tile 6 signature element) */}
            <div className="dash-tip-card">
              <div className="dash-tip-left">
                <div className="dash-tip-shield-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <line x1="12" y1="8" x2="12" y2="14" />
                    <line x1="9" y1="11" x2="15" y2="11" />
                  </svg>
                </div>
                <div className="dash-tip-content">
                  <h3 className="dash-tip-title">Take care of your skin!</h3>
                  <p className="dash-tip-text">
                    Use sunscreen with SPF 30+, check regularly for evolving spots using the ABCDE guide, and consult a dermatologist for any suspicious changes.
                  </p>
                  <Link to="/learn" className="dash-tip-link">
                    Explore Skin Health Guides →
                  </Link>
                </div>
              </div>

              {/* Sunscreen Illustration on the right */}
              <div className="dash-tip-art">
                <svg viewBox="0 0 90 90" fill="none" className="tip-art-svg">
                  {/* Sun rays */}
                  <circle cx="70" cy="22" r="10" fill="#FCD34D" opacity="0.9" />
                  <path d="M70 6V9" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  <path d="M70 35V38" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  <path d="M54 22H57" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  <path d="M83 22H86" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  {/* Sunscreen tube */}
                  <g transform="rotate(-12 40 45)">
                    <path d="M28 24H52L48 72H32L28 24Z" fill="#F59E0B" />
                    <path d="M30 18H50V24H30V18Z" fill="#D97706" rx="2" />
                    <rect x="33" y="34" width="14" height="20" rx="3" fill="#FFFFFF" opacity="0.9" />
                    <text x="40" y="46" fill="#D97706" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
                      SPF
                    </text>
                    <text x="40" y="52" fill="#D97706" fontSize="5.5" fontWeight="bold" textAnchor="middle" fontFamily="sans-serif">
                      50+
                    </text>
                  </g>
                  {/* Aloe leaf */}
                  <path d="M12 70C20 60 30 58 38 60C30 70 22 72 12 70Z" fill="#10B981" />
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SAVED CLINICAL REPORTS */}
        {activeTab === "reports" && (
          <div className="dash-settings-container">
            <div className="settings-section-card">
              <div className="dash-reports-header">
                <div>
                  <h2 className="dash-section-title">Saved Clinical Reports</h2>
                  <p className="dash-section-sub">
                    Structured AI analysis records, clinical summaries, and dermatologist visit checklists
                  </p>
                </div>

                <div className="dash-reports-search-box">
                  <span className="search-icon">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                  <input
                    type="text"
                    placeholder="Search saved reports..."
                    value={reportSearchQuery}
                    onChange={(e) => setReportSearchQuery(e.target.value)}
                    className="dash-reports-search-input"
                  />
                  {reportSearchQuery && (
                    <button
                      type="button"
                      className="clear-search-btn"
                      onClick={() => setReportSearchQuery("")}
                      aria-label="Clear report search"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {reportsError && (
                <ErrorBanner error={reportsError} title="Could not load your saved reports." />
              )}

              {isLoadingReports ? (
                <div className="dash-scans-loading">
                  <div className="analysis-spinner-ring" />
                  <p className="muted small">Loading saved reports from database...</p>
                </div>
              ) : filteredReports.length > 0 ? (
                <div className="dash-reports-grid">
                  {filteredReports.map((r) => {
                    const topPred = r.summary_json?.top_predictions?.[0];
                    const disease = topPred ? getDiseaseDetails(topPred.class_name) : null;
                    const conf = topPred?.confidence_pct || (topPred?.probability ? (topPred.probability * 100).toFixed(1) : null);
                    const reportDate = new Date(r.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    });

                    return (
                      <div key={r.id} className="dash-report-item-card">
                        <div className="dash-report-card-top">
                          <div>
                            <span className="dash-report-badge">Saved Clinical Report</span>
                            <h3 className="dash-report-title">{r.title || "Skin Analysis Clinical Report"}</h3>
                            <div className="dash-report-meta">
                              <span>Date: {reportDate}</span>
                              <span>•</span>
                              <span>Case: DA-{r.case_id.slice(0, 6).toUpperCase()}</span>
                              {topPred && (
                                <>
                                  <span>•</span>
                                  <span className="badge badge-success">{conf ? `${conf}%` : ""} {disease?.name || topPred.class_name}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <p className="dash-report-summary-text">
                          {r.explanation_json?.summary || r.explanation_json?.plain_explanation || "Structured medical AI explanation with verified clinical guidance."}
                        </p>

                        <div className="dash-report-actions-row">
                          <div className="dash-report-left-actions">
                            <Link to={`/cases/${r.case_id}`} className="btn btn-primary btn-sm">
                              Open Full Report →
                            </Link>
                            <Link to={`/cases/${r.case_id}`} className="btn btn-secondary btn-sm" title="View printable report">
                              Print / PDF
                            </Link>
                          </div>
                          <button
                            type="button"
                            className="dash-report-delete-btn"
                            onClick={() => handleDeleteReport(r.id)}
                            title="Delete this report"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : userReports.length === 0 ? (
                <div className="dash-empty-scans">
                  <div className="empty-icon-circle">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                  </div>
                  <h3>No saved reports yet</h3>
                  <p>
                    When you analyze skin photos in your cases, click "Save Report" to archive structured clinical summaries here.
                  </p>
                  <Link to="/history" className="btn btn-primary">
                    View Scan History
                  </Link>
                </div>
              ) : (
                <div className="dash-empty-scans">
                  <div className="empty-icon-circle">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </div>
                  <h3>No reports match your search</h3>
                  <p>Try searching with another keyword or lesion name.</p>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setReportSearchQuery("")}
                  >
                    Clear Search
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: PROFILE SETTINGS */}
        {activeTab === "settings" && (
          <div className="dash-settings-container">
            {/* 1. Avatar Update & Profile Photo Card */}
            <div className="settings-section-card">
              <h3 className="settings-section-title">Profile Picture & Avatar</h3>
              <p className="settings-section-sub">Choose a default illustrated avatar or upload your custom profile photo</p>

              <div className="avatar-editor-row">
                <div className="avatar-preview-box">
                  <UserAvatar
                    avatarUrl={editForm.customAvatarUrl}
                    avatarType={editForm.avatarType}
                    size="xl"
                  />
                  <div className="avatar-status-pill">
                    {editForm.customAvatarUrl ? "Custom Photo" : "Default Illustrated"}
                  </div>
                </div>

                <div className="avatar-controls">
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleAvatarFileChange}
                  />

                  <div className="avatar-btn-group">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                      <span>Upload New Photo</span>
                    </button>

                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => {
                        const updated = { ...editForm, avatarType: "female", customAvatarUrl: null };
                        setEditForm(updated);
                        setProfileData(updated);
                        localStorage.setItem(storageKey, JSON.stringify(updated));
                        window.dispatchEvent(new Event("dermai_profile_updated"));
                        window.alert("Avatar set to Default Illustrated Avatar!");
                      }}
                    >
                      Use Illustrated Avatar
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        const updated = { ...editForm, avatarType: "doctor", customAvatarUrl: null };
                        setEditForm(updated);
                        setProfileData(updated);
                        localStorage.setItem(storageKey, JSON.stringify(updated));
                        window.dispatchEvent(new Event("dermai_profile_updated"));
                        window.alert("Avatar set to Clinical Avatar!");
                      }}
                    >
                      Use Clinical Avatar
                    </button>
                  </div>
                  <p className="muted small" style={{ margin: "0.5rem 0 0" }}>
                    Recommended: Square PNG or JPG, max 5MB.
                  </p>
                </div>
              </div>
            </div>

            {/* 2. Editable User Information Form */}
            <div className="settings-section-card">
              <h3 className="settings-section-title">Personal Information</h3>
              <p className="settings-section-sub">Update your personal account details</p>

              <form onSubmit={handleSaveProfile} className="settings-form">
                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      className="input"
                      value={editForm.fullName}
                      onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                      placeholder="e.g. Shivani Singh"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="email">Email Address</label>
                    <input
                      id="email"
                      type="email"
                      className="input"
                      value={user?.email || ""}
                      disabled
                      title="Email is managed via authentication"
                    />
                    <span className="field-hint">✓ Verified Database Account</span>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="field">
                    <label htmlFor="phone">Contact Phone Number</label>
                    <input
                      id="phone"
                      type="text"
                      className="input"
                      value={editForm.phone}
                      onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="skinType">Skin Phototype</label>
                    <select
                      id="skinType"
                      className="input"
                      value={editForm.skinType}
                      onChange={(e) => setEditForm({ ...editForm, skinType: e.target.value })}
                    >
                      <option value="Fitzpatrick Type I (Very Fair / Always burns)">Type I - Very Fair (Always burns)</option>
                      <option value="Fitzpatrick Type II (Fair / Usually burns)">Type II - Fair (Burns easily)</option>
                      <option value="Fitzpatrick Type III (Medium / Sometimes burns)">Type III - Medium (Sometimes burns)</option>
                      <option value="Fitzpatrick Type IV (Olive / Rarely burns)">Type IV - Olive (Rarely burns)</option>
                      <option value="Fitzpatrick Type V (Brown / Very rarely burns)">Type V - Brown (Very rarely burns)</option>
                      <option value="Fitzpatrick Type VI (Dark / Never burns)">Type VI - Deeply Pigmented</option>
                    </select>
                  </div>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="btn btn-primary">
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>

            {/* 3. Account Security & Password Update */}
            <div className="settings-section-card">
              <h3 className="settings-section-title">Change Password</h3>
              <p className="settings-section-sub">Update your password securely in the database</p>

              {passwordSuccess && (
                <div className="alert alert-success" style={{ marginBottom: "1rem" }}>
                  <span>✓</span>
                  <div>Password updated successfully.</div>
                </div>
              )}

              {passwordError && (
                <div className="alert alert-danger" style={{ marginBottom: "1rem" }}>
                  <span>✕</span>
                  <div>{passwordError}</div>
                </div>
              )}

              <form onSubmit={handleChangePassword} className="settings-form">
                <div className="form-grid-3">
                  <div className="field">
                    <label htmlFor="currentPassword">Current Password</label>
                    <input
                      id="currentPassword"
                      type="password"
                      className="input"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="newPassword">New Password</label>
                    <input
                      id="newPassword"
                      type="password"
                      className="input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 chars"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="confirmPassword">Confirm Password</label>
                    <input
                      id="confirmPassword"
                      type="password"
                      className="input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      required
                    />
                  </div>
                </div>

                <div className="settings-form-actions">
                  <button type="submit" className="btn btn-primary" disabled={passwordLoading}>
                    {passwordLoading ? "Updating Password..." : "Update Password"}
                  </button>
                </div>
              </form>
            </div>

            {/* 4. Privacy & Trust Notice */}
            <div className="settings-section-card privacy-card">
              <div className="privacy-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "6px" }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                Privacy & Data Protection
              </div>
              <p>
                Your patient identity, captured skin lesions, and AI report histories are securely linked to your database ID (<code className="code-snippet">{user?.user_id}</code>). DermAI strictly protects your medical data and does not share your private scans.
              </p>
            </div>
          </div>
        )}

        {/* TAB 3: ABOUT DERMAI */}
        {activeTab === "about" && (
          <div className="dash-settings-container">
            <div className="settings-section-card">
              <h3 className="settings-section-title">About DermAI Platform</h3>
              <p className="settings-section-sub">Clinical AI Skin Screening System</p>
              <div className="about-details-list">
                <div className="about-detail-row">
                  <strong>Deep Learning Architecture:</strong>
                  <span>MobileNetV3-Large with PyTorch</span>
                </div>
                <div className="about-detail-row">
                  <strong>Clinical Dataset:</strong>
                  <span>PAD-UFES-20 (Dermatology Center, UFES)</span>
                </div>
                <div className="about-detail-row">
                  <strong>Diagnostic Categories:</strong>
                  <span>Melanoma, Basal Cell, Squamous Cell, Actinic Keratosis, Nevus, Seborrheic Keratosis</span>
                </div>
                <div className="about-detail-row">
                  <strong>Explainability Engine:</strong>
                  <span>Grad-CAM Spatial Saliency Heatmaps</span>
                </div>
                <div className="about-detail-row">
                  <strong>System Version:</strong>
                  <span>v1.0 Production</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
