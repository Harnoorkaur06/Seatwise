import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Auth } from "../lib/auth.js";

export default function SetupPasswordPage() {
  const { isStudent, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [alert, setAlert] = useState({ show: false, type: "error", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isStudent) navigate("/user-dashboard", { replace: true });
    else if (isAdmin) navigate("/admin-dashboard", { replace: true });
  }, [isStudent, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ show: false, type: "error", message: "" });
    setSubmitting(true);
    const result = await Auth.setupPassword({
      identifier: identifier.trim(),
      newPassword,
      confirmPassword,
    });
    setSubmitting(false);

    if (!result.ok) {
      setAlert({ show: true, type: "error", message: result.message });
      return;
    }
    setAlert({ show: true, type: "success", message: result.message });
    setTimeout(() => navigate("/login"), 1200);
  };

  return (
    <div className="auth-shell">
      <div className="auth-visual">
        <div className="auth-visual-orb" />
        <div className="brand-wrap">
          <div className="brand-mark">S</div>
          <div className="brand-name">
            <strong>SEAT</strong>
            <span>WISE</span>
          </div>
        </div>
        <div className="brand-tagline">Smart Examination Seating &amp; Conflict Resolution Platform</div>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <div className="feature-icon">🔒</div>
            <div className="feature-text">
              <strong>University-Controlled System</strong>
              Students must be registered by the university administrator before setting up a password.
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-brand-name">
            <div className="brand-mark" style={{ width: 26, height: 26, fontSize: 12, borderRadius: 6 }}>
              S
            </div>
            STUDENT PORTAL
          </div>
          <div className="auth-title">Set Up Your Password</div>
          <div className="auth-subtitle">
            First time logging in? Enter your Email OR Roll Number to create your password.
          </div>

          {alert.show && <div className={`auth-alert ${alert.type} show`}>{alert.message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="identifier">
                Email OR University Roll Number *
              </label>
              <input
                className="form-input"
                id="identifier"
                placeholder="e.g. rahul@student.com or 23CSE101"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="newPassword">
                New Password (minimum 6 characters) *
              </label>
              <input
                className="form-input"
                type="password"
                id="newPassword"
                placeholder="••••••••"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirmPassword">
                Confirm Password *
              </label>
              <input
                className="form-input"
                type="password"
                id="confirmPassword"
                placeholder="••••••••"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              style={{ marginTop: 16 }}
              disabled={submitting}
            >
              {submitting ? "Setting Password..." : "Set Password"}
            </button>
          </form>

          <div className="auth-footer-link" style={{ marginTop: 20, textAlign: "center" }}>
            Already established your password? <Link to="/login">Sign In Here</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
