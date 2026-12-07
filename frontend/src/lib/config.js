/* ==========================================================================
   config.js — Centralized configuration for SEATWISE
   ========================================================================== */

export const CONFIG = Object.freeze({
  ADMIN_USERNAME: "admin",
  ADMIN_PASSWORD: "seatwise@admin123",
  ADMIN_ALT_PASSWORD: "examseat@admin123",

  APP_NAME: "SEATWISE",
  APP_TAGLINE: "Smart Examination Seating & Conflict Resolution System",

  SUBJECT_COLORS: Object.freeze([
    "#9a3bb9", "#7a229d", "#bb74d1", "#2563eb",
    "#059669", "#d97706", "#dc2626", "#0891b2"
  ]),

  ADJACENCY: Object.freeze(["left", "right", "front", "back"])
});

export default CONFIG;
