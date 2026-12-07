import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/style.css";
import "./styles/auth.css";
import "./styles/dashboard.css";
import "./styles/seating.css";
import "./styles/responsive.css";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
