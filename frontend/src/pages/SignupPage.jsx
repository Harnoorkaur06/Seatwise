import React from "react";
import { Link } from "react-router-dom";

export default function SignupPage() {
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
        <div className="brand-tagline">University-Controlled Examination System</div>
      </div>

      <div className="auth-panel">
        <div className="auth-panel-inner">
          <div className="auth-brand-name">
            <div className="brand-mark" style={{ width: 26, height: 26, fontSize: 12, borderRadius: 6 }}>
              S
            </div>
            STUDENT PORTAL
          </div>
          <div className="auth-title">Public Registration Disabled</div>
          <div className="auth-subtitle">SEATWISE operates as a university-controlled examination system.</div>

          <div className="auth-alert warning show mb-20" style={{ display: "block", textAlign: "left" }}>
            🔒 <strong>Notice:</strong> Student accounts are created and managed exclusively by the university
            administrator. Public student self-registration is disabled.
          </div>

          <p className="text-sm text-dim mb-20" style={{ lineHeight: 1.6 }}>
            If you are a registered student, please sign in using your <strong>Student Email</strong>,{" "}
            <strong>University Roll Number</strong>, and <strong>Password</strong> provided by your examination
            department.
          </p>

          <Link to="/login" className="btn btn-primary btn-block btn-lg" style={{ marginBottom: 12 }}>
            Go to Student Login →
          </Link>
          <Link to="/portal" className="btn btn-secondary btn-block">
            Back to Portal Choice
          </Link>
        </div>
      </div>
    </div>
  );
}
