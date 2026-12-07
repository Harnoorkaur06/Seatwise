import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ role, children }) {
  const { isAdmin, isStudent } = useAuth();

  if (role === "admin" && !isAdmin) {
    return <Navigate to="/admin-login" replace />;
  }

  if (role === "student" && !isStudent) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
