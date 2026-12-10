# FITTRACK PRO — Premium Fitness & Lifestyle Tracking Platform

[![Platform](https://img.shields.io/badge/Platform-Web-E5092F.svg)](#)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%7C%20Vite%20%7C%20TailwindCSS-050505.svg)](#)
[![Backend](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express%20Engine-E5092F.svg)](#)
[![Database](https://img.shields.io/badge/Database-MongoDB%20%2F%20Embedded%20JSON%20Engine-black.svg)](#)
[![Security](https://img.shields.io/badge/Security-HMAC--SHA256%20JWT%20%7C%20PBKDF2-E5092F.svg)](#)

---

## 1. Executive Overview

**FITTRACK PRO** is a world-class, production-quality, luxury fitness management ecosystem engineered for dedicated athletes, competitive lifters, and personal trainers. It provides end-to-end telemetry and biological tracking across:

- **Workout Regimens & Strength Progression** (Sets, reps, tonnage, duration, 1RM benchmarks)
- **Precision Nutrition & Macronutrient Monitoring** (Breakfast, Lunch, Dinner, Snacks, Caloric balance)
- **Anthropometric Progress Tracking** (Weight fluctuations, circumference measurements, historical check-ins)
- **Goal Engineering** (Milestones, deadline tracking, visual completion percentages)
- **Advanced Telemetry Analytics** (Volume load curves, caloric burn density, modality distribution)
- **Executive Dossiers & Data Portability** (Auditable text reports and complete raw CSV exports)
- **Athlete Concierge & Support** (Direct ticketing flow between athletes and head performance coaches)
- **Executive Admin Command Center** (User access control, ticket management, platform metrics)

---

## 2. Brand Identity & Visual Aesthetic

FITTRACK PRO adheres strictly to an ultra-premium, cinematic **Black + Red + White** visual palette designed for focus and authority:

| Token | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Primary Background** | `#050505` | Deep cinematic canvas |
| **Secondary Background** | `#0B0B0B` | Navigation bars, footers, sidebars |
| **Surface Cards** | `#121212` | Dark elevated functional cards |
| **Surface Accent** | `#191919` | Nested panels, inputs, chips |
| **Primary Red** | `#E5092F` | Primary CTA, focus states, brand glow |
| **Bright Red Accent** | `#FF1744` | High-visibility telemetry highlights, hover states |
| **Primary Typography** | `#FFFFFF` | Maximum legibility headers and values |
| **Secondary Typography** | `#A1A1AA` | Subtitles, labels, metadata |
| **Muted Typography** | `#71717A` | Placeholder text, timestamps, borders |
| **Borders** | `#27272A` | Refined hairline card dividers |

### Typography Hierarchy
- **Headings & Numbers:** *Space Grotesk* (Bold, high-contrast, modern architectural)
- **Body & Controls:** *Inter* (Clean, precise, maximum density legibility)

---

## 3. Technology Architecture

```
fitness-web-app/
├── backend/
│   ├── data/
│   │   └── db.json               # Auto-persisted JSON database engine
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js             # Dual-engine DB connector (Mongo + JSON fallback)
│   │   ├── controllers/          # 12 Modular Controllers (CRUD + Analytics)
│   │   │   ├── adminController.js
│   │   │   ├── analyticsController.js
│   │   │   ├── authController.js
│   │   │   ├── exerciseController.js
│   │   │   ├── goalController.js
│   │   │   ├── notificationController.js
│   │   │   ├── nutritionController.js
│   │   │   ├── progressController.js
│   │   │   ├── reminderController.js
│   │   │   ├── reportController.js
│   │   │   ├── supportController.js
│   │   │   └── workoutController.js
│   │   ├── middleware/
│   │   │   └── auth.js           # JWT verification & Role enforcement
│   │   ├── routes/               # 12 REST API Route definitions
│   │   ├── seed/
│   │   │   └── seedData.js       # Luxury demo seeding script
│   │   ├── services/
│   │   │   └── dataService.js    # Resilient DB service abstraction
│   │   ├── utils/
│   │   │   ├── expressLoader.js  # Dynamic resilient loader
│   │   │   ├── miniExpress.js    # Zero-dependency HTTP router & server
│   │   │   └── security.js       # Native PBKDF2 hashing & HMAC-SHA256 JWT
│   │   └── server.js             # Server entry point
│   ├── .env                      # Environment configuration
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/                  # Fetch client & API service bindings
    │   ├── components/           # Navbar, Footer, Sidebar, Layouts, Guards
    │   │   ├── AdminLayout.jsx
    │   │   ├── AppLayout.jsx
    │   │   ├── Footer.jsx
    │   │   ├── Navbar.jsx
    │   │   ├── ProtectedRoute.jsx
    │   │   └── Sidebar.jsx
    │   ├── contexts/
    │   │   └── AuthContext.jsx   # Global session state & token management
    │   ├── pages/
    │   │   ├── public/           # 8 Public Landing & Showcase pages
    │   │   │   ├── About.jsx
    │   │   │   ├── Contact.jsx
    │   │   │   ├── Features.jsx
    │   │   │   ├── ForgotPassword.jsx
    │   │   │   ├── LandingPage.jsx
    │   │   │   ├── Login.jsx
    │   │   │   ├── Register.jsx
    │   │   │   └── WorkoutsPublic.jsx
    │   │   ├── app/              # 12 Authenticated User App pages
    │   │   │   ├── Analytics.jsx
    │   │   │   ├── Dashboard.jsx
    │   │   │   ├── ExerciseLibrary.jsx
    │   │   │   ├── FitnessGoals.jsx
    │   │   │   ├── MyWorkouts.jsx
    │   │   │   ├── Notifications.jsx
    │   │   │   ├── NutritionTracker.jsx
    │   │   │   ├── Profile.jsx
    │   │   │   ├── ProgressTracking.jsx
    │   │   │   ├── Reports.jsx
    │   │   │   ├── Settings.jsx
    │   │   │   └── Support.jsx
    │   │   └── admin/            # 4 Master Admin Command pages
    │   │       ├── AdminDashboard.jsx
    │   │       ├── SupportManagement.jsx
    │   │       ├── SystemReports.jsx
    │   │       └── UserManagement.jsx
    │   ├── App.jsx               # Client router & Suspense boundaries
    │   ├── index.css             # Brand styling, scrollbars, glow effects
    │   └── main.jsx
    ├── index.html
    ├── vite.config.js            # Reverse proxy setup (/api -> port 5000)
    └── package.json
```

---

## 4. Credentials & Demo Accounts

The application automatically seeds verified demonstration credentials on launch:

### 🛡️ Master Admin Account
- **Email:** `admin@fittrack.com`
- **Password:** `Admin123!`
- **Access Level:** Master Administrator
- **Privileges:** Full user management, ticket response, platform analytics, system audit export

### 👤 Demo Pro Athlete Account
- **Email:** `demo@fittrack.com`
- **Password:** `Demo123!`
- **Athlete Name:** Marcus Sterling
- **Specialization:** Advanced Competitive Athlete
- **Seeded Data:** 13 verified workout logs, 7 days nutrition logs, 6 weight check-ins, 4 active milestones

---

## 5. Running the Application

### 1. Launch the Backend API (Port 5000)
```powershell
cd "backend"
node src/server.js
```
*Healthcheck endpoint:* `http://localhost:5000/api/health`

### 2. Launch the Frontend Application (Port 5173)
```powershell
cd "frontend"
.\node_modules\.bin\vite.cmd preview --port 5173 --host
```
*Application URL:* `http://localhost:5173`

*(The Vite frontend reverse-proxies `/api/*` requests directly to `http://localhost:5000`)*

---

## 6. Complete Page Registry (26 Functional Views)

### Public Pages
1. `/` — Cinematic Landing Page with Hero, Stats, 8 Features, Categories, Timeline, Charts, FAQ, Testimonials
2. `/features` — Detailed feature breakdown with perk checklists
3. `/workouts` — Showcase of 6 athletic disciplines with photography
4. `/about` — Heritage, philosophy, athletic pillars, and team metrics
5. `/contact` — Headquarters information and contact form
6. `/login` — Split-view luxury login with credential verification
7. `/register` — Full validation registration with password complexity scoring
8. `/forgot-password` — Password reset dispatch flow

### Authenticated User App
9. `/dashboard` — Live overview, 4 telemetry cards, weekly charts, recent workouts, macro breakdown
10. `/my-workouts` — Full CRUD workout management, category filters, set/rep/weight logging
11. `/exercise-library` — Movement encyclopedia with muscle group filters and custom movement creator
12. `/nutrition` — Fuel tracker with Breakfast, Lunch, Dinner, Snacks, and live macro bars
13. `/progress` — Body weight trajectory line chart and measurement check-in history
14. `/goals` — Target milestones with deadline tracking and progress bars
15. `/analytics` — Tonnage volume graphs, caloric burn curves, and modality distribution
16. `/reports` — Executive report generator (.txt) and full database export (.csv)
17. `/notifications` — System transmission inbox with filter and read states
18. `/profile` — Biological metrics management and password rotation
19. `/settings` — Notification switches, metric unit toggles, and session termination
20. `/support` — Athlete concierge ticketing with threaded reply messaging

### Master Admin Command
21. `/admin` — Master executive metrics, service health, recent athletes, open inquiries
22. `/admin/users` — Athlete registry, role adjustment (User/Admin), status deactivation, account deletion
23. `/admin/support` — Support ticket dispatcher, status toggles (Open, In Progress, Resolved), response thread
24. `/admin/reports` — Platform growth velocity, system audit downloader, and database verification

---

## 7. Quality Standards & Resilience

- **Zero-Dependency Resilient Backend:** Embedded high-performance JSON database engine with synchronous disk persistence (`backend/data/db.json`). Works seamlessly without needing external MongoDB instances or network-dependent packages.
- **Native Cryptography:** PBKDF2 with salt for password hashing; HMAC-SHA256 for tamper-proof JWT tokens.
- **Client Bundle Production Build:** Built with Vite into a production-optimized static bundle.
# gymwebiste
