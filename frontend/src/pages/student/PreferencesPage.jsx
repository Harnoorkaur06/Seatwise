import React from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import { useSettings } from "../../context/SettingsContext.jsx";

const ACCENT_COLORS = [
  { key: "purple", label: "Purple", hex: "#9a3bb9" },
  { key: "indigo", label: "Indigo", hex: "#6366f1" },
  { key: "emerald", label: "Emerald", hex: "#10b981" },
  { key: "orange", label: "Orange", hex: "#f97316" },
  { key: "rose", label: "Rose", hex: "#ec4899" },
];

export default function PreferencesPage() {
  const { settings, setTheme, setSidebarCollapsed, setAccentColor } = useSettings();

  return (
    <StudentLayout title="Portal Preferences" showNotifications>
      <div className="card" style={{ maxWidth: 560 }}>
        <div className="flex-between mb-14">
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>
              Theme &amp; Display Settings
            </div>
            <div className="card-subtitle" style={{ marginBottom: 0 }}>
              Customize your student workspace appearance
            </div>
          </div>
          <Link to="/profile" className="btn btn-outline btn-sm">
            ← Back to Profile
          </Link>
        </div>

        <div className="form-group">
          <label className="form-label">Color Theme</label>
          <div className="flex-gap">
            <button
              type="button"
              className={`btn btn-sm ${settings.theme === "light" ? "btn-primary" : "btn-outline"}`}
              onClick={() => setTheme("light")}
            >
              ☀ Light Mode
            </button>
            <button
              type="button"
              className={`btn btn-sm ${settings.theme === "dark" ? "btn-primary" : "btn-outline"}`}
              onClick={() => setTheme("dark")}
            >
              🌙 Dark Mode
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Accent Color</label>
          <div className="flex-gap" style={{ flexWrap: "wrap" }}>
            {ACCENT_COLORS.map((c) => (
              <button
                key={c.key}
                type="button"
                className={`color-swatch ${settings.accentColor === c.key ? "selected" : ""}`}
                style={{
                  background: c.hex,
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: settings.accentColor === c.key ? "3px solid var(--ink)" : "2px solid transparent",
                  cursor: "pointer",
                }}
                title={c.label}
                onClick={() => setAccentColor(c.key)}
              />
            ))}
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={settings.sidebarCollapsed}
              onChange={(e) => setSidebarCollapsed(e.target.checked)}
            />
            <span className="text-sm" style={{ fontWeight: 600 }}>
              Compact / Collapsed Sidebar
            </span>
          </label>
        </div>
      </div>
    </StudentLayout>
  );
}
