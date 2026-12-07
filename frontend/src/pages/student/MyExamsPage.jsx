import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import StudentLayout from "../../components/StudentLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { Exams } from "../../lib/exams.js";
import { Seating } from "../../lib/seating.js";
import { STORAGE } from "../../lib/storage.js";
import { formatDate, formatTime } from "../../lib/utils.js";

export default function MyExamsPage() {
  const { user, syncData } = useAuth();
  const [exams, setExams] = useState([]);

  useEffect(() => {
    setExams(Exams.all());
    syncData().then(() => setExams(Exams.all()));
  }, [syncData]);

  const rollNo = user?.rollNo || "";

  return (
    <StudentLayout title="My Exam Schedule & Passes" showNotifications>
      <div className="table-container" style={{ minHeight: "calc(100vh - 130px)" }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ink)" }}>Scheduled Examinations</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Your registered exam timetable and allocated hall / desk status
            </div>
          </div>
          <Link to="/my-seat" className="btn btn-primary btn-sm">
            🎫 View Admit Card
          </Link>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Examination</th>
                <th>Date</th>
                <th>Time</th>
                <th>Duration</th>
                <th>Assigned Hall</th>
                <th>Seat Code</th>
                <th style={{ textAlign: "right" }}>Admit Card</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((ex) => {
                const seat = rollNo ? Seating.findByRollNo(rollNo, ex.id) : null;
                return (
                  <tr key={ex.id}>
                    <td style={{ fontWeight: 700, color: "var(--ink)" }}>{ex.name}</td>
                    <td>{formatDate(ex.date)}</td>
                    <td>{formatTime(ex.time)}</td>
                    <td>{ex.duration || "2 Hours"}</td>
                    <td>
                      {seat ? (
                        <span className="badge badge-primary">{seat.roomNumber}</span>
                      ) : (
                        <span className="badge badge-warning">Pending</span>
                      )}
                    </td>
                    <td>
                      {seat ? (
                        <strong style={{ color: "var(--purple-4)" }}>{seat.seat}</strong>
                      ) : (
                        <span className="text-dim">--</span>
                      )}
                    </td>
                    <td style={{ textAlign: "right" }}>
                      <Link
                        to={`/my-seat?examId=${encodeURIComponent(ex.id)}`}
                        className="btn btn-outline btn-sm"
                        onClick={() => STORAGE.setActiveExamId(ex.id)}
                      >
                        {seat ? "Open Pass →" : "Check Status"}
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {exams.length === 0 && (
            <div className="table-empty">
              <div className="empty-icon">📘</div>
              <div className="empty-title">No examinations scheduled yet</div>
              <div className="empty-desc">Check back later for university exam timetable updates.</div>
            </div>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
