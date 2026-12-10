import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { showToast } from "../lib/utils.js";

export default function UserMenu({ fallbackName = "User" }) {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("click", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const handleLogout = async (e) => {
    e.stopPropagation();
    setOpen(false);
    await logout();
    showToast("You have been logged out.", "info");
    navigate("/portal");
  };

  const displayName = user ? user.name : fallbackName;
  const roleText = isAdmin
    ? "Administrator"
    : user?.rollNo
    ? `Student (${user.rollNo})`
    : "Student";

  return (
    <div className="user-menu-wrap" ref={wrapRef}>
      <div
        className={`user-chip ${open ? "is-open" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") setOpen((v) => !v);
        }}
      >
        <div className="user-avatar">
          {user?.avatar ? (
            <img
              src={user.avatar}
              style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "50%" }}
              alt="Profile"
            />
          ) : (
            displayName.charAt(0).toUpperCase()
          )}
        </div>
        <span>{displayName}</span>
        <span className="user-chip-arrow">▼</span>
      </div>

      <div className={`user-dropdown-menu ${open ? "show" : ""}`}>
        <div className="user-dropdown-header">
          <div className="user-dropdown-name">{user ? user.name : "Guest User"}</div>
          <div className="user-dropdown-email">{user ? user.email : ""}</div>
          <span className="user-dropdown-badge">{roleText}</span>
        </div>

        {!isAdmin ? (
          <>
            <Link className="user-dropdown-item" to="/user-dashboard" onClick={() => setOpen(false)}>
              <span>🏠</span> Dashboard
            </Link>
            <Link className="user-dropdown-item" to="/my-seat" onClick={() => setOpen(false)}>
              <span>🎫</span> Admit Card
            </Link>
            <Link className="user-dropdown-item" to="/profile" onClick={() => setOpen(false)}>
              <span>👤</span> Profile Settings
            </Link>
          </>
        ) : (
          <>
            <Link className="user-dropdown-item" to="/admin-dashboard" onClick={() => setOpen(false)}>
              <span>🏠</span> Dashboard
            </Link>
            <Link className="user-dropdown-item" to="/students" onClick={() => setOpen(false)}>
              <span>👥</span> Manage Students
            </Link>
            <Link className="user-dropdown-item" to="/settings" onClick={() => setOpen(false)}>
              <span>⚙</span> Platform Settings
            </Link>
          </>
        )}

        <div className="user-dropdown-divider" />
        <button className="user-dropdown-item user-dropdown-logout" onClick={handleLogout}>
          <span>↩</span> Log Out
        </button>
      </div>
    </div>
  );
}
