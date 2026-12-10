import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useSettings } from "../context/SettingsContext.jsx";
import UserMenu from "./UserMenu.jsx";
import { showToast } from "../lib/utils.js";

const ADMIN_NAV = [
  { to: "/admin-dashboard", icon: "🏠", label: "Dashboard" },
  { to: "/manage-exams", icon: "📘", label: "Exams" },
  { to: "/students", icon: "🎓", label: "Students" },
  { to: "/rooms", icon: "🏫", label: "Rooms" },
  { to: "/generate-seating", icon: "⚙", label: "Generate Seating" },
  { to: "/seating-plan", icon: "🗺", label: "Seating Plan" },
  { to: "/conflicts", icon: "⚠", label: "Conflicts" },
  { to: "/complaints", icon: "📩", label: "Complaints" },
  { to: "/settings", icon: "⚙", label: "Settings" },
];

export default function AdminLayout({ title, children }) {
  const { logout } = useAuth();
  const { settings, setSidebarCollapsed } = useSettings();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showToast("You have been logged out.", "info");
    navigate("/portal");
  };

  return (
    <>
      <div className="dashboard-bg" aria-hidden="true">
        <div className="blob-1" />
        <div className="blob-2" />
      </div>

      <div className="app-shell">
        <aside className="sidebar">
          <div className="sidebar-brand">
            <button
              type="button"
              className="brand-mark"
              onClick={() => setSidebarCollapsed(!settings.sidebarCollapsed)}
              title={settings.sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-label={settings.sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              aria-expanded={!settings.sidebarCollapsed}
            >
              S
            </button>
            <div className="brand-copy">
              <div className="brand-name">
                <strong>SEAT</strong>
                <span>WISE</span>
              </div>
              <div className="brand-tagline">Admin Console</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {ADMIN_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => (isActive ? "active" : "")}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="sidebar-footer">
            <button type="button" onClick={handleLogout}>
              <span className="nav-icon">↩</span>
              <span className="nav-label">Logout</span>
            </button>
          </div>
        </aside>

        <div className="main-area">
          <header className="topbar">
            <h1>{title}</h1>
            <div className="topbar-right">
              <UserMenu fallbackName="Administrator" />
            </div>
          </header>

          <main className="page-content">{children}</main>
        </div>
      </div>
    </>
  );
}
