import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminLoginPage() {
  const { isAdmin, loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [alert, setAlert] = useState({ show: false, type: "error", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdmin) navigate("/admin-dashboard", { replace: true });
  }, [isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ show: false, type: "error", message: "" });
    setSubmitting(true);
    const result = await loginAdmin({ username: username.trim(), password });
    setSubmitting(false);

    if (!result.ok) {
      setAlert({ show: true, type: "error", message: result.message });
      return;
    }
    setAlert({ show: true, type: "success", message: result.message });
    setTimeout(() => navigate("/admin-dashboard"), 350);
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
        <div className="brand-tagline">University Seating Management &amp; Administration Console</div>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <div className="feature-icon">🛠</div>
            <div className="feature-text">
              <strong>Full Examination Control</strong>
              Manage student rosters, lecture halls, time slots and execute automated seating generation.
            </div>
          </div>
          <div className="auth-feature">
            <div className="feature-icon">📊</div>
            <div className="feature-text">
              <strong>Real-Time Conflict Monitoring</strong>
              Instantly detect adjacent same-subject violations with smart resolution suggestions.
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
            ADMIN CONSOLE
          </div>
          <div className="auth-title">Administrator Login</div>
          <div className="auth-subtitle">Restricted access — university administration only.</div>

          <div className="admin-note">
            🔑 <strong>Evaluation Demo Credentials:</strong>
            <br />
            Username: <strong>admin</strong> &nbsp;·&nbsp; Password: <strong>seatwise@admin123</strong>
          </div>

          {alert.show && <div className={`auth-alert ${alert.type} show`}>{alert.message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="username">
                Admin Username
              </label>
              <input
                className="form-input"
                type="text"
                id="username"
                placeholder="admin"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="password">
                Admin Password
              </label>
              <input
                className="form-input"
                type="password"
                id="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button
              type="submit"
              className="btn btn-primary btn-block btn-lg"
              style={{ marginTop: 10 }}
              disabled={submitting}
            >
              {submitting ? "Logging in..." : "Login as Administrator"}
            </button>
          </form>

          <div className="auth-footer-link">
            Not an admin? <Link to="/login">Student login portal</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
