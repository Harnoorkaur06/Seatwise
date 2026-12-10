import React from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useSettings } from "../context/SettingsContext.jsx";
import { STORAGE } from "../lib/storage.js";
import UserMenu from "./UserMenu.jsx";
import { showToast } from "../lib/utils.js";

const STUDENT_NAV = [
  { to: "/user-dashboard", icon: "🏠", label: "Dashboard" },
  { to: "/my-exams", icon: "📘", label: "My Exams" },
  { to: "/my-seat", icon: "🎫", label: "Admit Card" },
  { to: "/profile", icon: "👤", label: "Profile" },
];

const PROFILE_GROUP = ["/profile", "/update-password", "/complaint", "/preferences"];

export default function StudentLayout({ title, children, showNotifications = false }) {
  const { user, logout } = useAuth();
  const { settings, setSidebarCollapsed } = useSettings();
  const navigate = useNavigate();
  const location = useLocation();

  const unreadCount = user ? STORAGE.getUnreadRepliesCountForStudent(user) : 0;

  const handleLogout = async () => {
    await logout();
    showToast("You have been logged out.", "info");
    navigate("/portal");
  };

  const handleNotificationClick = () => {
    if (user) STORAGE.clearUnreadRepliesForStudent(user);
    navigate("/complaint");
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
              <div className="brand-tagline">Student Portal</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {STUDENT_NAV.map((item) => {
              const isProfileActive =
                item.to === "/profile" &&
                PROFILE_GROUP.some((p) => location.pathname.startsWith(p));
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => (isActive || isProfileActive ? "active" : "")}
                >
                  <span className="nav-icon">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </NavLink>
              );
            })}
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
              {showNotifications && (
                <button
                  type="button"
                  className="notification-bell-btn"
                  title="Notifications — Click to view replies"
                  onClick={handleNotificationClick}
                >
                  <span className="bell-icon">🔔</span>
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                  )}
                </button>
              )}
              <UserMenu fallbackName="Student" />
            </div>
          </header>

          <main className="page-content">{children}</main>
        </div>
      </div>
    </>
  );
}
