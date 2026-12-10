import React, { useState } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import API from "../../lib/api.js";
import { showToast } from "../../lib/utils.js";

export default function UpdatePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [alert, setAlert] = useState({ show: false, type: "error", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ show: false, type: "error", message: "" });

    if (newPassword.length < 6) {
      setAlert({ show: true, type: "error", message: "New password must be at least 6 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setAlert({ show: true, type: "error", message: "New passwords do not match." });
      return;
    }

    setSubmitting(true);
    const res = await API.auth.updatePassword({ currentPassword, newPassword, confirmPassword });
    setSubmitting(false);

    if (!res.ok) {
      setAlert({ show: true, type: "error", message: res.message || "Failed to update password." });
      return;
    }

    setAlert({ show: true, type: "success", message: res.message || "Password updated successfully." });
    showToast("Password updated successfully.", "success");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <StudentLayout title="Security & Password" showNotifications>
      <div className="card" style={{ maxWidth: 520 }}>
        <div className="flex-between mb-14">
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>
              Update Password
            </div>
            <div className="card-subtitle" style={{ marginBottom: 0 }}>
              Keep your candidate account secure
            </div>
          </div>
          <Link to="/profile" className="btn btn-outline btn-sm">
            ← Back to Profile
          </Link>
        </div>

        {alert.show && <div className={`auth-alert ${alert.type} show`}>{alert.message}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Current Password</label>
            <input
              className="form-input"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">New Password (min 6 chars)</label>
            <input
              className="form-input"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Confirm New Password</label>
            <input
              className="form-input"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </StudentLayout>
  );
}
