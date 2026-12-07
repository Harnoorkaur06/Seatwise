import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Auth } from "../lib/auth.js";

export default function LoginPage() {
  const { isStudent, isAdmin, loginStudent } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [password, setPassword] = useState("");
  const [alert, setAlert] = useState({ show: false, type: "error", message: "" });
  const [submitting, setSubmitting] = useState(false);

  // Setup Password Modal state
  const [setupOpen, setSetupOpen] = useState(false);
  const [setupIdentifier, setSetupIdentifier] = useState("");
  const [setupNewPwd, setSetupNewPwd] = useState("");
  const [setupConfirmPwd, setSetupConfirmPwd] = useState("");
  const [setupAlert, setSetupAlert] = useState({ show: false, type: "error", message: "" });
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  useEffect(() => {
    if (isStudent) navigate("/user-dashboard", { replace: true });
    else if (isAdmin) navigate("/admin-dashboard", { replace: true });
  }, [isStudent, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ show: false, type: "error", message: "" });
    setSubmitting(true);
    const res = await loginStudent({ email, rollNo, password });
    setSubmitting(false);

    if (!res.ok) {
      setAlert({ show: true, type: "error", message: res.message });
      return;
    }
    setAlert({ show: true, type: "success", message: res.message });
    setTimeout(() => navigate("/user-dashboard"), 400);
  };

  const handleSetupSubmit = async (e) => {
    e.preventDefault();
    setSetupAlert({ show: false, type: "error", message: "" });
    setSetupSubmitting(true);
    const res = await Auth.setupPassword({
      identifier: setupIdentifier,
      newPassword: setupNewPwd,
      confirmPassword: setupConfirmPwd,
    });
    setSetupSubmitting(false);

    if (!res.ok) {
      setSetupAlert({ show: true, type: "error", message: res.message });
      return;
    }
    setSetupAlert({ show: true, type: "success", message: res.message });
    setTimeout(() => {
      setSetupOpen(false);
      setSetupIdentifier("");
      setSetupNewPwd("");
      setSetupConfirmPwd("");
      setAlert({ show: true, type: "success", message: "Password configured! You can now sign in." });
    }, 1000);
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
            <div className="feature-icon">🎫</div>
            <div className="feature-text">
              <strong>Official Examination Pass</strong>
              Inspect your assigned examination room, row, seat number, subject, and session timings.
            </div>
          </div>
          <div className="auth-feature">
            <div className="feature-icon">🔒</div>
            <div className="feature-text">
              <strong>University-Controlled System</strong>
              Student accounts are created and verified by the university administrator.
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
          <div className="auth-title">Student Sign In</div>
          <div className="auth-subtitle">Sign in using your Email OR University Roll Number.</div>

          {alert.show && <div className={`auth-alert ${alert.type} show`}>{alert.message}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                Email Address
              </label>
              <input
                className="form-input"
                type="email"
                id="email"
                placeholder="e.g. rahul@student.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                margin: "8px 0",
                fontSize: 11.5,
                fontWeight: 800,
                color: "var(--muted)",
              }}
            >
              <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
              <span>OR</span>
              <div style={{ flex: 1, height: 1, background: "var(--line)" }} />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="rollNo">
                University Roll Number
              </label>
              <input
                className="form-input"
                id="rollNo"
                placeholder="e.g. 2410992101 or 2410992925"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label" htmlFor="password">
                Password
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
              style={{ marginTop: 16 }}
              disabled={submitting}
            >
              {submitting ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <div className="auth-footer-link" style={{ marginTop: 18, textAlign: "center" }}>
            First time here?{" "}
            <a
              href="#setup"
              onClick={(e) => {
                e.preventDefault();
                setSetupOpen(true);
              }}
            >
              Set Up Password
            </a>
          </div>

          <div className="auth-footer-link" style={{ marginTop: 12, textAlign: "center" }}>
            Are you an administrator? <Link to="/admin-login">Admin Login</Link>
          </div>

          <div
            className="auth-footer-link"
            style={{
              marginTop: 20,
              padding: 12,
              borderRadius: "var(--radius-sm)",
              background: "rgba(154,59,185,0.06)",
              border: "1px solid rgba(154,59,185,0.12)",
              fontSize: 12,
              lineHeight: 1.5,
              textAlign: "left",
            }}
          >
            📌 <strong>Sign In Options:</strong>
            <br />• <strong>Option A (Email):</strong> <code>harnoor@student.com</code> or{" "}
            <code>rahul@student.com</code>
            <br />• <strong>Option B (Roll No):</strong> <code>2410992925</code> or{" "}
            <code>2410992101</code>
            <br />• <strong>Password:</strong> <code>student123</code>
            <br />• <strong>First-Time Student:</strong> Click <em>&ldquo;Set Up Password&rdquo;</em> using your
            Email or Roll Number.
          </div>
        </div>
      </div>

      {/* SET UP YOUR PASSWORD MODAL */}
      {setupOpen && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSetupOpen(false);
          }}
        >
          <div className="modal card" style={{ maxWidth: 440 }}>
            <div className="modal-header">
              <div className="modal-title">Set Up Your Password</div>
              <button className="modal-close" type="button" onClick={() => setSetupOpen(false)}>
                ✕
              </button>
            </div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14, lineHeight: 1.4 }}>
              Enter your Email OR University Roll Number to create your password. Account must be created by University
              Admin.
            </div>

            {setupAlert.show && (
              <div className={`auth-alert ${setupAlert.type} show`}>{setupAlert.message}</div>
            )}

            <form onSubmit={handleSetupSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="setup-identifier">
                  Email OR University Roll Number *
                </label>
                <input
                  className="form-input"
                  id="setup-identifier"
                  placeholder="e.g. rahul@student.com or 2410992101"
                  required
                  value={setupIdentifier}
                  onChange={(e) => setSetupIdentifier(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="setup-new-password">
                  New Password (min 6 chars) *
                </label>
                <input
                  className="form-input"
                  type="password"
                  id="setup-new-password"
                  placeholder="••••••••"
                  required
                  value={setupNewPwd}
                  onChange={(e) => setSetupNewPwd(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="setup-confirm-password">
                  Confirm Password *
                </label>
                <input
                  className="form-input"
                  type="password"
                  id="setup-confirm-password"
                  placeholder="••••••••"
                  required
                  value={setupConfirmPwd}
                  onChange={(e) => setSetupConfirmPwd(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSetupOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={setupSubmitting}>
                  {setupSubmitting ? "Saving..." : "Set Password"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
