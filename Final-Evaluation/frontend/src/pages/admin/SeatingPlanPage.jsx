import React, { useState, useEffect, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout.jsx";
import { Exams } from "../../lib/exams.js";
import { Seating } from "../../lib/seating.js";
import { STORAGE } from "../../lib/storage.js";
import { ExportUtil } from "../../lib/export.js";
import { formatDate, seatLabel, showToast, subjectColor } from "../../lib/utils.js";

export default function SeatingPlanPage() {
  const [searchParams] = useSearchParams();
  const requestedExamId = searchParams.get("examId");

  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [generations, setGenerations] = useState([]);
  const [selectedGen, setSelectedGen] = useState("");
  const [currentPlan, setCurrentPlan] = useState(null);
  const [selectedRoomNo, setSelectedRoomNo] = useState("");
  const [searchRoll, setSearchRoll] = useState("");
  const [selectedSeat, setSelectedSeat] = useState(null); // { roomNumber, row, col, occupant }

  // Override form
  const [targetRoom, setTargetRoom] = useState("");
  const [targetRow, setTargetRow] = useState(0);
  const [targetCol, setTargetCol] = useState(0);
  const [overrideConflict, setOverrideConflict] = useState(null);

  const loadPlanState = useCallback((examId, gen) => {
    const gens = Seating.getGenerationsForExam(examId);
    setGenerations(gens);
    const plan = Seating.getCurrentPlan(examId, gen);
    setCurrentPlan(plan);
    if (plan) {
      setSelectedGen(String(plan.generation));
      const firstRoom = plan.rooms?.[0]?.roomNumber || "";
      setSelectedRoomNo((prev) =>
        plan.rooms?.some((r) => r.roomNumber === prev) ? prev : firstRoom
      );
      setTargetRoom(firstRoom);
    } else {
      setSelectedGen("");
      setSelectedRoomNo("");
    }
    setSelectedSeat(null);
    setOverrideConflict(null);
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
        allExams[0]?.id ||
        "";
      if (initialId) {
        setSelectedExamId(initialId);
        STORAGE.setActiveExamId(initialId);
        loadPlanState(initialId, "");
      }
    })();
  }, [requestedExamId, loadPlanState]);

  const handleExamChange = (val) => {
    setSelectedExamId(val);
    STORAGE.setActiveExamId(val);
    loadPlanState(val, "");
  };

  const handleGenChange = (val) => {
    setSelectedGen(val);
    loadPlanState(selectedExamId, val);
  };

  const activeExam = exams.find((e) => e.id === selectedExamId);
  const activeRoom = currentPlan?.rooms?.find((r) => r.roomNumber === selectedRoomNo) || currentPlan?.rooms?.[0];

  const subjectsInRoom = [];
  if (activeRoom?.grid) {
    const seen = new Set();
    for (const row of activeRoom.grid) {
      for (const cell of row) {
        if (cell?.subject && !seen.has(cell.subject)) {
          seen.add(cell.subject);
          subjectsInRoom.push(cell.subject);
        }
      }
    }
  }

  const conflictSeatSet = new Set();
  if (currentPlan?.conflicts) {
    currentPlan.conflicts.forEach((c) => {
      if (c.roomNumber === activeRoom?.roomNumber && c.seat) conflictSeatSet.add(c.seat);
      if (c.roomNumber === activeRoom?.roomNumber && c.neighborSeat) conflictSeatSet.add(c.neighborSeat);
    });
  }

  const handleSeatClick = (rIdx, cIdx, occupant) => {
    setSelectedSeat({
      roomNumber: activeRoom.roomNumber,
      row: rIdx,
      col: cIdx,
      seatCode: seatLabel(rIdx, cIdx),
      occupant,
    });
    setTargetRoom(activeRoom.roomNumber);
    setTargetRow(rIdx);
    setTargetCol(cIdx);
    setOverrideConflict(null);
  };

  const handleOverride = async (force = false) => {
    if (!selectedSeat?.occupant) return;
    const rollNo = selectedSeat.occupant.rollNo;
    const res = force
      ? await Seating.forceOverrideSeat(targetRoom, targetRow, targetCol, rollNo, selectedExamId, selectedGen)
      : await Seating.overrideSeat(targetRoom, targetRow, targetCol, rollNo, selectedExamId, selectedGen);

    if (!res.ok && res.conflict) {
      setOverrideConflict({ message: res.message, suggestions: res.suggestions || [] });
      showToast(res.message, "warning");
      return;
    }
    if (!res.ok) {
      showToast(res.message || "Override failed.", "error");
      return;
    }
    showToast(res.message || "Seat updated successfully.", "success");
    setOverrideConflict(null);
    loadPlanState(selectedExamId, selectedGen);
  };

  const handlePrint = () => {
    if (!currentPlan) {
      showToast("No seating plan to print.", "warning");
      return;
    }
    ExportUtil.printSeatingPlan(currentPlan);
  };

  const handleCSV = () => {
    if (!currentPlan) {
      showToast("No seating plan to export.", "warning");
      return;
    }
    ExportUtil.exportSeatingCSV(currentPlan);
  };

  return (
    <AdminLayout title="Interactive Seating Plan">
      {/* TOP MULTI-EXAM & GENERATION TOOLBAR */}
      <div className="exam-gen-toolbar no-print">
        <div className="toolbar-field-wrap" style={{ minWidth: 220 }}>
          <span className="toolbar-field-label">Select Examination</span>
          <select
            className="form-select"
            style={{ fontWeight: 700 }}
            value={selectedExamId}
            onChange={(e) => handleExamChange(e.target.value)}
          >
            {exams.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({formatDate(ex.date)})
              </option>
            ))}
          </select>
        </div>

        <div className="toolbar-field-wrap" style={{ minWidth: 180 }}>
          <span className="toolbar-field-label">Select Generation</span>
          <select
            className="form-select"
            style={{ fontWeight: 700 }}
            value={selectedGen}
            onChange={(e) => handleGenChange(e.target.value)}
            disabled={generations.length === 0}
          >
            {generations.length === 0 ? (
              <option value="">No plans</option>
            ) : (
              generations.map((g) => (
                <option key={g.id} value={g.generation}>
                  Gen #{g.generation} {g.isActive ? "(Active)" : ""}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="toolbar-field-wrap" style={{ minWidth: 160 }}>
          <span className="toolbar-field-label">Select Room</span>
          <select
            className="form-select"
            style={{ fontWeight: 700 }}
            value={selectedRoomNo}
            onChange={(e) => {
              setSelectedRoomNo(e.target.value);
              setSelectedSeat(null);
            }}
            disabled={!currentPlan?.rooms?.length}
          >
            {(currentPlan?.rooms || []).map((r) => {
              const occ = r.occupied ?? (r.grid ? r.grid.flat().filter(Boolean).length : 0);
              return (
                <option key={r.roomNumber} value={r.roomNumber}>
                  {r.roomNumber} ({occ}/{r.capacity})
                </option>
              );
            })}
          </select>
        </div>

        <div className="toolbar-field-wrap" style={{ flex: 1, minWidth: 200 }}>
          <span className="toolbar-field-label">Student Search</span>
          <div className="search-input-wrap" style={{ width: "100%" }}>
            <span className="search-icon">🔎</span>
            <input
              className="form-input"
              placeholder="Search by student roll number..."
              value={searchRoll}
              onChange={(e) => setSearchRoll(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: 8, alignSelf: "flex-end" }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={handlePrint}>
            🖨 Print Hall Sheet
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleCSV}>
            ⬇ Export Full CSV
          </button>
        </div>
      </div>

      {/* EXAM INFORMATION HEADER CARD */}
      {currentPlan && (
        <div className="card mb-20">
          <div className="card-title mb-12">Exam Information &amp; Validity Overview</div>
          <div className="seat-hero-grid" style={{ gridTemplateColumns: "repeat(6, 1fr)", marginTop: 0 }}>
            <div className="seat-hero-field">
              <div className="field-label">Examination</div>
              <div className="field-value" style={{ fontSize: 14 }}>
                {activeExam?.name || currentPlan.examName}
              </div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Generation</div>
              <div className="field-value">Gen #{currentPlan.generation}</div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Assigned</div>
              <div className="field-value">{currentPlan.stats?.totalAssigned ?? 0}</div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Unassigned</div>
              <div className="field-value">{currentPlan.stats?.totalUnassigned ?? 0}</div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Conflicts</div>
              <div className="field-value">{currentPlan.conflicts?.length ?? 0}</div>
            </div>
            <div className="seat-hero-field">
              <div className="field-label">Validity</div>
              <div className="field-value">{Math.round(currentPlan.stats?.validityPercentage ?? 100)}%</div>
            </div>
          </div>
        </div>
      )}

      {!currentPlan ? (
        <div className="empty-state card">
          <div className="empty-icon">🗺</div>
          <div className="empty-title">No seating plan generated for {activeExam?.name || "this exam"}</div>
          <div className="empty-desc">Generate an automated seating plan first to inspect the room matrix.</div>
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
          <div className="content-grid">
            <div className="card" style={{ textAlign: "center" }}>
              <div className="front-back-wrap">
                <span className="front-back-label">FRONT · BLACKBOARD / PODIUM</span>
              </div>

              <div className="seating-grid-wrap">
                <div
                  className="seating-grid"
                  style={{
                    gridTemplateColumns: `repeat(${activeRoom?.cols || 10}, 80px)`,
                  }}
                >
                  {(activeRoom?.grid || []).map((row, rIdx) =>
                    row.map((occupant, cIdx) => {
                      const code = seatLabel(rIdx, cIdx);
                      const isConflict = conflictSeatSet.has(code);
                      const isSelected =
                        selectedSeat?.roomNumber === activeRoom.roomNumber &&
                        selectedSeat?.row === rIdx &&
                        selectedSeat?.col === cIdx;
                      const isMatch =
                        searchRoll.trim() &&
                        occupant?.rollNo?.toLowerCase().includes(searchRoll.trim().toLowerCase());
                      const color = occupant ? subjectColor(occupant.subject) : null;

                      return (
                        <button
                          key={code}
                          type="button"
                          onClick={() => handleSeatClick(rIdx, cIdx, occupant)}
                          className={`seat-tile ${occupant ? "" : "empty"} ${
                            isConflict ? "conflict-seat" : ""
                          } ${isSelected ? "selected-seat" : ""} ${isMatch ? "search-hit" : ""}`}
                          title={occupant ? `${code}: ${occupant.name} (${occupant.rollNo})` : `${code}: Empty`}
                        >
                          <span className="seat-num">{code}</span>
                          {occupant ? (
                            <>
                              <span
                                className="seat-subject"
                                style={{ background: isConflict ? "var(--color-error)" : color }}
                              >
                                {occupant.subject}
                              </span>
                              <span className="seat-roll">{occupant.rollNo}</span>
                            </>
                          ) : (
                            <span className="seat-roll">Empty</span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="front-back-wrap">
                <span className="front-back-label">BACK OF ROOM</span>
              </div>

              <div className="legend-wrap">
                {subjectsInRoom.map((sub) => (
                  <span key={sub} className="legend-item">
                    <i className="legend-dot" style={{ background: subjectColor(sub) }} />
                    {sub}
                  </span>
                ))}
              </div>
            </div>

            {/* SEAT INSPECTOR & OVERRIDE PANEL */}
            <div className="card no-print">
              <div className="card-title">Seat Inspector &amp; Override</div>
              {!selectedSeat ? (
                <div className="empty-state">
                  <div className="empty-icon">🪑</div>
                  <div className="empty-title">No seat selected</div>
                  <div className="empty-desc">
                    Click any seat in the grid to view student details, detect conflicts or reassign positions.
                  </div>
                </div>
              ) : (
                <div>
                  <div className="seat-hero-grid" style={{ gridTemplateColumns: "1fr 1fr", marginBottom: 14 }}>
                    <div className="seat-hero-field">
                      <div className="field-label">Room</div>
                      <div className="field-value">{selectedSeat.roomNumber}</div>
                    </div>
                    <div className="seat-hero-field">
                      <div className="field-label">Seat Code</div>
                      <div className="field-value">{selectedSeat.seatCode}</div>
                    </div>
                  </div>

                  {selectedSeat.occupant ? (
                    <>
                      <div style={{ marginBottom: 16, fontSize: 13.5, lineHeight: 1.7 }}>
                        <div>
                          <strong>Student:</strong> {selectedSeat.occupant.name}
                        </div>
                        <div>
                          <strong>Roll No:</strong> {selectedSeat.occupant.rollNo}
                        </div>
                        <div>
                          <strong>Subject:</strong>{" "}
                          <span
                            className="badge"
                            style={{
                              background: `${subjectColor(selectedSeat.occupant.subject)}22`,
                              color: subjectColor(selectedSeat.occupant.subject),
                            }}
                          >
                            {selectedSeat.occupant.subject}
                          </span>
                        </div>
                      </div>

                      <div
                        style={{
                          borderTop: "1px solid var(--line)",
                          paddingTop: 14,
                          marginTop: 14,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 10 }}>
                          Move / Swap Candidate
                        </div>
                        <div className="form-group">
                          <label className="form-label">Target Room</label>
                          <select
                            className="form-select"
                            value={targetRoom}
                            onChange={(e) => setTargetRoom(e.target.value)}
                          >
                            {(currentPlan.rooms || []).map((r) => (
                              <option key={r.roomNumber} value={r.roomNumber}>
                                {r.roomNumber}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="form-row">
                          <div className="form-group">
                            <label className="form-label">Row (0-based)</label>
                            <input
                              className="form-input"
                              type="number"
                              min="0"
                              max={(activeRoom?.rows || 5) - 1}
                              value={targetRow}
                              onChange={(e) => setTargetRow(Number(e.target.value))}
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Col (0-based)</label>
                            <input
                              className="form-input"
                              type="number"
                              min="0"
                              max={(activeRoom?.cols || 10) - 1}
                              value={targetCol}
                              onChange={(e) => setTargetCol(Number(e.target.value))}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          className="btn btn-primary btn-block"
                          onClick={() => handleOverride(false)}
                        >
                          Apply Seat Override
                        </button>

                        {overrideConflict && (
                          <div className="mt-14">
                            <div className="auth-alert error show" style={{ marginBottom: 10 }}>
                              {overrideConflict.message}
                            </div>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm btn-block mb-14"
                              onClick={() => handleOverride(true)}
                            >
                              Force Override Anyway
                            </button>
                            {overrideConflict.suggestions?.length > 0 && (
                              <div className="text-sm">
                                <strong>Suggested Conflict-Free Seats:</strong>
                                <div className="flex-gap mt-8" style={{ flexWrap: "wrap" }}>
                                  {overrideConflict.suggestions.slice(0, 6).map((s, idx) => (
                                    <button
                                      key={idx}
                                      type="button"
                                      className="btn btn-outline btn-sm"
                                      onClick={() => {
                                        setTargetRoom(s.roomNumber);
                                        setTargetRow(s.row);
                                        setTargetCol(s.col);
                                      }}
                                    >
                                      {s.roomNumber} · {s.seat}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-dim">This desk is currently unassigned.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* GENERATION HISTORY CARD */}
          <div className="generation-history-card no-print">
            <div className="card-title" style={{ marginBottom: 4 }}>
              Generation History
            </div>
            <div className="card-subtitle mb-14">History of all generated plan versions for this examination</div>
            {generations.map((g) => (
              <div
                key={g.id}
                className={`gen-history-item ${String(g.generation) === selectedGen ? "is-active" : ""}`}
              >
                <div>
                  <strong>Generation #{g.generation}</strong>{" "}
                  {g.isActive && <span className="badge badge-success">Active</span>}
                  <div className="text-sm text-dim">
                    {g.generatedAt ? new Date(g.generatedAt).toLocaleString() : ""} ·{" "}
                    {g.stats?.totalAssigned ?? 0} assigned · {g.conflicts?.length ?? 0} conflicts
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleGenChange(String(g.generation))}
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </AdminLayout>
  );
}
