import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";
import Layout from "./components/Layout.jsx";
import CaseDetailPage from "./pages/CaseDetailPage.jsx";
import HistoryPage from "./pages/HistoryPage.jsx";
import LandingPage from "./pages/LandingPage.jsx";
import LearnPage from "./pages/LearnPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import ScanPage from "./pages/ScanPage.jsx";

export default function App() {
  const { status } = useAuth();
  const signedIn = status === "authenticated";

  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public landing and auth routes */}
        <Route path="/" element={signedIn ? <Navigate to="/dashboard" replace /> : <LandingPage />} />
        <Route path="/landing" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Authenticated application routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<ProfilePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/cases" element={<HistoryPage />} />
          <Route path="/cases/new" element={<ScanPage />} />
          <Route path="/cases/:caseId" element={<CaseDetailPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        {/* 404 catch-all */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
