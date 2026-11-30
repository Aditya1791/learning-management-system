<div align="center">

# MERN Stack Learning Management System

**A modern, full-stack Learning Management System with interactive classrooms, rubric-graded assessments, peer reviews, gamified study streaks, and a live MERN Architecture Inspector.**

[![React 19](https://img.shields.io/badge/React-19-0f172a?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-0f172a?style=for-the-badge&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3-0f172a?style=for-the-badge&logo=vite&logoColor=646CFF)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-4.21-0f172a?style=for-the-badge&logo=express&logoColor=ffffff)](https://expressjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-0f172a?style=for-the-badge&logo=nodedotjs&logoColor=339933)](https://nodejs.org/)

<br />

[Features](#features) · [Architecture](#architecture) · [Getting Started](#getting-started) · [Project Structure](#project-structure) · [Author & Profiles](#author)

<br />

<!-- Social Profile Badges -->
[![GitHub](https://img.shields.io/badge/GitHub-Aditya1791-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Aditya1791)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Aditya_Ranjan_Swain-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/aditya-ranjan-swain)
[![X / Twitter](https://img.shields.io/badge/X_/_Twitter-@Monkey__D__Adi-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/Monkey_D_Adi)
[![Facebook](https://img.shields.io/badge/Facebook-Aditya1791-1877F2?style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/Aditya1791/)

</div>

---

## Overview

Built as a production-grade architecture reference, **MERN LMS Platform** brings together course delivery, hands-on coding exercises, automated quizzes, GitHub-linked project submissions, peer review workflows, and real-time API/database telemetry in a clean, responsive workspace.

It ships with an instant **Role Persona Switcher** (`Student`, `Instructor`, `Admin`) and an interactive **MERN Inspector** so reviewers and learners can inspect REST payloads, Mongoose-style schemas, and document collections live in the browser.

---

<a id="features"></a>
## Core Features

| Module | Capabilities |
| :--- | :--- |
| **Course Catalog** | Filter by category (`Full-Stack`, `AI & Data`, `Cloud & DevOps`, `Design & UX`), difficulty level, and live search with one-click enrollment. |
| **Classroom Player** | Multi-module curriculum player supporting video lessons, rich markdown readings, interactive code labs, completion tracking, and certificates. |
| **Student Dashboard** | Learning Points (`LP`) ledger, 5-tier rank progression (`Apprentice Developer` to `Distinguished Fellow`), earned badges, daily study streak calendar & heatmap, and global leaderboard. |
| **Quizzes & Assessments** | Timed assessments with code snippets, instant scoring, pass/fail thresholds, and per-question explanations. |
| **Assignments & Peer Review** | GitHub repository & live demo submission portal with structured grading rubrics, instructor evaluation, and peer review scoring modals. |
| **Course Studio** | Dedicated workspace for instructors and admins to author, edit, publish, and manage courses. |
| **MERN Inspector** | Real-time HTTP traffic logger (`GET`/`POST`/`PUT`/`DELETE` latency & payloads), schema explorer, REST route reference, live document browser, and DB reset. |
| **Notification Center** | Priority-aware alerts for upcoming assignment deadlines, peer reviews, and course updates with deep links into tabs. |

---

<a id="architecture"></a>
## System Architecture

```mermaid
flowchart LR
    UI["React 19 + Tailwind v4 UI"] --> Auth["AuthContext (RBAC Personas)"]
    UI --> API["REST API Layer (src/services/api.ts)"]
    UI --> Game["Gamification Engine (src/services/gamification.ts)"]
    API --> DB["Document Store (src/services/db.ts)"]
    Game --> DB
    DB --> Storage[("Browser localStorage + Seed Data")]
    DB -.->|"Live Telemetry Stream"| Inspector["MERN Architecture Inspector"]
```

<details>
<summary><strong>Demo Personas Included Out of the Box</strong></summary>

Switch between roles anytime from the top-right persona menu in the navbar:

| Role | Name | Email | Focus |
| :--- | :--- | :--- | :--- |
| `student` | **Aditya Swain** | `aditya.swain@example.com` | Course enrollment, quizzes, assignments, streaks & LP |
| `instructor` | **Dr. Sarah Chen** | `sarah.chen@lms.edu` | Course Studio, rubric grading, curriculum authoring |
| `admin` | **Marcus Vance** | `admin@lms.edu` | Platform oversight, curriculum & system inspection |

</details>

---

## Tech Stack

- **Frontend:** React `19`, TypeScript `7`, Tailwind CSS `v4`, Motion (`motion`), Lucide Icons (`lucide-react`)
- **Tooling & Build:** Vite `8.3`, `@vitejs/plugin-react`, `tsx`, `esbuild`
- **Backend & Environment:** Express `4.21`, Node.js, `dotenv`
- **Typography:** `Plus Jakarta Sans` & `JetBrains Mono`

---

<a id="getting-started"></a>
## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended) and **npm** (or **Bun**)

### Installation & Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd learning-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables (optional)**

   Create a `.env.local` file in the project root (see [`.env.example`](.env.example)):
   ```env
   APP_URL="http://localhost:3000"
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```
   The app runs on `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on port `3000` |
| `npm run build` | Builds the optimized production bundle into `dist/` |
| `npm run preview` | Previews the production build locally |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist` and `server.js` build artifacts |

---

<a id="project-structure"></a>
## Project Structure

```text
learning-management-system/
├── index.html                          # Entry HTML, OG/Twitter metadata & Google Fonts
├── metadata.json                       # Application metadata configuration
├── package.json                        # Dependencies & npm scripts
├── vite.config.ts                      # Vite + Tailwind v4 + React plugin config
├── .env.example                        # Environment variable template
└── src/
    ├── App.tsx                         # Top-level view router & layout shell
    ├── main.tsx                        # React 19 root mount
    ├── index.css                       # Tailwind v4 styles
    ├── context/
    │   └── AuthContext.tsx             # Role-based persona & mock JWT context
    ├── types/
    │   └── index.ts                    # Domain models (Course, Quiz, Rubric, Streak, etc.)
    ├── data/
    │   └── initialData.ts              # Seed courses, users, quizzes, assignments & reviews
    ├── services/
    │   ├── api.ts                      # Simulated async REST endpoints with latency & logs
    │   ├── db.ts                       # Persistent localStorage document store
    │   └── gamification.ts             # LP calculation, levels, badges & streak engine
    └── components/
        ├── architecture/
        │   └── MernInspector.tsx       # Live API logs, schemas, routes & DB inspector
        ├── assessments/
        │   ├── AssignmentPortal.tsx    # Submissions & rubric grading workflow
        │   ├── PeerReviewModal.tsx     # Structured peer evaluation modal
        │   └── QuizView.tsx            # Interactive quiz runner & explanations
        ├── classroom/
        │   └── ClassroomPlayer.tsx     # Video, reading & code exercise player
        ├── courses/
        │   └── CourseCatalog.tsx       # Searchable, filterable course directory
        ├── dashboard/
        │   ├── DailyStudyStreak.tsx    # Weekly streak & monthly study heatmap
        │   ├── StudentDashboard.tsx    # Progress, LP ledger & badges overview
        │   └── TopLearnersLeaderboard.tsx
        ├── instructor/
        │   └── CourseManager.tsx       # Instructor Course Studio
        └── layout/
            ├── Navbar.tsx              # Navigation & active persona switcher
            └── NotificationCenter.tsx  # Real-time alerts & deep navigation
```

---

<a id="author"></a>
## Author & Profiles

<div align="center">

### **Aditya Ranjan Swain**
*Full-Stack Developer · MERN Stack · React.js · Node.js*

B.Tech Computer Science & Engineering graduate passionate about building real-time web applications, AI-integrated platforms, and scalable full-stack architectures.

</div>

### Connect With Me

| Platform | Handle / Name | Profile Link |
| :--- | :--- | :--- |
| **GitHub** | `@Aditya1791` | [github.com/Aditya1791](https://github.com/Aditya1791) |
| **LinkedIn** | `Aditya Ranjan Swain` | [linkedin.com/in/aditya-ranjan-swain](https://www.linkedin.com/in/aditya-ranjan-swain) |
| **Twitter / X** | `@Monkey_D_Adi` | [x.com/Monkey_D_Adi](https://x.com/Monkey_D_Adi) |
| **Facebook** | `Aditya1791` | [facebook.com/Aditya1791](https://www.facebook.com/Aditya1791/) |
| **Email** | `swainaditya85@gmail.com` | [swainaditya85@gmail.com](mailto:swainaditya85@gmail.com) |

<div align="center">

<br />

[![GitHub](https://img.shields.io/badge/Follow_on_GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Aditya1791)
[![LinkedIn](https://img.shields.io/badge/Connect_on_LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/aditya-ranjan-swain)
[![Twitter](https://img.shields.io/badge/Follow_on_X-000000?style=for-the-badge&logo=x&logoColor=white)](https://x.com/Monkey_D_Adi)
[![Facebook](https://img.shields.io/badge/Connect_on_Facebook-1877F2?style=for-the-badge&logo=facebook&logoColor=white)](https://www.facebook.com/Aditya1791/)
[![Gmail](https://img.shields.io/badge/Email_Me-EA4335?style=for-the-badge&logo=gmail&logoColor=white)](mailto:swainaditya85@gmail.com)

</div>
