import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AdminLayout from "../../components/AdminLayout.jsx";
import { Exams } from "../../lib/exams.js";
import { STORAGE } from "../../lib/storage.js";
import { formatDate, formatTime, showToast } from "../../lib/utils.js";

export default function ManageExamsPage() {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: "", date: "", time: "", semester: "", duration: "" });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadExams = useCallback(async () => {
    await STORAGE.sync();
    setExams(Exams.all());
  }, []);

  useEffect(() => {
    loadExams();
  }, [loadExams]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({ name: "", date: "", time: "", semester: "5th Semester", duration: "2 Hours" });
    setModalOpen(true);
  };

  const openEditModal = (exam) => {
    setEditingId(exam.id);
    setForm({
      name: exam.name || "",
      date: exam.date || "",
      time: exam.time || "",
      semester: exam.semester || "",
      duration: exam.duration || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = editingId ? await Exams.update(editingId, form) : await Exams.add(form);
    setSaving(false);

    if (!res.ok) {
      showToast(res.message || "Failed to save examination.", "error");
      return;
    }
    showToast(res.message || "Examination saved.", "success");
    setModalOpen(false);
    setExams(Exams.all());
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await Exams.remove(confirmDelete.id);
    setConfirmDelete(null);
    if (!res.ok) {
      showToast(res.message || "Failed to delete examination.", "error");
      return;
    }
    showToast("Examination removed.", "success");
    setExams(Exams.all());
  };

  return (
    <AdminLayout title="Examination Management">
      <div className="table-container" style={{ minHeight: "calc(100vh - 130px)" }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ink)" }}>All Examinations</div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Create, update, generate seating, and configure active exam schedules
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            + Create Examination
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Exam Name</th>
                <th>Semester</th>
                <th>Date</th>
                <th>Time</th>
                <th>Duration</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {exams.map((ex) => (
                <tr key={ex.id}>
                  <td style={{ fontWeight: 700, color: "var(--ink)" }}>{ex.name}</td>
                  <td>
                    <span className="badge badge-primary">{ex.semester || "5th Semester"}</span>
                  </td>
                  <td>{formatDate(ex.date)}</td>
                  <td>{formatTime(ex.time)}</td>
                  <td>{ex.duration || "2 Hours"}</td>
                  <td style={{ textAlign: "right" }}>
                    <div className="flex-gap" style={{ justifyContent: "flex-end" }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => {
                          STORAGE.setActiveExamId(ex.id);
                          navigate(`/generate-seating?examId=${encodeURIComponent(ex.id)}`);
                        }}
                      >
                        ⚡ Seating
                      </button>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEditModal(ex)}>
                        Edit
                      </button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmDelete(ex)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {exams.length === 0 && (
            <div className="table-empty">
              <div className="empty-icon">📘</div>
              <div className="empty-title">No examinations scheduled yet</div>
              <div className="empty-desc">Click &ldquo;Create Examination&rdquo; to add your first session.</div>
            </div>
          )}
        </div>
      </div>

      {/* Create / Edit Exam Modal */}
      {modalOpen && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingId ? "Edit Examination" : "Create Examination"}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="exam-name">
                    Examination Name
                  </label>
                  <input
                    className="form-input"
                    id="exam-name"
                    placeholder="e.g. CNDC / PA / DBMS"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-date">
                      Date
                    </label>
                    <input
                      className="form-input"
                      type="date"
                      id="exam-date"
                      required
                      value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-time">
                      Time
                    </label>
                    <input
                      className="form-input"
                      type="time"
                      id="exam-time"
                      required
                      value={form.time}
                      onChange={(e) => setForm({ ...form, time: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-semester">
                      Semester
                    </label>
                    <input
                      className="form-input"
                      id="exam-semester"
                      placeholder="e.g. 5th Semester"
                      value={form.semester}
                      onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="exam-duration">
                      Duration
                    </label>
                    <input
                      className="form-input"
                      id="exam-duration"
                      placeholder="e.g. 2 Hours"
                      value={form.duration}
                      onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Examination"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmDelete(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Confirm Action</h3>
              <button type="button" className="modal-close" onClick={() => setConfirmDelete(null)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p className="text-dim text-sm">
                Are you sure you want to delete examination <strong>{confirmDelete.name}</strong>? Associated seating
                plans will also be removed.
              </p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
              <button type="button" className="btn btn-danger" onClick={handleDelete}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
