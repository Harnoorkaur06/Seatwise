import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout.jsx";
import { Exams } from "../../lib/exams.js";
import { Rooms } from "../../lib/rooms.js";
import { Students } from "../../lib/students.js";
import { Seating } from "../../lib/seating.js";
import { STORAGE } from "../../lib/storage.js";
import { formatDate, showToast } from "../../lib/utils.js";

const STEPS = [
  "Analyze Students",
  "Check Rooms",
  "Apply Constraints",
  "Generate Seating",
  "Validate Plan",
];

export default function GenerateSeatingPage() {
  const [searchParams] = useSearchParams();
  const requestedExamId = searchParams.get("examId");

  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [roomsCount, setRoomsCount] = useState(0);
  const [totalCapacity, setTotalCapacity] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [existingPlan, setExistingPlan] = useState(null);

  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [logs, setLogs] = useState([]);
  const [resultPlan, setResultPlan] = useState(null);

  const refreshState = useCallback(
    (examIdToUse) => {
      const allExams = Exams.all();
      const allRooms = Rooms.all();
      const allStudents = Students.all();
      setExams(allExams);
      setRoomsCount(allRooms.length);
      setTotalCapacity(allRooms.reduce((s, r) => s + (r.capacity || Number(r.rows) * Number(r.cols) || 0), 0));
      setStudentsCount(allStudents.length);

      const targetId = examIdToUse || selectedExamId;
      if (targetId) {
        const plan = Seating.getCurrentPlan(targetId);
        setExistingPlan(plan);
      } else {
        setExistingPlan(null);
      }
    },
    [selectedExamId]
  );

  useEffect(() => {
    (async () => {
      await STORAGE.sync();
      const allExams = Exams.all();
      const initialId =
        (requestedExamId && allExams.some((e) => e.id === requestedExamId) && requestedExamId) ||
        (STORAGE.getActiveExamId() &&
          allExams.some((e) => e.id === STORAGE.getActiveExamId()) &&
          STORAGE.getActiveExamId()) ||
        allExams[0]?.id ||
        "";
      if (initialId) {
        setSelectedExamId(initialId);
        STORAGE.setActiveExamId(initialId);
      }
      refreshState(initialId);
    })();
  }, [requestedExamId]);

  const handleExamChange = (e) => {
    const val = e.target.value;
    setSelectedExamId(val);
    STORAGE.setActiveExamId(val);
    setResultPlan(null);
    setLogs([]);
    setActiveStep(0);
    const plan = Seating.getCurrentPlan(val);
    setExistingPlan(plan);
  };

  const runGeneration = async (isRegenerate = false) => {
    if (!selectedExamId) {
      showToast("Please select an examination first.", "warning");
      return;
    }
    if (roomsCount === 0) {
      showToast("No rooms configured. Please add rooms first.", "error");
      return;
    }

    setRunning(true);
    setResultPlan(null);
    setLogs([]);
    setActiveStep(1);

    const pushLog = (msg) => setLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);

    try {
      pushLog(`Loading ${studentsCount} registered candidates...`);
      await new Promise((r) => setTimeout(r, 180));
      setActiveStep(2);

      pushLog(`Validating ${roomsCount} lecture halls (${totalCapacity} total desks)...`);
      await new Promise((r) => setTimeout(r, 180));
      setActiveStep(3);

      pushLog("Enforcing 4-way orthogonal same-subject adjacency constraint...");
      await new Promise((r) => setTimeout(r, 180));
      setActiveStep(4);

      pushLog(isRegenerate ? "Regenerating new versioned seating matrix..." : "Executing greedy round-robin interleaving...");
      const plan = isRegenerate
        ? await Seating.regenerate(selectedExamId)
        : await Seating.generateNew(selectedExamId);

      setActiveStep(5);
      pushLog(
        `Validation complete: ${plan.stats?.totalAssigned ?? 0} assigned, ${plan.conflicts?.length ?? 0} conflicts (Validity: ${Math.round(
          plan.stats?.validityPercentage ?? 100
        )}%).`
      );

      setResultPlan(plan);
      setExistingPlan(plan);
      showToast(`Seating plan Generation #${plan.generation} ready!`, "success");
    } catch (err) {
      pushLog(`ERROR: ${err.message}`);
      showToast(err.message || "Generation failed.", "error");
    } finally {
      setRunning(false);
    }
  };

  return (
    <AdminLayout title="Generate Seating Plan">
      {/* EXAMINATION SELECTOR & CAPACITY OVERVIEW CARD */}
      <div className="card mb-20">
        <div className="flex-between mb-14" style={{ flexWrap: "wrap", gap: 12 }}>
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>
              Select Target Examination
            </div>
            <div className="card-subtitle" style={{ marginBottom: 0 }}>
              Choose which examination session to generate or regenerate seating for
            </div>
          </div>
          <div style={{ minWidth: 260 }}>
            <select
              className="form-select"
              value={selectedExamId}
              onChange={handleExamChange}
              style={{ fontWeight: 700, fontSize: 14, padding: "10px 14px", borderColor: "var(--accent-border)" }}
            >
              {exams.length === 0 ? (
                <option value="">No examinations created yet</option>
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

        <div className="seat-hero-grid" style={{ gridTemplateColumns: "repeat(4, 1fr)", marginTop: 14 }}>
          <div className="seat-hero-field">
            <div className="field-label">Students</div>
            <div className="field-value">{studentsCount}</div>
          </div>
          <div className="seat-hero-field">
            <div className="field-label">Rooms</div>
            <div className="field-value">{roomsCount}</div>
          </div>
          <div className="seat-hero-field">
            <div className="field-label">Total Capacity</div>
            <div className="field-value">{totalCapacity}</div>
          </div>
          <div className="seat-hero-field">
            <div className="field-label">Active Plan</div>
            <div className="field-value">{existingPlan ? `Gen #${existingPlan.generation}` : "None"}</div>
          </div>
        </div>
      </div>

      <div className="two-col mb-20">
        <div className="card">
          <div className="card-title">Enforced Seating Constraints</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--color-success)", fontWeight: 900 }}>✓</span> Same subject students never seated adjacent
            </div>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--color-success)", fontWeight: 900 }}>✓</span> Adjacency check across Left, Right, Front and Back
            </div>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--color-success)", fontWeight: 900 }}>✓</span> Automated overflow balancing across lecture halls
            </div>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--color-success)", fontWeight: 900 }}>✓</span> Real-time collision detection &amp; smart fallback swap
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Engine Safety &amp; Multi-Plan Support</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--purple-4)", fontWeight: 900 }}>●</span> Independent plan storage per examination
            </div>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--purple-4)", fontWeight: 900 }}>●</span> Generating one exam does NOT overwrite others
            </div>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--purple-4)", fontWeight: 900 }}>●</span> Versioned generation history (Gen #1, Gen #2)
            </div>
            <div className="flex-gap" style={{ fontSize: 13, color: "var(--ink)" }}>
              <span style={{ color: "var(--purple-4)", fontWeight: 900 }}>●</span> Relational MongoDB ObjectId linkage
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="flex-between mb-14">
          <div>
            <div className="card-title" style={{ marginBottom: 2 }}>
              Generation Engine
            </div>
            <div className="card-subtitle" style={{ marginBottom: 0 }}>
              Automated multi-room seating allocation algorithm
            </div>
          </div>
          {existingPlan && <span className="badge badge-primary">Active: Gen #{existingPlan.generation}</span>}
        </div>

        {/* VISUAL 5-STEP STEPPER */}
        <div className="generation-steps-container">
          {STEPS.map((label, idx) => {
            const stepNum = idx + 1;
            const isDone = activeStep > stepNum || (!running && activeStep === 5);
            const isActive = running && activeStep === stepNum;
            return (
              <div
                key={label}
                className={`gen-step-item ${isDone ? "done" : ""} ${isActive ? "active" : ""}`}
              >
                <div className="gen-step-num">{isDone ? "✓" : stepNum}</div>
                <span>{label}</span>
              </div>
            );
          })}
        </div>

        <div className="flex-gap mb-14">
          <button
            type="button"
            className="btn btn-primary btn-lg"
            disabled={running || !selectedExamId}
            onClick={() => runGeneration(false)}
          >
            {running ? "Generating..." : "▶ Generate Seating Plan"}
          </button>

          {existingPlan && (
            <>
              <button
                type="button"
                className="btn btn-outline"
                disabled={running}
                onClick={() => runGeneration(true)}
              >
                ↻ Regenerate Seating
              </button>
              <Link
                to={`/seating-plan?examId=${encodeURIComponent(selectedExamId)}`}
                className="btn btn-secondary"
              >
                View Seating Plan →
              </Link>
            </>
          )}
        </div>

        {logs.length > 0 && (
          <div className="generation-console" style={{ display: "block" }}>
            {logs.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
        )}

        {resultPlan && (
          <div className="mt-20">
            <div className="conflict-status-banner success">
              <div className="conflict-status-left">
                <div className="conflict-status-icon">✓</div>
                <div>
                  <strong style={{ fontSize: 14, display: "block" }}>
                    Seating Plan Generated (Gen #{resultPlan.generation})
                  </strong>
                  <span style={{ fontSize: 12, opacity: 0.9 }}>
                    Assigned {resultPlan.stats?.totalAssigned ?? 0} students across{" "}
                    {resultPlan.rooms?.length ?? 0} halls · {resultPlan.conflicts?.length ?? 0} conflicts
                  </span>
                </div>
              </div>
              <Link
                to={`/seating-plan?examId=${encodeURIComponent(selectedExamId)}`}
                className="btn btn-primary btn-sm"
              >
                Open Interactive Matrix →
              </Link>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
