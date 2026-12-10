import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import { Students } from "../../lib/students.js";
import { STORAGE } from "../../lib/storage.js";
import { showToast } from "../../lib/utils.js";

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    rollNo: "",
    password: "",
    mobile: "",
    course: "",
    semester: "",
    disabled: "false",
  });

  const [jsonText, setJsonText] = useState("");
  const [uploadErrors, setUploadErrors] = useState([]);

  const loadStudents = useCallback(async () => {
    await STORAGE.sync();
    setStudents(Students.all());
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  const filtered = query.trim() ? Students.search(query) : students;
  const activeCount = students.filter((s) => !s.disabled).length;
  const disabledCount = students.filter((s) => s.disabled).length;

  const openAdd = () => {
    setEditingTarget(null);
    setForm({
      name: "",
      email: "",
      rollNo: "",
      password: "",
      mobile: "",
      course: "CSE-AI",
      semester: "5th Semester",
      disabled: "false",
    });
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setEditingTarget(s.id || s.rollNo);
    setForm({
      name: s.name || "",
      email: s.email || "",
      rollNo: s.rollNo || "",
      password: "",
      mobile: s.mobile || "",
      course: s.course || "",
      semester: s.semester || "",
      disabled: s.disabled ? "true" : "false",
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      name: form.name,
      email: form.email,
      rollNo: form.rollNo,
      mobile: form.mobile,
      course: form.course,
      semester: form.semester,
      disabled: form.disabled === "true",
    };
    if (form.password.trim()) payload.password = form.password.trim();

    const res = editingTarget
      ? await Students.update(editingTarget, payload)
      : await Students.add(payload);
    setSaving(false);

    if (!res.ok) {
      showToast(res.message || "Failed to save student.", "error");
      return;
    }
    showToast(res.message || "Student saved.", "success");
    setModalOpen(false);
    setStudents(Students.all());
  };

  const handleToggleDisable = async (s) => {
    const res = await Students.setDisabled(s.id || s.rollNo, !s.disabled);
    if (!res.ok) {
      showToast(res.message || "Failed to update status.", "error");
      return;
    }
    showToast(res.message, "success");
    setStudents(Students.all());
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await Students.remove(confirmDelete.id || confirmDelete.rollNo);
    setConfirmDelete(null);
    if (!res.ok) {
      showToast(res.message || "Failed to delete student.", "error");
      return;
    }
    showToast(res.message, "success");
    setStudents(Students.all());
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setJsonText(String(ev.target?.result || ""));
    reader.readAsText(file);
  };

  const handleImport = async () => {
    setUploadErrors([]);
    const res = await Students.importJSON(jsonText);
    if (!res.ok) {
      showToast(res.message || "Import failed.", "error");
      if (Array.isArray(res.errors)) setUploadErrors(res.errors);
      return;
    }
    showToast(res.message || "Roster imported successfully.", "success");
    setUploadOpen(false);
    setJsonText("");
    setStudents(Students.all());
  };

  return (
    <AdminLayout title="Student Directory & Account Management">
      {/* Status Counters */}
      <div className="stat-grid" style={{ gridTemplateColumns: "repeat(3, 1fr)", marginBottom: 20 }}>
        <div className="stat-card tint-1">
          <div className="stat-top">
            <div className="stat-icon-badge">🎓</div>
            <span className="stat-chip">Total</span>
          </div>
          <div className="stat-value">{students.length}</div>
          <div className="stat-label">Registered Students</div>
        </div>
        <div className="stat-card tint-2">
          <div className="stat-top">
            <div className="stat-icon-badge">✓</div>
            <span className="stat-chip">Active</span>
          </div>
          <div className="stat-value">{activeCount}</div>
          <div className="stat-label">Active Accounts</div>
        </div>
        <div className="stat-card tint-5">
          <div className="stat-top">
            <div className="stat-icon-badge">🔒</div>
            <span className="stat-chip">Disabled</span>
          </div>
          <div className="stat-value">{disabledCount}</div>
          <div className="stat-label">Suspended Accounts</div>
        </div>
      </div>

      <div className="table-container" style={{ minHeight: "calc(100vh - 240px)" }}>
        <div className="table-toolbar">
          <div className="search-input-wrap" style={{ minWidth: 320 }}>
            <span className="search-icon">🔎</span>
            <input
              className="form-input"
              placeholder="Search by name, roll number, email, course..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex-gap">
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setUploadOpen(true)}>
              ⬆ Upload JSON Roster
            </button>
            <button type="button" className="btn btn-primary" onClick={openAdd}>
              + Add Student
            </button>
          </div>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Roll Number</th>
                <th>Email Address</th>
                <th>Course / Branch</th>
                <th>Semester</th>
                <th>Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id || s.rollNo}>
                  <td style={{ fontWeight: 700, color: "var(--ink)" }}>{s.name}</td>
                  <td>
                    <span className="badge badge-primary">{s.rollNo}</span>
                  </td>
                  <td>{s.email}</td>
                  <td>{s.course || "-"}</td>
                  <td>{s.semester || "-"}</td>
                  <td>
                    {s.disabled ? (
                      <span className="badge badge-danger">Disabled</span>
                    ) : (
                      <span className="badge badge-success">Active</span>
                    )}
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="flex-gap" style={{ justifyContent: "flex-end" }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(s)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleToggleDisable(s)}
                      >
                        {s.disabled ? "Enable" : "Disable"}
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmDelete(s)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <div className="table-empty">
              <div className="empty-icon">🎓</div>
              <div className="empty-title">No students found</div>
              <div className="empty-desc">
                Click &ldquo;+ Add Student&rdquo; or upload a JSON roster to populate the student database.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Student Modal */}
      {modalOpen && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingTarget ? "Edit Student" : "Add Student"}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="student-name">
                    Full Name *
                  </label>
                  <input
                    className="form-input"
                    id="student-name"
                    placeholder="e.g. Rahul"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="student-email">
                      Email Address *
                    </label>
                    <input
                      className="form-input"
                      type="email"
                      id="student-email"
                      placeholder="e.g. rahul@student.com"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="student-rollno">
                      University Roll Number *
                    </label>
                    <input
                      className="form-input"
                      id="student-rollno"
                      placeholder="e.g. 23CSE101"
                      required
                      value={form.rollNo}
                      onChange={(e) => setForm({ ...form, rollNo: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="student-password">
                      Password {editingTarget ? "(leave blank to keep)" : "*"}
                    </label>
                    <input
                      className="form-input"
                      type="password"
                      id="student-password"
                      placeholder="e.g. student123"
                      required={!editingTarget}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="student-mobile">
                      Mobile Number
                    </label>
                    <input
                      className="form-input"
                      id="student-mobile"
                      placeholder="e.g. +91 9876543210"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="student-course">
                      Course / Branch
                    </label>
                    <input
                      className="form-input"
                      id="student-course"
                      placeholder="e.g. CSE-AI / CSE"
                      value={form.course}
                      onChange={(e) => setForm({ ...form, course: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="student-semester">
                      Semester
                    </label>
                    <input
                      className="form-input"
                      id="student-semester"
                      placeholder="e.g. 5th Semester"
                      value={form.semester}
                      onChange={(e) => setForm({ ...form, semester: e.target.value })}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="student-disabled">
                    Account Status
                  </label>
                  <select
                    className="form-select"
                    id="student-disabled"
                    value={form.disabled}
                    onChange={(e) => setForm({ ...form, disabled: e.target.value })}
                  >
                    <option value="false">Active</option>
                    <option value="true">Disabled</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Student"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Upload JSON Roster Modal */}
      {uploadOpen && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUploadOpen(false);
          }}
        >
          <div className="modal-box modal-wide">
            <div className="modal-header">
              <h3>Upload Students (JSON Roster)</h3>
              <button type="button" className="modal-close" onClick={() => setUploadOpen(false)}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <p className="text-sm text-dim mb-14">
                Upload a JSON file or paste a JSON array of student objects. Expected format:
              </p>
              <pre
                style={{
                  background: "rgba(154,59,185,0.06)",
                  border: "1px solid rgba(154,59,185,0.14)",
                  padding: "12px 14px",
                  borderRadius: 8,
                  fontSize: 12,
                  overflowX: "auto",
                  marginBottom: 14,
                  color: "var(--ink)",
                }}
              >
                {`[
  { "name": "Rahul", "rollNo": "23CSE101", "email": "rahul@student.com", "password": "student123", "course": "CSE-AI", "semester": "5th" },
  { "name": "Aman", "rollNo": "23CSE102", "email": "aman@student.com", "password": "student123", "course": "CSE", "semester": "5th" }
]`}
              </pre>
              <input type="file" accept=".json" className="form-input mb-14" onChange={handleFileChange} />
              <textarea
                className="form-textarea"
                rows={7}
                placeholder="Or paste JSON array content here..."
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
              />
              {uploadErrors.length > 0 && (
                <div className="mt-14">
                  <div className="form-error-text" style={{ fontWeight: 700, marginBottom: 6 }}>
                    Validation issues:
                  </div>
                  <ul
                    style={{
                      fontSize: 12,
                      color: "var(--color-error)",
                      paddingLeft: 18,
                      maxHeight: 120,
                      overflowY: "auto",
                    }}
                  >
                    {uploadErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setUploadOpen(false)}>
                Cancel
              </button>
              <button type="button" className="btn btn-primary" onClick={handleImport}>
                Import Roster
              </button>
            </div>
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
                Permanently remove student <strong>{confirmDelete.name}</strong> ({confirmDelete.rollNo})?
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
