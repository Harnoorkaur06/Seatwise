import React, { useState, useEffect, useCallback } from "react";
import AdminLayout from "../../components/AdminLayout.jsx";
import { Rooms } from "../../lib/rooms.js";
import { STORAGE } from "../../lib/storage.js";
import { showToast } from "../../lib/utils.js";

export default function RoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [form, setForm] = useState({ roomNumber: "", rows: 5, cols: 10 });
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadRooms = useCallback(async () => {
    await STORAGE.sync();
    setRooms(Rooms.all());
  }, []);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const openAdd = () => {
    setEditingRoom(null);
    setForm({ roomNumber: "", rows: 5, cols: 10 });
    setModalOpen(true);
  };

  const openEdit = (room) => {
    setEditingRoom(room.roomNumber);
    setForm({ roomNumber: room.roomNumber, rows: room.rows, cols: room.cols });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = editingRoom
      ? await Rooms.update(editingRoom, { rows: form.rows, cols: form.cols })
      : await Rooms.add(form);
    setSaving(false);

    if (!res.ok) {
      showToast(res.message || "Failed to save room.", "error");
      return;
    }
    showToast(res.message || "Room saved.", "success");
    setModalOpen(false);
    setRooms(Rooms.all());
  };

  const handleDelete = async () => {
    if (!confirmDelete) return;
    const res = await Rooms.remove(confirmDelete.roomNumber);
    setConfirmDelete(null);
    if (!res.ok) {
      showToast(res.message || "Failed to delete room.", "error");
      return;
    }
    showToast("Room removed.", "success");
    setRooms(Rooms.all());
  };

  const totalCap = rooms.reduce((sum, r) => sum + (r.capacity || Number(r.rows) * Number(r.cols) || 0), 0);
  const previewCap = Math.max(0, (Number(form.rows) || 0) * (Number(form.cols) || 0));

  return (
    <AdminLayout title="Manage Examination Rooms">
      <div className="table-container" style={{ minHeight: "calc(100vh - 130px)" }}>
        <div className="table-toolbar">
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: "var(--ink)" }}>
              Examination Halls &amp; Classrooms
            </div>
            <div style={{ fontSize: 12, color: "var(--muted)" }}>
              Total Capacity: {totalCap} seats across {rooms.length} configured room(s)
            </div>
          </div>
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            + Add Room
          </button>
        </div>

        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Room Number</th>
                <th>Layout (Rows × Columns)</th>
                <th>Capacity</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rooms.map((r) => (
                <tr key={r.roomNumber}>
                  <td style={{ fontWeight: 700, color: "var(--ink)" }}>{r.roomNumber}</td>
                  <td>
                    {r.rows} rows × {r.cols} columns
                  </td>
                  <td>
                    <span className="badge badge-primary">{r.capacity} seats</span>
                  </td>
                  <td style={{ textAlign: "right" }}>
                    <div className="flex-gap" style={{ justifyContent: "flex-end" }}>
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => openEdit(r)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => setConfirmDelete(r)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {rooms.length === 0 && (
            <div className="table-empty">
              <div className="empty-icon">🏫</div>
              <div className="empty-title">No rooms configured yet</div>
              <div className="empty-desc">Add examination rooms or halls to start seating allocation.</div>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Room Modal */}
      {modalOpen && (
        <div
          className="modal-overlay open"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>{editingRoom ? "Edit Room" : "Add Room"}</h3>
              <button type="button" className="modal-close" onClick={() => setModalOpen(false)}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSave}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label" htmlFor="room-number">
                    Room Number / Name
                  </label>
                  <input
                    className="form-input"
                    id="room-number"
                    placeholder="e.g. LH-101"
                    required
                    disabled={!!editingRoom}
                    value={form.roomNumber}
                    onChange={(e) => setForm({ ...form, roomNumber: e.target.value })}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label" htmlFor="room-rows">
                      Number of Rows
                    </label>
                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      max="50"
                      id="room-rows"
                      required
                      value={form.rows}
                      onChange={(e) => setForm({ ...form, rows: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="room-cols">
                      Number of Columns
                    </label>
                    <input
                      className="form-input"
                      type="number"
                      min="1"
                      max="50"
                      id="room-cols"
                      required
                      value={form.cols}
                      onChange={(e) => setForm({ ...form, cols: e.target.value })}
                    />
                  </div>
                </div>
                <div
                  className="form-hint"
                  style={{
                    background: "rgba(154,59,185,0.06)",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "1px solid rgba(154,59,185,0.12)",
                  }}
                >
                  Calculated Capacity: Rows × Columns ={" "}
                  <strong style={{ color: "var(--purple-4)" }}>{previewCap}</strong> seats
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Room"}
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
                Are you sure you want to delete room <strong>{confirmDelete.roomNumber}</strong>?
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
