# 🎓 SEATWISE
### Intelligent Examination Seating Allocation & Real-Time Conflict Resolution Platform

<div align="center">

![SEATWISE Banner](Final-Evaluation/docs/images/landing-page.png)

[![Platform](https://img.shields.io/badge/Platform-Full--Stack%20MERN-9a3bb9.svg?style=for-the-badge&logo=react&logoColor=white)](https://github.com/Harnoorkaur06/Seatwise)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express.js%204.x-339933.svg?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://github.com/Harnoorkaur06/Seatwise)
[![Database](https://img.shields.io/badge/Database-MongoDB%20Atlas%20%7C%20Mongoose%208.x-47A248.svg?style=for-the-badge&logo=mongodb&logoColor=white)](https://github.com/Harnoorkaur06/Seatwise)
[![Frontend](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite%206-61DAFB.svg?style=for-the-badge&logo=react&logoColor=black)](https://github.com/Harnoorkaur06/Seatwise)
[![Tests](https://img.shields.io/badge/Tests-32%2F32%20Passing-brightgreen.svg?style=for-the-badge&logo=checkmarx&logoColor=white)](https://github.com/Harnoorkaur06/Seatwise)

<p align="center">
  <b>An automated, constraint-driven examination seating platform that eliminates same-course student adjacencies across multi-hall university campuses.</b>
</p>

</div>

---

## 🌐 Live Deployments

- **Full Project (Frontend — Vercel):** [https://seatwise-3oos933tl-seatwise.vercel.app/](https://seatwise-3oos933tl-seatwise.vercel.app/)
- **Backend API (Render):** [https://seatwise-ob4s.onrender.com/](https://seatwise-ob4s.onrender.com/)

---

## 📂 Repository Structure & Evaluation Milestones

This `main` branch organizes **SEATWISE** across all three evaluation milestones. Each milestone also has its own dedicated branch containing its complete documentation (`README.md`) and commit history:

| Evaluation Phase | Folder (`main`) | Dedicated Branch | Detailed Documentation |
| :--- | :--- | :--- | :--- |
| **CE-1** *(Client-Side Prototype)* | [`CE-1/`](./CE-1) | [`evaluation-CE1`](https://github.com/Harnoorkaur06/Seatwise/tree/evaluation-CE1) | [📄 **CE-1 README**](https://github.com/Harnoorkaur06/Seatwise/blob/evaluation-CE1/README.md) |
| **CE-2** *(Full-Stack Node + MongoDB)* | [`CE-2/`](./CE-2) | [`evaluation-CE2`](https://github.com/Harnoorkaur06/Seatwise/tree/evaluation-CE2) | [📄 **CE-2 README**](https://github.com/Harnoorkaur06/Seatwise/blob/evaluation-CE2/README.md) |
| **Final Evaluation** *(React 19 + Vite SPA)* | [`Final-Evaluation/`](./Final-Evaluation) | [`final_eval_react_implementation`](https://github.com/Harnoorkaur06/Seatwise/tree/final_eval_react_implementation) | [📄 **Final Evaluation README**](https://github.com/Harnoorkaur06/Seatwise/blob/final_eval_react_implementation/README.md) |

```text
Seatwise/ (main)
├── CE-1/                 # Evaluation 1: Modular HTML5/CSS3/ES6+ client-side seating engine
├── CE-2/                 # Evaluation 2: Node.js, Express, MongoDB Atlas, JWT RBAC & 32-test suite
├── Final-Evaluation/     # Final Eval: React 19 + Vite 6 + React Router 7 + Express + Vercel/Render
└── README.md             # Master project overview & links to each evaluation's README
```

---

## 📌 Project Overview

Examination seating arrangements in universities represent a classic **Constraint Satisfaction Problem (CSP)**. When candidates from multiple disciplines (*Computer Science, AI, Mathematics, Physics, Electronics*) share examination halls, manual seating often results in adjacent same-subject placements.

**SEATWISE** solves this with a deterministic round-robin subject-interleaving algorithm enforcing the **4-Way Adjacency Rule**:

> 🛡️ **The 4-Way Adjacency Rule:** No two students appearing for the same subject/course code are ever placed directly adjacent (**Left**, **Right**, **Front**, or **Back**), while diagonal seating is permitted to maximize hall utilization.

---

## 🚀 Evolution Across Evaluations

### 1. [CE-1 — Client-Side Foundation](https://github.com/Harnoorkaur06/Seatwise/blob/evaluation-CE1/README.md)
- Built with **HTML5, CSS3, and modular ES6+ JavaScript** (`localStorage`-backed persistence).
- Implemented the core **4-Way Adjacency CSP algorithm**, multi-hall overflow allocation, interactive seat grid, dark/light theme system, and separate Admin & Student workflows.

### 2. [CE-2 — Full-Stack Backend & Database Integration](https://github.com/Harnoorkaur06/Seatwise/blob/evaluation-CE2/README.md)
- Migrated to **Node.js, Express.js 4.x, and MongoDB Atlas (Mongoose 8.x)** with relational schemas (`Student`, `User`, `Room`, `Exam`, `SeatingPlan`, `Complaint`, `Activity`).
- Added **JWT + `bcryptjs` role-based access control** (`admin` / `student`), atomic seat override & conflict resolution APIs (`PUT /api/seating/:id/override`), dual-sync client cache, and a **32-test** automated integration suite using `MongoMemoryServer`.

### 3. [Final Evaluation — React 19 SPA & Production Deployment](https://github.com/Harnoorkaur06/Seatwise/blob/final_eval_react_implementation/README.md)
- Converted the entire frontend (20+ views) into a **React 19 + Vite 6 + React Router 7** Single-Page Application with shared `AuthContext` and `SettingsContext`.
- Delivered live exam countdown HUDs, 3D student boarding passes, live classroom seat radar, admin real-time distribution canvas, print-ready A4 admit cards/hall sheets, CSV exports, and **Vercel + Render** deployment configuration.
