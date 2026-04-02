import React, { useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  NavLink,
} from "react-router-dom";
import "./App.css";
import { Icon } from "./components/Icon/Icon";
import { AuthPage } from "./components/Auth/AuthPage";
import { UploadPage } from "./components/Upload/UploadPage";
import { Dashboard } from "./components/Dashboard/Dashboard";
import { ProfilePage } from "./components/Profile/ProfilePage";
import { Viewer } from "./components/Viewer/Viewer";
import { authService } from "./services/authService";
import { AdminDashboard } from "./components/Profile/AdminAnalytics";

export default function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user] = useState({
    name: "Maria Demo",
    email: "maria@test.com",
    role: "admin",
  });
  const isAdmin = user.role === "admin";
  const handleAuthSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const handleLogout = () => {
    authService.logout();
    localStorage.removeItem("token");
    setToken(null);
  };

  if (!token) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <Router>
      <div className="app-container">
        <nav className="navbar">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <Icon type="box" />
            <span style={{ fontWeight: "bold", fontSize: "1.2rem" }}>
              MESH<span style={{ color: "#3b82f6" }}>OPT</span>
            </span>
          </div>

          <div className="nav-links">
            {isAdmin && (
              <NavLink 
                to="/admin" 
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                Admin
              </NavLink>
            )}
            <NavLink
              to="/upload"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              Upload
            </NavLink>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => (isActive ? "active" : "")}
            >
              Assets
            </NavLink>
            <NavLink to="/profile" className="profile-pill">
              <Icon type="user-circle" /> {user.name[0]}
            </NavLink>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        </nav>

        <main className="content">
          <Routes>
            <Route path="/" element={<Navigate to="/upload" />} />

            <Route
              path="/upload"
              element={
                <UploadPage
                  token={token}
                  onUploadSuccess={() => (window.location.href = "/dashboard")}
                />
              }
            />

            <Route path="/dashboard" element={<Dashboard token={token} />} />

            <Route
              path="/profile"
              element={<ProfilePage user={user} token={token} />}
            />

            <Route path="/viewer/:taskUuid" element={<Viewer />} />
            <Route
              path="/admin"
              element={
                isAdmin? (
                  <AdminDashboard token={token} />
                ) : (
                  <Navigate to="/upload" />
                )
              }
            />
          </Routes>
        </main>
      </div>
    </Router>
  );
}
