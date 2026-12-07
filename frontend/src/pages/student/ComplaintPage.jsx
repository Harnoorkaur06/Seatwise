import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { STORAGE } from "../../lib/storage.js";
import { generateId, showToast } from "../../lib/utils.js";

export default function ComplaintPage() {
  const { user, syncData } = useAuth();
  const [category, setCategory] = useState("Seating Issue");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [myComplaints, setMyComplaints] = useState([]);

  const loadMine = useCallback(() => {
    const all = STORAGE.getComplaints();
    const mine = all.filter(
      (c) =>
        (user?.id && (c.userId === user.id || c.studentId === user.id)) ||
        (user?.rollNo && c.rollNo && String(c.rollNo).toUpperCase() === String(user.rollNo).toUpperCase()) ||
        (user?.email && c.userEmail && c.userEmail.toLowerCase() === user.email.toLowerCase())
    );
    setMyComplaints(mine);
  }, [user]);

  useEffect(() => {
    if (user) {
      STORAGE.clearUnreadRepliesForStudent(user);
    }
    loadMine();
    syncData().then(loadMine);
  }, [user, syncData, loadMine]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      showToast("Please fill in subject and description.", "warning");
      return;
    }

    setSubmitting(true);
    const payload = {
      id: generateId("comp"),
      userId: user?.id,
      userName: user?.name,
      userEmail: user?.email,
      rollNo: user?.rollNo,
      category,
      subject: subject.trim(),
      description: description.trim(),
      status: "Pending",
      createdAt: new Date().toISOString(),
    };

    const res = await STORAGE.addComplaintAsync(payload);
    setSubmitting(false);

    if (!res.ok) {
      showToast(res.message || "Failed to submit complaint.", "error");
      return;
    }
    showToast("Complaint submitted to examination desk.", "success");
    setSubject("");
    setDescription("");
    loadMine();
  };

  return (
    <StudentLayout title="Complaints & Support Desk">
      <div className="two-col">
        <div className="card">
          <div className="flex-between mb-14">
            <div>
              <div className="card-title" style={{ marginBottom: 2 }}>
                Submit an Inquiry or Grievance
              </div>
              <div className="card-subtitle" style={{ marginBottom: 0 }}>
                Report seating issues, exam conflicts, or profile discrepancies
              </div>
            </div>
            <Link to="/profile" className="btn btn-outline btn-sm">
              ← Back
            </Link>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Seating Issue">Seating Issue</option>
                <option value="Exam Issue">Exam Issue</option>
                <option value="Profile Issue">Profile Issue</option>
                <option value="Technical Issue">Technical Issue</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Subject</label>
              <input
                className="form-input"
                placeholder="Brief summary of the issue"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Detailed Description</label>
              <textarea
                className="form-textarea"
                rows={4}
                placeholder="Provide room number, exam name, or details..."
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit Grievance"}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-title">My Submitted Inquiries</div>
          <div className="card-subtitle">Track resolution status and official administrator replies</div>

          {myComplaints.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📩</div>
              <div className="empty-title">No inquiries submitted</div>
              <div className="empty-desc">Your submitted complaints and admin replies will appear here.</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {myComplaints.map((c) => (
                <div
                  key={c.id}
                  style={{
                    padding: 14,
                    borderRadius: "var(--radius-sm)",
                    border: "1px solid var(--line)",
                    background: "var(--bg-page)",
                  }}
                >
                  <div className="flex-between mb-6">
                    <strong style={{ fontSize: 14, color: "var(--ink)" }}>{c.subject}</strong>
                    <span className={`badge ${c.status === "Resolved" ? "badge-success" : "badge-warning"}`}>
                      {c.status || "Pending"}
                    </span>
                  </div>
                  <div className="text-sm text-dim mb-8">{c.category}</div>
                  <p className="text-sm" style={{ margin: "0 0 8px", color: "var(--ink)" }}>
                    {c.description || c.message}
                  </p>
                  {c.adminReply && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: "8px 10px",
                        borderRadius: 6,
                        background: "rgba(154,59,185,0.08)",
                        border: "1px solid var(--accent-border)",
                        fontSize: 12.5,
                      }}
                    >
                      <strong>Admin Reply:</strong> {c.adminReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
