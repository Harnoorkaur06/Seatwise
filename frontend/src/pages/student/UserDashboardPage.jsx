import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { Exams } from "../../lib/exams.js";
import { Seating } from "../../lib/seating.js";
import { STORAGE } from "../../lib/storage.js";
import { formatDate, formatTime, seatLabel } from "../../lib/utils.js";

function computeCountdown(exam) {
  if (!exam || !exam.date) return { state: "none" };
  const target = new Date(`${exam.date}T${(exam.time || "09:00").trim()}`).getTime();
  if (isNaN(target)) return { state: "none" };
  const diff = target - Date.now();
  if (diff <= -3 * 3600 * 1000) return { state: "completed" };
  if (diff <= 0) return { state: "in_progress" };
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { state: "counting", days, hours, mins, secs };
}

export default function UserDashboardPage() {
  const { user, syncData } = useAuth();
  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [countdown, setCountdown] = useState({ state: "none" });

  const loadExams = useCallback(() => {
    const all = Exams.all();
    setExams(all);
    if (all.length > 0) {
      const active = Exams.activeExam(user?.rollNo);
      const id = active?.id || all[0].id;
      setSelectedExamId((prev) => (prev && all.some((e) => e.id === prev) ? prev : id));
    }
  }, [user?.rollNo]);

  useEffect(() => {
    loadExams();
    syncData().then(loadExams);
  }, [syncData, loadExams]);

  const selectedExam = exams.find((e) => e.id === selectedExamId) || exams[0] || null;

  useEffect(() => {
    setCountdown(computeCountdown(selectedExam));
    const timer = setInterval(() => {
      setCountdown(computeCountdown(selectedExam));
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedExam]);

  const rollNo = user?.rollNo || "";
  const seatInfo = rollNo && selectedExam ? Seating.findByRollNo(rollNo, selectedExam.id) : null;
  const plan = selectedExam ? Seating.getCurrentPlan(selectedExam.id) : null;
  const roomObj = seatInfo && plan?.rooms ? plan.rooms.find((r) => r.roomNumber === seatInfo.roomNumber) : null;

  const allocatedCount = rollNo ? exams.filter((e) => Seating.findByRollNo(rollNo, e.id)).length : 0;
  const pendingCount = Math.max(0, exams.length - allocatedCount);

  return (
    <StudentLayout title="Student Workspace" showNotifications>
      {/* Dynamic Student Hero */}
      <section className="dashboard-hero">
        <div>
          <div className="hero-eyebrow">
            <span className="pulse-dot" /> Verified Candidate Portal
          </div>
          <h2 className="hero-title">
            Welcome back, <span>{user?.name || "Student"}</span> 👋
          </h2>
          <p className="hero-subtitle">
            Your allocated examination desks, venue directions, and official examination admit cards are synchronized
            below.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/my-seat" className="btn btn-primary">
            🎫 Download Admit Card →
          </Link>
        </div>
      </section>

      {/* STATS GRID */}
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 24 }}>
        <div className="stat-card tint-1">
          <div className="stat-top">
            <div className="stat-icon-badge">📘</div>
            <span className="stat-chip">TIMETABLE</span>
          </div>
          <div className="stat-value">{exams.length}</div>
          <div className="stat-label">Upcoming Exams</div>
        </div>

        <div className="stat-card tint-2">
          <div className="stat-top">
            <div className="stat-icon-badge">🎫</div>
            <span className="stat-chip">ASSIGNED</span>
          </div>
          <div className="stat-value" style={{ color: "var(--purple-4)" }}>
            {allocatedCount}
          </div>
          <div className="stat-label">Seats Allocated</div>
        </div>

        <div className="stat-card tint-3">
          <div className="stat-top">
            <div className="stat-icon-badge">⏳</div>
            <span className="stat-chip">PENDING</span>
          </div>
          <div className="stat-value">{pendingCount}</div>
          <div className="stat-label">Seating Pending</div>
        </div>
      </div>

      {/* Live Exam Countdown HUD */}
      <section className="exam-countdown-hud mb-24">
        <div className="countdown-inner">
          <div className="countdown-copy">
            <small>
              <span className="pulse-dot" /> Next Paper Countdown
            </small>
            <h3>{selectedExam ? selectedExam.name : "No Examination Selected"}</h3>
            <p>
              {selectedExam
                ? `${formatDate(selectedExam.date)} · ${formatTime(selectedExam.time)} · ${
                    selectedExam.duration || "2 Hours"
                  }`
                : "Select an exam to view session details"}
            </p>
          </div>
          <div className="countdown-timer-wrap">
            {countdown.state === "counting" && (
              <>
                <div className="countdown-box">
                  <div className="countdown-digit">{String(countdown.days).padStart(2, "0")}</div>
                  <div className="countdown-unit">Days</div>
                </div>
                <div className="countdown-sep">:</div>
                <div className="countdown-box">
                  <div className="countdown-digit">{String(countdown.hours).padStart(2, "0")}</div>
                  <div className="countdown-unit">Hours</div>
                </div>
                <div className="countdown-sep">:</div>
                <div className="countdown-box">
                  <div className="countdown-digit">{String(countdown.mins).padStart(2, "0")}</div>
                  <div className="countdown-unit">Mins</div>
                </div>
                <div className="countdown-sep">:</div>
                <div className="countdown-box">
                  <div className="countdown-digit">{String(countdown.secs).padStart(2, "0")}</div>
                  <div className="countdown-unit">Secs</div>
                </div>
              </>
            )}
            {countdown.state === "in_progress" && (
              <div className="countdown-box" style={{ width: "100%", textAlign: "center", padding: "10px 16px" }}>
                <div className="countdown-digit" style={{ color: "#10b981", fontSize: 16, fontWeight: 800 }}>
                  ✓ EXAMINATION IN PROGRESS
                </div>
              </div>
            )}
            {countdown.state === "completed" && (
              <div className="countdown-box" style={{ width: "100%", textAlign: "center", padding: "10px 16px" }}>
                <div className="countdown-digit" style={{ color: "#d8a5e8", fontSize: 16, fontWeight: 800 }}>
                  ✓ SESSION COMPLETED
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* EXAMINATION SELECTOR BAR */}
      <div className="card mb-20">
        <div className="flex-between" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>
              Target Examination Preview
            </div>
            <div className="card-subtitle" style={{ marginBottom: 0 }}>
              Switch between scheduled exams to view candidate boarding pass and classroom radar
            </div>
          </div>
          <div style={{ minWidth: 240 }}>
            <select
              className="form-select"
              style={{ fontWeight: 700, fontSize: 14, padding: "9px 14px", borderColor: "var(--accent-border)" }}
              value={selectedExamId}
              onChange={(e) => {
                setSelectedExamId(e.target.value);
                STORAGE.setActiveExamId(e.target.value);
              }}
            >
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name} ({formatDate(ex.date)})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Two-Column Interactive Hub */}
      <div className="two-col mb-24">
        {/* 3D Holographic Boarding Pass */}
        <div className="hologram-ticket-card tilt-card">
          <div className="ticket-hologram-foil" />
          <div className="ticket-header-row">
            <div>
              <div className="ticket-brand">SEATWISE OFFICIAL PASS</div>
              <div className="ticket-pass-title">{selectedExam?.name || "Examination Pass"}</div>
            </div>
            <div className="ticket-seat-spotlight">
              <small>SEAT</small>
              <strong>{seatInfo ? seatInfo.seat : "--"}</strong>
            </div>
          </div>

          <div className="ticket-details-matrix">
            <div className="ticket-matrix-item">
              <span className="ticket-matrix-label">Candidate</span>
              <span className="ticket-matrix-val">{user?.name || "Student"}</span>
            </div>
            <div className="ticket-matrix-item">
              <span className="ticket-matrix-label">Roll Number</span>
              <span className="ticket-matrix-val">{rollNo || "Unlinked"}</span>
            </div>
            <div className="ticket-matrix-item">
              <span className="ticket-matrix-label">Subject Code</span>
              <span className="ticket-matrix-val" style={{ color: "var(--purple-4)" }}>
                {seatInfo?.subject || user?.subject || "General"}
              </span>
            </div>
            <div className="ticket-matrix-item">
              <span className="ticket-matrix-label">Assigned Hall</span>
              <span className="ticket-matrix-val">{seatInfo?.roomNumber || "Pending"}</span>
            </div>
            <div className="ticket-matrix-item">
              <span className="ticket-matrix-label">Desk Row/Col</span>
              <span className="ticket-matrix-val">
                {seatInfo ? `Row ${seatInfo.row + 1}, Col ${seatInfo.col + 1}` : "Not Allocated"}
              </span>
            </div>
            <div className="ticket-matrix-item">
              <span className="ticket-matrix-label">Reporting</span>
              <span className="ticket-matrix-val" style={{ color: "#10b981" }}>
                15 Mins Prior
              </span>
            </div>
          </div>

          <div className="ticket-barcode-strip">
            <div className="barcode-sim">
              {[3, 1, 4, 2, 1, 5, 2, 3, 1, 4].map((w, i) => (
                <span key={i} className="barcode-bar" style={{ width: w }} />
              ))}
            </div>
            <Link
              to={selectedExam ? `/my-seat?examId=${encodeURIComponent(selectedExam.id)}` : "/my-seat"}
              className="btn btn-outline btn-sm"
            >
              🖨 Print Official Pass
            </Link>
          </div>
        </div>

        {/* Live Classroom Seating Radar */}
        <div className="classroom-radar-card tilt-card">
          <div className="radar-header">
            <div>
              <span className="hero-eyebrow" style={{ marginBottom: 2 }}>
                <span className="pulse-dot" /> Live Classroom Radar
              </span>
              <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: "var(--ink)" }}>
                {seatInfo ? `Hall ${seatInfo.roomNumber} · Desk ${seatInfo.seat}` : "Your Desk In Exam Hall"}
              </h3>
            </div>
            <span className="badge badge-success" style={{ fontSize: 11 }}>
              ✓ Zero Conflicts
            </span>
          </div>

          {!seatInfo || !roomObj?.grid ? (
            <div className="empty-state" style={{ padding: "28px 16px" }}>
              <div className="empty-icon">🪑</div>
              <div className="empty-title">Seat Pending Allocation</div>
              <div className="empty-desc">
                Once the administrator publishes the seating plan for this exam, your exact desk radar will appear here.
              </div>
            </div>
          ) : (
            <div>
              <div className="radar-stage-front">
                ▲ FRONT BLACKBOARD / PODIUM (HALL {seatInfo.roomNumber}) ▲
              </div>
              <div className="radar-grid-5x10">
                {roomObj.grid.map((row, rIdx) =>
                  row.map((cell, cIdx) => {
                    const deskId = seatLabel(rIdx, cIdx);
                    const isMine = rIdx === seatInfo.row && cIdx === seatInfo.col;
                    const subjCode = String(cell?.subject || "CS301").toUpperCase();
                    const subjCls = subjCode.includes("MA")
                      ? "subj-ma"
                      : subjCode.includes("PH")
                      ? "subj-ph"
                      : subjCode.includes("EC")
                      ? "subj-ec"
                      : "subj-cs";

                    return (
                      <div
                        key={deskId}
                        className={`radar-seat ${isMine ? "my-target-seat" : subjCls}`}
                        title={
                          isMine
                            ? `Desk ${deskId}: YOU (${seatInfo.subject})`
                            : cell
                            ? `Desk ${deskId}: ${cell.subject} (Zero Conflict)`
                            : `Desk ${deskId}: Available`
                        }
                      >
                        {deskId}
                      </div>
                    );
                  })
                )}
              </div>
              <div className="radar-legend-bar">
                <span>
                  <strong style={{ color: "var(--purple-4)" }}>★ Your Desk: {seatInfo.seat}</strong>
                </span>
                <span>·</span>
                <span style={{ color: "#5b1d70" }}>■ CS301</span>
                <span style={{ color: "#4e1c6b" }}>■ MA201</span>
                <span style={{ color: "#3e1b65" }}>■ PH201</span>
                <span style={{ color: "#2e1759" }}>■ EC201</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Quick Navigation 3D Action Cards */}
      <div className="quick-actions-section">
        <div className="section-header-compact">
          <h2>Student Tools &amp; Fast Actions</h2>
        </div>
        <div className="quick-actions-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
          <Link className="quick-action-card tilt-card" to="/my-exams">
            <div className="quick-action-icon">📘</div>
            <div className="quick-action-title">My Exam Schedule</div>
            <div className="quick-action-desc">Check upcoming exam papers, timetable sessions, and course dates.</div>
          </Link>
          <Link className="quick-action-card tilt-card" to="/my-seat">
            <div className="quick-action-icon">🎫</div>
            <div className="quick-action-title">Official Admit Card</div>
            <div className="quick-action-desc">
              Download &amp; print your official Chitkara examination admit card with assigned hall &amp; desk.
            </div>
          </Link>
          <Link className="quick-action-card tilt-card" to="/complaint">
            <div className="quick-action-icon">📩</div>
            <div className="quick-action-title">Raise Grievance</div>
            <div className="quick-action-desc">Report seating discrepancies or contact the examination office.</div>
          </Link>
        </div>
      </div>
    </StudentLayout>
  );
}
