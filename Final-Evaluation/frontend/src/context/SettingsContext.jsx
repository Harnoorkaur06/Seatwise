import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { SettingsManager } from "../lib/settingsManager.js";

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => SettingsManager.restoreSettings());

  useEffect(() => {
    SettingsManager.applyTheme(settings.theme);
    SettingsManager.applySidebar(settings.sidebarCollapsed);
    SettingsManager.applyAccentColor(settings.accentColor);
  }, [settings.theme, settings.sidebarCollapsed, settings.accentColor]);

  const setTheme = useCallback((theme, silent = false) => {
    const saved = SettingsManager.setTheme(theme, silent);
    setSettings(saved);
  }, []);

  const setSidebarCollapsed = useCallback((collapsed, silent = false) => {
    const saved = SettingsManager.setSidebarCollapsed(collapsed, silent);
    setSettings(saved);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSettings((prev) => SettingsManager.setSidebarCollapsed(!prev.sidebarCollapsed, false));
  }, []);

  const setAccentColor = useCallback((colorName, silent = false) => {
    const saved = SettingsManager.setAccentColor(colorName, silent);
    setSettings(saved);
  }, []);

  const updateSettings = useCallback((partial) => {
    const saved = SettingsManager.saveSettings(partial);
    if (saved) setSettings(saved);
    return saved;
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings,
        setTheme,
        setSidebarCollapsed,
        toggleSidebar,
        setAccentColor,
        updateSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
