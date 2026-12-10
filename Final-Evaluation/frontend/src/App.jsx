import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { SettingsProvider } from "./context/SettingsContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import LandingPage from "./pages/LandingPage.jsx";
import PortalPage from "./pages/PortalPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import AdminLoginPage from "./pages/AdminLoginPage.jsx";
import SetupPasswordPage from "./pages/SetupPasswordPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";

import AdminDashboardPage from "./pages/admin/AdminDashboardPage.jsx";
import ManageExamsPage from "./pages/admin/ManageExamsPage.jsx";
import StudentsPage from "./pages/admin/StudentsPage.jsx";
import RoomsPage from "./pages/admin/RoomsPage.jsx";
import GenerateSeatingPage from "./pages/admin/GenerateSeatingPage.jsx";
import SeatingPlanPage from "./pages/admin/SeatingPlanPage.jsx";
import ConflictsPage from "./pages/admin/ConflictsPage.jsx";
import ComplaintsPage from "./pages/admin/ComplaintsPage.jsx";
import SettingsPage from "./pages/admin/SettingsPage.jsx";

import UserDashboardPage from "./pages/student/UserDashboardPage.jsx";
import MyExamsPage from "./pages/student/MyExamsPage.jsx";
import MySeatPage from "./pages/student/MySeatPage.jsx";
import ProfilePage from "./pages/student/ProfilePage.jsx";
import UpdatePasswordPage from "./pages/student/UpdatePasswordPage.jsx";
import ComplaintPage from "./pages/student/ComplaintPage.jsx";
import PreferencesPage from "./pages/student/PreferencesPage.jsx";

export default function App() {
  return (
    <SettingsProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public / Auth Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/index.html" element={<LandingPage />} />
            <Route path="/portal" element={<PortalPage />} />
            <Route path="/portal.html" element={<PortalPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/login.html" element={<LoginPage />} />
            <Route path="/admin-login" element={<AdminLoginPage />} />
            <Route path="/admin-login.html" element={<AdminLoginPage />} />
            <Route path="/setup-password" element={<SetupPasswordPage />} />
            <Route path="/setup-password.html" element={<SetupPasswordPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/signup.html" element={<SignupPage />} />

            {/* Admin Portal Routes */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute role="admin">
                  <AdminDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/admin-dashboard.html" element={<Navigate to="/admin-dashboard" replace />} />

            <Route
              path="/manage-exams"
              element={
                <ProtectedRoute role="admin">
                  <ManageExamsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/manage-exams.html" element={<Navigate to="/manage-exams" replace />} />

            <Route
              path="/students"
              element={
                <ProtectedRoute role="admin">
                  <StudentsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/students.html" element={<Navigate to="/students" replace />} />
            <Route path="/manage-users.html" element={<Navigate to="/students" replace />} />

            <Route
              path="/rooms"
              element={
                <ProtectedRoute role="admin">
                  <RoomsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/rooms.html" element={<Navigate to="/rooms" replace />} />

            <Route
              path="/generate-seating"
              element={
                <ProtectedRoute role="admin">
                  <GenerateSeatingPage />
                </ProtectedRoute>
              }
            />
            <Route path="/generate-seating.html" element={<Navigate to="/generate-seating" replace />} />

            <Route
              path="/seating-plan"
              element={
                <ProtectedRoute role="admin">
                  <SeatingPlanPage />
                </ProtectedRoute>
              }
            />
            <Route path="/seating-plan.html" element={<Navigate to="/seating-plan" replace />} />

            <Route
              path="/conflicts"
              element={
                <ProtectedRoute role="admin">
                  <ConflictsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/conflicts.html" element={<Navigate to="/conflicts" replace />} />

            <Route
              path="/complaints"
              element={
                <ProtectedRoute role="admin">
                  <ComplaintsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/complaints.html" element={<Navigate to="/complaints" replace />} />

            <Route
              path="/settings"
              element={
                <ProtectedRoute role="admin">
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/settings.html" element={<Navigate to="/settings" replace />} />

            {/* Student Portal Routes */}
            <Route
              path="/user-dashboard"
              element={
                <ProtectedRoute role="student">
                  <UserDashboardPage />
                </ProtectedRoute>
              }
            />
            <Route path="/user-dashboard.html" element={<Navigate to="/user-dashboard" replace />} />

            <Route
              path="/my-exams"
              element={
                <ProtectedRoute role="student">
                  <MyExamsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/my-exams.html" element={<Navigate to="/my-exams" replace />} />

            <Route
              path="/my-seat"
              element={
                <ProtectedRoute role="student">
                  <MySeatPage />
                </ProtectedRoute>
              }
            />
            <Route path="/my-seat.html" element={<Navigate to="/my-seat" replace />} />

            <Route
              path="/profile"
              element={
                <ProtectedRoute role="student">
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/profile.html" element={<Navigate to="/profile" replace />} />
            <Route path="/mobile-number.html" element={<Navigate to="/profile" replace />} />

            <Route
              path="/update-password"
              element={
                <ProtectedRoute role="student">
                  <UpdatePasswordPage />
                </ProtectedRoute>
              }
            />
            <Route path="/update-password.html" element={<Navigate to="/update-password" replace />} />

            <Route
              path="/complaint"
              element={
                <ProtectedRoute role="student">
                  <ComplaintPage />
                </ProtectedRoute>
              }
            />
            <Route path="/complaint.html" element={<Navigate to="/complaint" replace />} />

            <Route
              path="/preferences"
              element={
                <ProtectedRoute role="student">
                  <PreferencesPage />
                </ProtectedRoute>
              }
            />
            <Route path="/preferences.html" element={<Navigate to="/preferences" replace />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </SettingsProvider>
  );
}
