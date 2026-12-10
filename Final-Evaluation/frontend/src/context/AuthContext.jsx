import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { Auth } from "../lib/auth.js";
import { STORAGE } from "../lib/storage.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => Auth.currentUser());
  const [syncing, setSyncing] = useState(true);

  const refreshUser = useCallback(() => {
    setUser(Auth.currentUser());
  }, []);

  const syncData = useCallback(async () => {
    setSyncing(true);
    try {
      await STORAGE.sync();
      setUser(Auth.currentUser());
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncData();
  }, [syncData]);

  const loginStudent = async (creds) => {
    const res = await Auth.login(creds);
    if (res.ok) {
      await STORAGE.sync();
      setUser(Auth.currentUser());
    }
    return res;
  };

  const loginAdmin = async (creds) => {
    const res = await Auth.adminLogin(creds);
    if (res.ok) {
      await STORAGE.sync();
      setUser(Auth.currentUser());
    }
    return res;
  };

  const logout = async () => {
    await Auth.logout();
    setUser(null);
  };

  const isAdmin = !!user && user.role === "admin" && STORAGE.isAdminSession();
  const isStudent = !!user && user.role === "student";

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin,
        isStudent,
        isLoggedIn: !!user,
        syncing,
        syncData,
        refreshUser,
        loginStudent,
        loginAdmin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
