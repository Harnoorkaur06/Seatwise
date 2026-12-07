import React from "react";
import { Link } from "react-router-dom";

export default function PortalPage() {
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
        <div className="brand-tagline">
          Smart Examination Seating &amp; Conflict Resolution Platform — automated constraint-based seat allocation for universities and colleges.
        </div>

        <div className="auth-feature-list">
          <div className="auth-feature">
            <div className="feature-icon">⚙</div>
            <div className="feature-text">
              <strong>Constraint-Based Algorithm</strong>
              Automatically ensures same-subject students are never seated adjacent across left, right, front, and back.
            </div>
          </div>
          <div className="auth-feature">
            <div className="feature-icon">🏫</div>
            <div className="feature-text">
              <strong>Multi-Room Automated Overflow</strong>
              Dynamically distributes students across lecture halls when rooms reach capacity.
            </div>
          </div>
          <div className="auth-feature">
            <div className="feature-icon">⚠</div>
            <div className="feature-text">
              <strong>Real-Time Collision Detection</strong>
              Flags constraint violations instantly and provides smart alternative seat suggestions.
            </div>
          </div>
        </div>
      </div>

      <div className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-brand-name">
            <div className="brand-mark" style={{ width: 28, height: 28, fontSize: 13, borderRadius: 7 }}>
              S
            </div>
            <strong>SEAT</strong>WISE PORTAL
          </div>
          <div className="auth-title">Welcome to SEATWISE</div>
          <div className="auth-subtitle">Select your access portal to continue.</div>

          <Link to="/login" className="btn btn-primary btn-block btn-lg" style={{ marginBottom: 16 }}>
            Student Login
          </Link>

          <div className="auth-divider">ADMINISTRATION</div>
          <Link to="/admin-login" className="btn btn-outline btn-block btn-lg">
            Administrator Console Login
          </Link>

          <div
            className="auth-footer-link"
            style={{
              marginTop: 28,
              padding: 12,
              borderRadius: "var(--radius-sm)",
              background: "rgba(154,59,185,0.06)",
              border: "1px solid rgba(154,59,185,0.12)",
              textAlign: "left",
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            📌 <strong>Demo Student Login:</strong>
            <br />• Email: <strong>harnoor@student.com</strong> · Roll: <strong>2410992925</strong>
            <br />• Email: <strong>rahul@student.com</strong> · Roll: <strong>2410992101</strong>
            <br />• Password: <strong>student123</strong>
          </div>
          <div className="auth-footer-link" style={{ marginTop: 16 }}>
            <Link to="/">← Back to Homepage</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
