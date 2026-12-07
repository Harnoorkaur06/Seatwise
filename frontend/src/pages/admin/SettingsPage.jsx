import React, { useState } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import { useSettings } from "../../context/SettingsContext.jsx";
import { STORAGE } from "../../lib/storage.js";
import API from "../../lib/api.js";
import { showToast } from "../../lib/utils.js";

const ACCENT_COLORS = [
  { key: "purple", label: "Purple", hex: "#9a3bb9" },
  { key: "indigo", label: "Indigo", hex: "#6366f1" },
  { key: "emerald", label: "Emerald", hex: "#10b981" },
  { key: "orange", label: "Orange", hex: "#f97316" },
  { key: "rose", label: "Rose", hex: "#ec4899" },
];

export default function SettingsPage() {
  const { settings, setTheme, setSidebarCollapsed, setAccentColor, updateSettings } = useSettings();
  const [migrating, setMigrating] = useState(false);
  const [purging, setPurging] = useState(false);
  const [confirmPurge, setConfirmPurge] = useState(false);

  const handleToggle = (key, value) => {
    updateSettings({ [key]: value });
    showToast("Setting updated.", "info");
  };

  const handleMigrate = async () => {
    setMigrating(true);
    const res = await STORAGE.migrateBrowserDataToMongoDB();
    setMigrating(false);
    if (res.ok) {
      showToast(res.message || "Browser data migrated to MongoDB successfully.", "success");
    } else {
      showToast(res.message || "Migration failed.", "error");
    }
  };

  const handleSeed = async () => {
    const res = await API.system.seed();
    if (res.ok) {
      await STORAGE.sync();
      showToast(res.message || "Baseline data seeded.", "success");
    } else {
      showToast(res.message || "Seed failed.", "error");
    }
  };

  const handlePurge = async () => {
    setPurging(true);
    STORAGE.clearAll();
    setPurging(false);
    setConfirmPurge(false);
    showToast("Generated seating plans and activity logs cleared.", "warning");
  };

  return (
    <AdminLayout title="Platform Settings & Preferences">
      <div className="two-col mb-20">
        {/* Appearance & Theme */}
        <div className="card">
          <div className="card-title">Appearance &amp; Theme</div>
          <div className="card-subtitle">Customize dark/light mode, sidebar layout, and accent palette</div>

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
            <label className="form-label">Accent Palette</label>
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

        {/* Seating Algorithm Defaults */}
        <div className="card">
          <div className="card-title">Algorithm &amp; Room Defaults</div>
          <div className="card-subtitle">Configure 4-way adjacency constraints and default hall matrix</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
            <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={settings.algoLr}
                onChange={(e) => handleToggle("algoLr", e.target.checked)}
              />
              <span className="text-sm">Enforce Left / Right Adjacency Rule</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={settings.algoFb}
                onChange={(e) => handleToggle("algoFb", e.target.checked)}
              />
              <span className="text-sm">Enforce Front / Back Adjacency Rule</span>
            </label>
            <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={settings.algoOverflow}
                onChange={(e) => handleToggle("algoOverflow", e.target.checked)}
              />
              <span className="text-sm">Automated Multi-Hall Overflow Balancing</span>
            </label>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Default Rows</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max="20"
                value={settings.defRows}
                onChange={(e) => updateSettings({ defRows: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Default Columns</label>
              <input
                className="form-input"
                type="number"
                min="1"
                max="30"
                value={settings.defCols}
                onChange={(e) => updateSettings({ defCols: e.target.value })}
              />
            </div>
          </div>
        </div>
      </div>

      {/* MongoDB Database Operations & Danger Zone */}
      <div className="card">
        <div className="card-title">MongoDB Persistence &amp; Data Controls</div>
        <div className="card-subtitle">Synchronize browser cache, seed baseline halls, or reset generated plans</div>

        <div className="flex-gap" style={{ flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" disabled={migrating} onClick={handleMigrate}>
            {migrating ? "Migrating..." : "⬆ Sync Browser Data to MongoDB"}
          </button>
          <button type="button" className="btn btn-outline" onClick={handleSeed}>
            🌱 Seed Baseline Data
          </button>
          <button type="button" className="btn btn-danger" onClick={() => setConfirmPurge(true)}>
            🗑 Purge Seating Plans &amp; Logs
          </button>
        </div>
      </div>

      {confirmPurge && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmPurge(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Confirm Data Purge</h3>
              <button type="button" className="modal-close" onClick={() => setConfirmPurge(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p className="text-dim text-sm">
                This will clear all generated seating plans and activity logs from the current workspace. Continue?
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmPurge(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" disabled={purging} onClick={handlePurge}>
                {purging ? "Purging..." : "Yes, Purge Data"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
