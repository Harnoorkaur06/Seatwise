import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { STORAGE } from "../../lib/storage.js";
import { Exams } from "../../lib/exams.js";
import { Rooms } from "../../lib/rooms.js";
import { Seating } from "../../lib/seating.js";
import { formatDate, formatTime } from "../../lib/utils.js";

const SIM_SUBJECTS = [
  { code: "CS301", color: "#c99ad8" },
  { code: "MA201", color: "#b76dcd" },
  { code: "PH201", color: "#9436b3" },
  { code: "EC201", color: "#6f2c7d" },
];

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
}

export default function AdminDashboardPage() {
  const { syncData } = useAuth();
  const [activeSimRoom, setActiveSimRoom] = useState("LH-101");
  const [cascadeKey, setCascadeKey] = useState(0);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalRooms: 0,
    totalSeats: 0,
    totalExams: 0,
    conflicts: 0,
    utilization: 0,
    assignedStudents: 0,
    unassigned: 0,
    roomsUsed: 0,
  });
  const [exams, setExams] = useState([]);
  const [activity, setActivity] = useState([]);
  const [activePlan, setActivePlan] = useState(null);

  const computeStats = useCallback(() => {
    const studentsList = STORAGE.getStudents();
    const roomsList = Rooms.all();
    const examsList = Exams.all();
    const activeExam = Exams.activeExam();
    const plan = activeExam ? Seating.getCurrentPlan(activeExam.id) : Seating.getCurrentPlan();
    const activityList = STORAGE.getActivity();

    const totalSeats = roomsList.reduce((sum, r) => sum + (r.capacity || Number(r.rows) * Number(r.cols) || 0), 0);
    const assigned = plan?.stats?.totalAssigned ?? 0;
    const unassigned = plan?.stats?.totalUnassigned ?? Math.max(0, studentsList.length - assigned);
    const conflicts = plan?.conflicts?.length ?? plan?.stats?.totalConflicts ?? 0;
    const utilization = totalSeats > 0 ? Math.round((assigned / totalSeats) * 100) : 0;
    const roomsUsed = plan?.rooms ? plan.rooms.filter((r) => (r.occupied || 0) > 0).length : 0;

    setStats({
      totalStudents: studentsList.length,
      totalRooms: roomsList.length,
      totalSeats,
      totalExams: examsList.length,
      conflicts,
      utilization,
      assignedStudents: assigned,
      unassigned,
      roomsUsed,
    });
    setExams(examsList);
    setActivity(activityList);
    setActivePlan(plan);
  }, []);

  useEffect(() => {
    computeStats();
    syncData().then(computeStats);
  }, [syncData, computeStats]);

  // Build 50 seat nodes for the live visualizer
  const renderSimSeats = () => {
    const planRoom = activePlan?.rooms?.find((r) => r.roomNumber === activeSimRoom);
    const nodes = [];
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 10; c++) {
        const idx = r * 10 + c;
        let sub = SIM_SUBJECTS[(idx + 1 + activeSimRoom.charCodeAt(activeSimRoom.length - 1)) % SIM_SUBJECTS.length];
        const label = `${String.fromCharCode(65 + r)}${c + 1}`;
        let tooltip = `Desk ${label} (${sub.code})`;

        if (planRoom && planRoom.grid && planRoom.grid[r] && planRoom.grid[r][c]) {
          const occupant = planRoom.grid[r][c];
          const sCode = String(occupant.subject || "CS301").toUpperCase();
          const matched = SIM_SUBJECTS.find((x) => sCode.includes(x.code)) || SIM_SUBJECTS[idx % 4];
          sub = matched;
          tooltip = `${label} · ${occupant.rollNo} (${occupant.subject})`;
        }

        nodes.push(
          <div
            key={`${activeSimRoom}-${cascadeKey}-${idx}`}
            className="sim-seat-node"
            style={{ background: sub.color }}
            title={tooltip}
          >
            {label}
          </div>
        );
      }
    }
    return nodes;
  };

  return (
    <AdminLayout title="Platform Command Center">
      {/* 1. Hero Greeting Banner */}
      <section className="dashboard-hero">
        <div>
          <div className="hero-eyebrow">
            <span className="pulse-dot" /> University Seating Management
          </div>
          <h2 className="hero-title">
            {getGreeting()}, <span>Administrator</span> 👋
          </h2>
          <p className="hero-subtitle">
            Centralized console for student distribution, multi-room capacity scheduling, and automatic constraint
            satisfaction.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/manage-exams" className="btn btn-secondary">
            + Create Exam
          </Link>
          <Link to="/generate-seating" className="btn btn-primary">
            ⚡ Generate Seating
          </Link>
        </div>
      </section>

      {/* 2. Statistics Cards */}
      <section className="stat-grid">
        <div className="stat-card tint-1 tilt-card">
          <div className="stat-top">
            <div className="stat-icon-badge">🎓</div>
            <span className="stat-chip">Roster</span>
          </div>
          <div>
            <div className="stat-value">{stats.totalStudents}</div>
            <div className="stat-label">Total Students</div>
          </div>
        </div>

        <div className="stat-card tint-2 tilt-card">
          <div className="stat-top">
            <div className="stat-icon-badge">🏫</div>
            <span className="stat-chip">Halls</span>
          </div>
          <div>
            <div className="stat-value">{stats.totalRooms}</div>
            <div className="stat-label">Configured Rooms</div>
          </div>
        </div>

        <div className="stat-card tint-3 tilt-card">
          <div className="stat-top">
            <div className="stat-icon-badge">🪑</div>
            <span className="stat-chip">Capacity</span>
          </div>
          <div>
            <div className="stat-value">{stats.totalSeats}</div>
            <div className="stat-label">Total Available Desks</div>
          </div>
        </div>

        <div className="stat-card tint-4 tilt-card">
          <div className="stat-top">
            <div className="stat-icon-badge">📘</div>
            <span className="stat-chip">Timetable</span>
          </div>
          <div>
            <div className="stat-value">{stats.totalExams}</div>
            <div className="stat-label">Examinations</div>
          </div>
        </div>

        <div className="stat-card tint-5 tilt-card">
          <div className="stat-top">
            <div className="stat-icon-badge">⚠</div>
            <span className="stat-chip">Radar</span>
          </div>
          <div>
            <div className="stat-value">{stats.conflicts}</div>
            <div className="stat-label">Detected Conflicts</div>
          </div>
        </div>

        <div className="stat-card tint-6 tilt-card">
          <div className="stat-top">
            <div className="stat-icon-badge">📊</div>
            <span className="stat-chip">Efficiency</span>
          </div>
          <div>
            <div className="stat-value">{stats.utilization}%</div>
            <div className="stat-label">Seat Utilization</div>
          </div>
        </div>
      </section>

      {/* 3. Live Seating Simulation Canvas Widget */}
      <section className="admin-sim-card tilt-card">
        <div className="sim-header-row">
          <div>
            <span className="hero-eyebrow" style={{ marginBottom: 2 }}>
              <span className="pulse-dot" /> Live Engine Visualizer
            </span>
            <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: "var(--ink)" }}>
              Real-Time Seating Distribution Canvas
            </h3>
          </div>
          <div className="sim-room-tabs">
            {["LH-101", "LH-102", "LH-103", "LH-104", "LH-105"].map((roomNo) => (
              <button
                key={roomNo}
                type="button"
                className={`sim-tab-btn ${activeSimRoom === roomNo ? "active" : ""}`}
                onClick={() => setActiveSimRoom(roomNo)}
              >
                {roomNo} (50)
              </button>
            ))}
          </div>
        </div>

        <div className="sim-grid-canvas">{renderSimSeats()}</div>

        <div className="flex-between">
          <div className="seat-legend" style={{ margin: 0 }}>
            <span>
              <i className="legend-dot subject-one" /> CS301
            </span>
            <span>
              <i className="legend-dot subject-two" /> MA201
            </span>
            <span>
              <i className="legend-dot subject-three" /> PH201
            </span>
            <span>
              <i className="legend-dot subject-four" /> EC201
            </span>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setCascadeKey((k) => k + 1)}
          >
            ⚡ Replay Seating Cascade
          </button>
        </div>

        <div className="subject-distribution-bar">
          <div className="sub-seg-cs" title="CS301: 25%" />
          <div className="sub-seg-ma" title="MA201: 25%" />
          <div className="sub-seg-ph" title="PH201: 25%" />
          <div className="sub-seg-ec" title="EC201: 25%" />
        </div>
      </section>

      {/* 4. Quick Actions Hub */}
      <section className="quick-actions-section">
        <div className="section-header-compact">
          <h2>Quick Actions Hub</h2>
          <Link to="/settings" className="text-sm text-dim" style={{ fontWeight: 700 }}>
            System Settings →
          </Link>
        </div>

        <div className="quick-actions-grid">
          <Link className="quick-action-card tilt-card" to="/manage-exams">
            <div className="quick-action-icon">📘</div>
            <div className="quick-action-title">Create Exam</div>
            <div className="quick-action-desc">Add new examination timetables and slots.</div>
          </Link>

          <Link className="quick-action-card tilt-card" to="/generate-seating">
            <div className="quick-action-icon">⚙</div>
            <div className="quick-action-title">Generate Plan</div>
            <div className="quick-action-desc">Run constraint-based automatic allocation.</div>
          </Link>

          <Link className="quick-action-card tilt-card" to="/students">
            <div className="quick-action-icon">🎓</div>
            <div className="quick-action-title">Manage Students</div>
            <div className="quick-action-desc">Upload roster JSON &amp; manage student database.</div>
          </Link>

          <Link className="quick-action-card tilt-card" to="/rooms">
            <div className="quick-action-icon">🏫</div>
            <div className="quick-action-title">Manage Rooms</div>
            <div className="quick-action-desc">Configure rows, columns and capacities.</div>
          </Link>

          <Link className="quick-action-card tilt-card" to="/conflicts">
            <div className="quick-action-icon">⚠</div>
            <div className="quick-action-title">View Conflicts</div>
            <div className="quick-action-desc">Inspect collisions &amp; smart alternative seats.</div>
          </Link>

          <Link className="quick-action-card tilt-card" to="/seating-plan">
            <div className="quick-action-icon">🗺</div>
            <div className="quick-action-title">Seating Plans</div>
            <div className="quick-action-desc">Interactive room grid &amp; printable reports.</div>
          </Link>
        </div>
      </section>

      {/* 5. Seating Status & Conflict Component */}
      <div className="two-col mb-24">
        <div className="seating-status-card tilt-card">
          <div className="flex-between">
            <div>
              <div className="card-title" style={{ marginBottom: 2 }}>
                Overall Seating Allocation
              </div>
              <div className="text-sm text-dim">
                {stats.assignedStudents} of {stats.totalStudents} students placed across {stats.roomsUsed} halls
              </div>
            </div>
            <span className="badge badge-primary">{stats.utilization}% Filled</span>
          </div>

          <div className="seating-progress-track">
            <div
              className="seating-progress-bar"
              style={{ width: `${Math.min(stats.utilization, 100)}%` }}
            />
          </div>

          <div className="seat-hero-grid" style={{ marginTop: 14, gridTemplateColumns: "repeat(3, 1fr)" }}>
            <div className="seat-hero-field">
              <div className="field-label">Assigned</div>
              <div className="field-value">{stats.assignedStudents}</div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Unassigned</div>
              <div className="field-value">{stats.unassigned}</div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Halls Used</div>
              <div className="field-value">
                {stats.roomsUsed} / {stats.totalRooms}
              </div>
            </div>
          </div>
        </div>

        <div className="card tilt-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <div className="card-title">Adjacency &amp; Conflict Radar</div>
            {stats.conflicts === 0 ? (
              <div className="conflict-status-banner success">
                <div className="conflict-status-left">
                  <div className="conflict-status-icon">✓</div>
                  <div>
                    <strong style={{ fontSize: 14, display: "block" }}>100% Conflict-Free Seating</strong>
                    <span style={{ fontSize: 12, opacity: 0.9 }}>
                      All adjacent seating constraints across left, right, front, and back are satisfied.
                    </span>
                  </div>
                </div>
                <span className="badge badge-success">Optimal</span>
              </div>
            ) : (
              <div className="conflict-status-banner warning">
                <div className="conflict-status-left">
                  <div className="conflict-status-icon">!</div>
                  <div>
                    <strong style={{ fontSize: 14, display: "block" }}>
                      {stats.conflicts} Adjacency Conflict(s) Detected
                    </strong>
                    <span style={{ fontSize: 12, opacity: 0.9 }}>
                      Same-subject candidates are seated beside each other. Auto-resolve recommended.
                    </span>
                  </div>
                </div>
                <Link to="/conflicts" className="btn btn-danger btn-sm">
                  Resolve Now
                </Link>
              </div>
            )}
          </div>
          <div className="flex-gap" style={{ justifyContent: "flex-end", marginTop: 12 }}>
            <Link to="/conflicts" className="btn btn-outline btn-sm">
              Inspect Conflict Matrix →
            </Link>
          </div>
        </div>
      </div>

      {/* 6. Bottom Grid: Recent Exams & Live Activity Feed */}
      <div className="content-grid">
        <div className="card tilt-card">
          <div className="flex-between mb-14">
            <div className="card-title" style={{ margin: 0 }}>
              Upcoming Examinations
            </div>
            <Link to="/manage-exams" className="btn btn-outline btn-sm">
              View All Timetables
            </Link>
          </div>
          {exams.length === 0 ? (
            <p className="text-sm text-dim">No examinations scheduled yet.</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {exams.slice(0, 5).map((ex) => (
                <div
                  key={ex.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "10px 12px",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-page)",
                    border: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: "var(--ink)" }}>{ex.name}</div>
                    <div className="text-sm text-dim">
                      {formatDate(ex.date)} · {formatTime(ex.time)}
                    </div>
                  </div>
                  <span className="badge badge-primary">{ex.semester || "5th Sem"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card tilt-card">
          <div className="card-title mb-14">Live Activity Stream</div>
          <div className="activity-list">
            {activity.length === 0 ? (
              <p className="text-sm text-dim">No recent administrative activity recorded.</p>
            ) : (
              activity.slice(0, 8).map((item, idx) => (
                <div key={idx} className="activity-item">
                  <div className="activity-dot" />
                  <div>
                    <div className="activity-msg">{item.message}</div>
                    <div className="activity-time">
                      {item.time ? new Date(item.time).toLocaleString() : "Just now"}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
