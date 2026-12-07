import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout.jsx";
import { Exams } from "../../lib/exams.js";
import { Seating } from "../../lib/seating.js";
import { STORAGE } from "../../lib/storage.js";
import { formatDate } from "../../lib/utils.js";

export default function ConflictsPage() {
  const [searchParams] = useSearchParams();
  const requestedExamId = searchParams.get("examId");

  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [plan, setPlan] = useState(null);

  const loadForExam = useCallback((examId) => {
    setSelectedExamId(examId);
    if (examId) STORAGE.setActiveExamId(examId);
    setPlan(examId ? Seating.getCurrentPlan(examId) : null);
  }, []);

  useEffect(() => {
    (async () => {
      await STORAGE.sync();
      const allExams = Exams.all();
      setExams(allExams);
      const initialId =
        (requestedExamId && allExams.some((e) => e.id === requestedExamId) && requestedExamId) ||
        (STORAGE.getActiveExamId() &&
          allExams.some((e) => e.id === STORAGE.getActiveExamId()) &&
          STORAGE.getActiveExamId()) ||
        STORAGE.getSeatingPlans().find((p) => (p.conflicts?.length > 0) || p.isActive)?.examId ||
        allExams[0]?.id ||
        "";
      loadForExam(initialId);
    })();
  }, [requestedExamId, loadForExam]);

  const activeExam = exams.find((e) => e.id === selectedExamId);
  const conflicts = Array.isArray(plan?.conflicts) ? plan.conflicts : [];
  const unassignedCount = plan?.stats?.totalUnassigned ?? (plan?.unassigned?.length || 0);
  const validity = Math.round(plan?.stats?.validityPercentage ?? 100);

  return (
    <AdminLayout title="Conflict Detection">
      {/* EXAMINATION SELECTOR CARD */}
      <div className="card mb-20">
        <div className="flex-between" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>
              Select Examination for Conflict Analysis
            </div>
            <div className="card-subtitle" style={{ marginBottom: 0 }}>
              Choose an examination to inspect its active seating conflicts
            </div>
          </div>
          <div style={{ minWidth: 240 }}>
            <select
              className="form-select"
              value={selectedExamId}
              onChange={(e) => loadForExam(e.target.value)}
              style={{ fontWeight: 700, fontSize: 14, padding: "9px 14px", borderColor: "var(--accent-border)" }}
            >
              {exams.length === 0 ? (
                <option value="">No exams scheduled</option>
              ) : (
                exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} ({formatDate(ex.date)})
                  </option>
                ))
              )}
            </select>
          </div>
        </div>
      </div>

      {!plan ? (
        <div className="empty-state card">
          <div className="empty-icon">🗺</div>
          <div className="empty-title">No seating plan generated for {activeExam?.name || "this exam"}</div>
          <div className="empty-desc">
            Generate an examination seating plan first to view automatic conflict detection.
          </div>
          <Link
            to={`/generate-seating?examId=${encodeURIComponent(selectedExamId)}`}
            className="btn btn-primary mt-14"
            style={{ display: "inline-flex" }}
          >
            Go to Generate Seating
          </Link>
        </div>
      ) : (
        <>
          <div className="stat-grid mb-20" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
            <div className="stat-card tint-1">
              <div className="stat-top">
                <div className="stat-icon-badge">⚠</div>
                <span className="stat-chip">Adjacency</span>
              </div>
              <div className="stat-value">{conflicts.length}</div>
              <div className="stat-label">Detected Conflicts</div>
            </div>
            <div className="stat-card tint-2">
              <div className="stat-top">
                <div className="stat-icon-badge">✓</div>
                <span className="stat-chip">Validity</span>
              </div>
              <div className="stat-value">{validity}%</div>
              <div className="stat-label">Plan Validity Score</div>
            </div>
            <div className="stat-card tint-3">
              <div className="stat-top">
                <div className="stat-icon-badge">🪑</div>
                <span className="stat-chip">Overflow</span>
              </div>
              <div className="stat-value">{unassignedCount}</div>
              <div className="stat-label">Unassigned Students</div>
            </div>
            <div className="stat-card tint-4">
              <div className="stat-top">
                <div className="stat-icon-badge">⚙</div>
                <span className="stat-chip">Version</span>
              </div>
              <div className="stat-value">Gen #{plan.generation}</div>
              <div className="stat-label">Active Plan</div>
            </div>
          </div>

          {conflicts.length === 0 ? (
            <div className="card">
              <div className="conflict-status-banner success">
                <div className="conflict-status-left">
                  <div className="conflict-status-icon">✓</div>
                  <div>
                    <strong style={{ fontSize: 15, display: "block" }}>Zero Adjacency Conflicts Detected</strong>
                    <span style={{ fontSize: 13, opacity: 0.9 }}>
                      Every desk in {activeExam?.name || "this examination"} satisfies the 4-way same-subject separation
                      constraint.
                    </span>
                  </div>
                </div>
                <Link
                  to={`/seating-plan?examId=${encodeURIComponent(selectedExamId)}`}
                  className="btn btn-primary btn-sm"
                >
                  Inspect Grid →
                </Link>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="flex-between mb-14">
                <div className="card-title" style={{ margin: 0 }}>
                  Detected Same-Subject Adjacency Collisions
                </div>
                <Link
                  to={`/seating-plan?examId=${encodeURIComponent(selectedExamId)}`}
                  className="btn btn-primary btn-sm"
                >
                  Resolve in Seating Matrix →
                </Link>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {conflicts.map((c, idx) => (
                  <div key={idx} className="conflict-status-banner warning">
                    <div className="conflict-status-left">
                      <div className="conflict-status-icon">!</div>
                      <div>
                        <strong style={{ fontSize: 14, display: "block" }}>
                          Room {c.roomNumber || "N/A"} · Seat {c.seat || "?"} ↔ {c.neighborSeat || "?"} (
                          {c.direction || "adjacent"})
                        </strong>
                        <span style={{ fontSize: 12.5, opacity: 0.9 }}>
                          Subject <strong>{c.subject || "Unknown"}</strong> — {c.studentRoll || "N/A"} &amp;{" "}
                          {c.neighborRoll || "N/A"}
                        </span>
                      </div>
                    </div>
                    <span className="badge badge-danger">Conflict #{idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}
