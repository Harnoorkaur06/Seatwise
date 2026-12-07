import React, { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { Exams } from "../../lib/exams.js";
import { Seating } from "../../lib/seating.js";
import { STORAGE } from "../../lib/storage.js";
import { formatDate } from "../../lib/utils.js";

export default function MySeatPage() {
  const { user, syncData } = useAuth();
  const [searchParams] = useSearchParams();
  const requestedExamId = searchParams.get("examId");

  const [exams, setExams] = useState([]);
  const [selectedExamId, setSelectedExamId] = useState("");

  useEffect(() => {
    const load = () => {
      const all = Exams.all();
      setExams(all);
      if (all.length > 0) {
        const active = Exams.activeExam(user?.rollNo);
        const initialId =
          (requestedExamId && all.some((e) => e.id === requestedExamId) && requestedExamId) ||
          active?.id ||
          all[0].id;
        setSelectedExamId((prev) => (prev && all.some((e) => e.id === prev) ? prev : initialId));
      }
    };
    load();
    syncData().then(load);
  }, [syncData, requestedExamId, user?.rollNo]);

  const exam = exams.find((e) => e.id === selectedExamId) || exams[0] || null;
  const plan = exam ? Seating.getCurrentPlan(exam.id) : null;
  const seat = user?.rollNo && exam ? Seating.findByRollNo(user.rollNo, exam.id) : null;

  const studentName = (user?.name || "HARNOOR KAUR").toUpperCase();
  const rawRoll = (user?.rollNo || "").toString().trim().toUpperCase();
  const universityId =
    rawRoll && rawRoll !== studentName && rawRoll !== "STUDENT" && rawRoll !== "UNLINKED"
      ? rawRoll
      : STORAGE._getUniversityId(user, 1);
  const classBranch = (
    user?.classBranch || (user?.course ? `2024-BE-${user.course}-4 SEM` : "2024-BE-CSE-AI-4 SEM")
  ).toUpperCase();
  const departmentName =
    user?.department ||
    "Department of Computer Science & Engineering (Artificial Intelligence & Machine Learning)";
  const defaultCourses = ["24APS4101", "24CAI0201", "24CAI0202", "24CAI0203", "24CAI0204", "24UNI0124"];
  const courseCodes = (
    user?.coursesList && Array.isArray(user.coursesList) && user.coursesList.length > 0
      ? user.coursesList
      : defaultCourses
  ).slice(0, 6);

  const examYear = exam?.date ? new Date(exam.date).getFullYear() : "2026";
  const sessionText = `Jan/Jun${examYear}`;

  return (
    <StudentLayout title="Official Examination Admit Card">
      {/* TOP ACTION & EXAM SELECTOR BAR */}
      <div className="admit-actions-toolbar no-print">
        <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 260 }}>
          <label
            htmlFor="exam-select"
            style={{ fontWeight: 800, fontSize: 13, color: "var(--ink)", whiteSpace: "nowrap" }}
          >
            Select Session:
          </label>
          <select
            id="exam-select"
            className="form-select"
            style={{ fontWeight: 700, fontSize: 13.5, padding: "8px 12px", borderColor: "var(--accent-border)" }}
            value={selectedExamId}
            onChange={(e) => {
              setSelectedExamId(e.target.value);
              STORAGE.setActiveExamId(e.target.value);
            }}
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
        {plan && seat && (
          <div style={{ display: "flex", gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => window.print()}
              style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
              <span>🖨</span> Download / Print Admit Card (PDF)
            </button>
          </div>
        )}
      </div>

      {!user?.rollNo ? (
        <div className="empty-state card">
          <div className="empty-icon">👤</div>
          <div className="empty-title">Roll Number Unlinked</div>
          <div className="empty-desc">
            Your profile does not have a University Roll Number linked yet. Please visit your profile settings to link
            your roll number.
          </div>
          <Link to="/profile" className="btn btn-primary mt-14" style={{ display: "inline-flex" }}>
            Go to Profile
          </Link>
        </div>
      ) : !plan || !seat ? (
        <div className="empty-state card">
          <div className="empty-icon" style={{ fontSize: 42, marginBottom: 8 }}>
            🪑
          </div>
          <div className="empty-title" style={{ fontSize: 19, fontWeight: 800, color: "var(--ink)" }}>
            No Seat Allotted
          </div>
          <div
            className="empty-desc"
            style={{ maxWidth: 520, margin: "8px auto 0", fontSize: 13.5, lineHeight: 1.55 }}
          >
            {!plan ? (
              <>
                Seating plan has not been generated by the administrator for{" "}
                <strong>{exam ? exam.name : "this examination"}</strong> yet. Admit cards are only generated once the
                admin publishes the seating arrangement.
              </>
            ) : (
              <>
                You have not been allotted a seat in the generated seating plan for{" "}
                <strong>{exam ? exam.name : "this examination"}</strong>.
              </>
            )}
          </div>
          <div style={{ marginTop: 20, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link to="/my-exams" className="btn btn-outline" style={{ display: "inline-flex" }}>
              📘 View Exam Schedule
            </Link>
            <Link to="/user-dashboard" className="btn btn-primary" style={{ display: "inline-flex" }}>
              🏠 Return to Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <div className="chitkara-admit-card-container">
          <div className="chitkara-admit-card" id="admit-card-document">
            {/* HEADER */}
            <div className="admit-header-row">
              <div className="admit-brand-col">
                <img
                  src="/assets/chitkara-university-logo.png"
                  alt="Chitkara University"
                  className="admit-univ-logo"
                />
              </div>

              <div className="admit-title-col">
                <div className="admit-main-title">ADMIT CARD</div>
                <div className="admit-sub-title">End Term Examination</div>
                <div className="admit-session-title">{sessionText}</div>
              </div>
            </div>

            {/* STUDENT INFO MATRIX & PASSPORT PHOTO */}
            <div className="admit-body-grid">
              <div className="admit-student-info">
                <div className="admit-info-row">
                  <div className="admit-info-label">Name of Student</div>
                  <div className="admit-info-colon">:</div>
                  <div className="admit-info-val">{studentName}</div>
                </div>
                <div className="admit-info-row">
                  <div className="admit-info-label">University ID</div>
                  <div className="admit-info-colon">:</div>
                  <div className="admit-info-val">{universityId}</div>
                </div>
                <div className="admit-info-row">
                  <div className="admit-info-label">Class/Branch</div>
                  <div className="admit-info-colon">:</div>
                  <div className="admit-info-val">{classBranch}</div>
                </div>
                <div className="admit-info-row">
                  <div className="admit-info-label">Venue / Seat</div>
                  <div className="admit-info-colon">:</div>
                  <div className="admit-info-val">
                    {seat.roomNumber} · Seat {seat.seat} (Row {seat.row + 1}, Col {seat.col + 1})
                  </div>
                </div>
              </div>

              <div className="admit-photo-box">
                {user?.avatar ? (
                  <img src={user.avatar} alt="Candidate Photo" />
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      width: "100%",
                      height: "100%",
                      background: "#f1f5f9",
                    }}
                  >
                    <svg width="46" height="46" viewBox="0 0 24 24" fill="#94a3b8">
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                    <span style={{ fontSize: 9.5, fontWeight: 800, color: "#64748b", marginTop: 4, textTransform: "uppercase" }}>
                      Photo
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* COURSES APPEARING FOR TABLE */}
            <div className="admit-courses-table-container">
              <table className="admit-courses-table">
                <thead>
                  <tr>
                    <th className="type-label-cell" style={{ width: 130, background: "#f8fafc" }}>
                      Course Code
                    </th>
                    {courseCodes.map((code) => (
                      <th key={code} className="course-code-cell">
                        {code}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="sign-label-cell">Invigilator Sign.</td>
                    {courseCodes.map((code) => (
                      <td key={code} className="sign-box-cell" />
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* MANDATORY NOTES & DEBARRED NOTICE */}
            <div className="admit-instructions-block">
              <div className="admit-debarred-notice">
                You are allowed to sit for End Term Examination only if your name is not in the Debarred list from your
                Department.
              </div>
              <div className="admit-notes-title">Note:</div>
              <ul className="admit-notes-list">
                <li>Carrying of Admit Card is Mandatory in the examination hall.</li>
                <li>
                  In case of lost of Admit Card, duplicate will be issued on payment of Rs. 500 from the DOE office.
                </li>
              </ul>
            </div>

            {/* FOOTER / OFFICIAL DEAN SEAL */}
            <div className="admit-footer-wrap">
              <div className="admit-dept-info">
                <div className="admit-dept-title">{departmentName}</div>
                <div className="admit-univ-location">Chitkara University, Punjab</div>

                <div className="admit-stamp-box">
                  <div className="admit-circular-seal">
                    <div className="seal-text-top">CHITKARA UNIVERSITY</div>
                    <div className="seal-text-center">
                      OFFICE OF DEAN
                      <br />
                      (EXAMINATIONS)
                    </div>
                    <div className="seal-text-bottom">OFFICIAL SEAL</div>
                  </div>
                  <div>
                    <div style={{ fontSize: 12.5, fontWeight: 800, color: "#1e40af" }}>
                      Office of Dean (Examinations)
                    </div>
                    <div style={{ fontSize: 10, fontWeight: 700, color: "#6b7280" }}>Controller of Examinations</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </StudentLayout>
  );
}
