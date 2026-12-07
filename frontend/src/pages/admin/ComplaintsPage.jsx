import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import { STORAGE } from "../../lib/storage.js";
import { showToast } from "../../lib/utils.js";

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [replyDrafts, setReplyDrafts] = useState({});

  const loadComplaints = useCallback(async () => {
    await STORAGE.sync();
    const list = STORAGE.getComplaints();
    setComplaints(list);
    const drafts = {};
    list.forEach((c) => {
      drafts[c.id] = c.adminReply || "";
    });
    setReplyDrafts(drafts);
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const filtered = complaints.filter((c) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (c.userName && c.userName.toLowerCase().includes(q)) ||
      (c.userEmail && c.userEmail.toLowerCase().includes(q)) ||
      (c.subject && c.subject.toLowerCase().includes(q)) ||
      (c.rollNo && String(c.rollNo).toLowerCase().includes(q));
    const matchesCat = category === "ALL" || c.category === category;
    const matchesStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const totalCount = complaints.length;
  const pendingCount = complaints.filter((c) => c.status !== "Resolved").length;
  const resolvedCount = complaints.filter((c) => c.status === "Resolved").length;

  const handleUpdate = async (id, newStatus) => {
    const reply = replyDrafts[id] ?? "";
    const res = await STORAGE.updateComplaintStatusAsync(id, newStatus, reply);
    if (!res.ok) {
      showToast(res.message || "Failed to update complaint.", "error");
      return;
    }
    showToast(`Complaint marked as ${newStatus}.`, "success");
    setComplaints(STORAGE.getComplaints());
  };

  return (
    <AdminLayout title="Student Complaints & Support">
      <div className="complaints-stats-row">
        <div
          className="card tint-1"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px" }}
        >
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: "var(--muted)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Total Complaints
            </div>
            <div className="stat-value" style={{ fontSize: 28, fontWeight: 800, marginTop: 4 }}>
              {totalCount}
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "var(--purple-0)",
              border: "1px solid var(--accent-border)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: "var(--purple-4)",
            }}
          >
            📩
          </div>
        </div>

        <div
          className="card tint-2"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px" }}
        >
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: "var(--muted)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Pending Complaints
            </div>
            <div className="stat-value" style={{ fontSize: 28, fontWeight: 800, color: "#f59e0b", marginTop: 4 }}>
              {pendingCount}
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "rgba(245,158,11,0.1)",
              border: "1px solid rgba(245,158,11,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: "#f59e0b",
            }}
          >
            ⏳
          </div>
        </div>

        <div
          className="card tint-3"
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px" }}
        >
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: "var(--muted)",
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              Resolved Complaints
            </div>
            <div className="stat-value" style={{ fontSize: 28, fontWeight: 800, color: "#10b981", marginTop: 4 }}>
              {resolvedCount}
            </div>
          </div>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "rgba(16,185,129,0.1)",
              border: "1px solid rgba(16,185,129,0.25)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 20,
              color: "#10b981",
            }}
          >
            ✓
          </div>
        </div>
      </div>

      <div className="card">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div className="card-title" style={{ marginBottom: 0 }}>
            Student Complaints Register
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              className="form-input form-input-sm"
              placeholder="Search by student, email or subject..."
              style={{ width: 240, fontSize: 12 }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              className="form-select form-select-sm"
              style={{ width: 140, fontSize: 12 }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="ALL">All Categories</option>
              <option value="Seating Issue">Seating Issue</option>
              <option value="Exam Issue">Exam Issue</option>
              <option value="Profile Issue">Profile Issue</option>
              <option value="Technical Issue">Technical Issue</option>
              <option value="Other">Other</option>
            </select>

            <select
              className="form-select form-select-sm"
              style={{ width: 130, fontSize: 12 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📩</div>
            <div className="empty-title">No complaints match your filter</div>
            <div className="empty-desc">Student inquiries and seating grievances will appear here.</div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {filtered.map((c) => (
              <div
                key={c.id}
                style={{
                  padding: 16,
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--line)",
                  background: "var(--bg-page)",
                }}
              >
                <div className="flex-between mb-8" style={{ flexWrap: "wrap", gap: 8 }}>
                  <div>
                    <strong style={{ fontSize: 15, color: "var(--ink)" }}>{c.subject}</strong>
                    <div className="text-sm text-dim">
                      {c.userName || "Student"} ({c.rollNo || c.userEmail}) · {c.category || "General"}
                    </div>
                  </div>
                  <span className={`badge ${c.status === "Resolved" ? "badge-success" : "badge-warning"}`}>
                    {c.status || "Pending"}
                  </span>
                </div>

                <p className="text-sm" style={{ margin: "8px 0 12px", color: "var(--ink)", lineHeight: 1.5 }}>
                  {c.description || c.message}
                </p>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
                  <input
                    className="form-input"
                    style={{ flex: 1, minWidth: 220 }}
                    placeholder="Write official administrative reply..."
                    value={replyDrafts[c.id] ?? ""}
                    onChange={(e) => setReplyDrafts({ ...replyDrafts, [c.id]: e.target.value })}
                  />
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => handleUpdate(c.id, "Pending")}
                  >
                    Save Reply
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleUpdate(c.id, "Resolved")}
                  >
                    ✓ Mark Resolved
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
