import React, { useState } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { Students } from "../../lib/students.js";
import { STORAGE } from "../../lib/storage.js";
import { showToast } from "../../lib/utils.js";

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    rollNo: user?.rollNo || "",
    mobile: user?.mobile || "",
    course: user?.course || "",
    semester: user?.semester || "",
    fatherName: user?.fatherName || "",
  });
  const [saving, setSaving] = useState(false);

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = String(ev.target?.result || "");
      const res = await Students.update(user?.id || user?.rollNo, { avatar: dataUrl });
      if (res.ok) {
        STORAGE.setCurrentUser({ ...user, avatar: dataUrl });
        refreshUser();
        showToast("Profile photo updated.", "success");
      } else {
        showToast(res.message || "Failed to update photo.", "error");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await Students.update(user?.id || user?.rollNo, form);
    setSaving(false);
    if (!res.ok) {
      showToast(res.message || "Failed to update profile.", "error");
      return;
    }
    STORAGE.setCurrentUser({ ...user, ...form });
    refreshUser();
    showToast("Profile updated successfully.", "success");
  };

  return (
    <StudentLayout title="Candidate Profile & Settings" showNotifications>
      <div className="two-col">
        <div className="card">
          <div className="card-title">Personal Information</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "var(--purple-0)",
                border: "2px solid var(--accent-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 800,
                color: "var(--purple-4)",
                overflow: "hidden",
              }}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                (user?.name || "S").charAt(0).toUpperCase()
              )}
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16, color: "var(--ink)" }}>{user?.name}</div>
              <div className="text-sm text-dim mb-8">{user?.rollNo || "No Roll Number"}</div>
              <label className="btn btn-outline btn-sm" style={{ cursor: "pointer" }}>
                📷 Upload Photo
                <input type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarChange} />
              </label>
            </div>
          </div>

          <form onSubmit={handleSave}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Roll Number</label>
                <input className="form-input" value={form.rollNo} disabled />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Course / Branch</label>
                <input
                  className="form-input"
                  value={form.course}
                  onChange={(e) => setForm({ ...form, course: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Semester</label>
                <input
                  className="form-input"
                  value={form.semester}
                  onChange={(e) => setForm({ ...form, semester: e.target.value })}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Father&apos;s Name</label>
                <input
                  className="form-input"
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  className="form-input"
                  value={form.mobile}
                  onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                />
              </div>
            </div>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Profile Changes"}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-title">Account &amp; Support Options</div>
          <div className="card-subtitle">Manage security credentials, UI preferences, or file an inquiry</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <Link to="/update-password" className="quick-action-card">
              <div className="quick-action-icon">🔐</div>
              <div className="quick-action-title">Update Password</div>
              <div className="quick-action-desc">Change your student portal login password</div>
            </Link>

            <Link to="/complaint" className="quick-action-card">
              <div className="quick-action-icon">📩</div>
              <div className="quick-action-title">Complaints &amp; Support</div>
              <div className="quick-action-desc">Submit seating grievances and view admin replies</div>
            </Link>

            <Link to="/preferences" className="quick-action-card">
              <div className="quick-action-icon">🎨</div>
              <div className="quick-action-title">Portal Preferences</div>
              <div className="quick-action-desc">Switch Dark/Light mode and customize accent theme</div>
            </Link>
          </div>
        </div>
      </div>
    </StudentLayout>
  );
}
