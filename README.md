<div align="center">

# 🛡️ S.P.E.A.R.

### **S**ystemic **P**revention, **E**lite **A**wareness & **R**esilience

**Full-Stack AI Cybercrime Defense, Scam Intelligence & Digital Safety Platform**

[![License: MIT](https://img.shields.io/badge/License-MIT-10b981.svg?style=for-the-badge)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-24%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-WAL_Persistent-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-GenAI_SDK-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

[Features](#-core-modules) • [Architecture](#-system-architecture) • [Quick Start](#-quick-start) • [API Reference](#-rest-api-reference) • [Testing](#-testing) • [License](#-license)

</div>

---

## 🎯 Why S.P.E.A.R.?

Digital fraud—UPI payment traps, phishing links, fake job offers, SIM swapping, and social engineering—disproportionately targets **students, families, and senior citizens**. Most victims realize something is wrong only *after* money leaves their account.

**S.P.E.A.R.** (*Systemic Prevention, Elite Awareness & Resilience*) combines **real-time AI threat triage**, **interactive cyber-hygiene training**, **crowdsourced threat mapping**, **one-click FIR complaint drafting**, and **instant emergency helplines** inside a fast, self-hosted full-stack web application backed by persistent SQLite storage.

---

## ✨ Core Modules

| Module | What It Does | Key Capabilities |
| :--- | :--- | :--- |
| 🤖 **AI Scam Analyzer** | Real-time triage of suspicious SMS, emails, URLs, and UPI requests | Powered by Google Gemini (`gemini-3.5-flash-lite` / `3.8-flash`) with an automatic **rule-based heuristic fallback**, risk gauge (0–100%), psychological tactic detection, defense steps & SQLite scan history |
| 🎓 **Security Academy** | Interactive cyber-defense curriculum with XP & certifications | 6 structured modules (UPI Fraud, Phishing, QR Scams, Fake Delivery SMS, Tech Support, SIM Swapping), prevention checklists, scenario quizzes, Safety XP & downloadable HTML certificates |
| 🗺️ **Threat Map & Reports** | Crowdsourced regional cybercrime telemetry & escalation | Filterable threat registry, interactive coordinate map, `+25 XP` community reporting, simulated **National Cyber Crime Portal** forwarding (`NCRB-YYYY-XXXXX`), and **FIR / Complaint Draft** generator (`.txt` download) |
| 📞 **Emergency Helplines** | Golden Hour crisis directory | Searchable national & state cyber cells (`1930`, `14567`, US IC3, Delhi & Mumbai Cyber Cells) with 1-click copy & `tel:` dial |
| 📊 **Telemetry Dashboard** | Unified security posture overview | Defense IQ tiering (`Recruit` → `Defender` → `Guardian`), academy progress, live incident distribution charts & CERT-In/I4C advisories |
| ⚙️ **Auth & Preferences** | Session-secured multi-user profiles | `scrypt` salted password hashing, HTTP-only session cookies (`spear_session`), 1-Click Guest Entrance, Dark/Light theme toggle & language preferences |
| 📐 **Blueprint Viewer** | Built-in developer architecture console | Interactive system diagrams, database schemas, auth flow & REST endpoint documentation |

---

## 🏗️ System Architecture

```mermaid
flowchart TB
    subgraph Client["Client Tier (React 19 + Vite + Tailwind CSS v4)"]
        UI["Dashboard · AI Analyzer · Academy · Threat Map · Helplines"]
    end

    subgraph Server["Backend Tier (Node.js + Express)"]
        Auth["Auth Middleware (scrypt + HTTP-only Cookie Sessions)"]
        Routes["REST API Routers (/api/auth, /lessons, /incidents, /analyze, /health)"]
        Analyzer["Threat Analyzer Service (Gemini GenAI SDK + Heuristic Engine)"]
    end

    subgraph Storage["Persistence & External AI"]
        DB[("SQLite Database (node:sqlite WAL Mode)")]
        Gemini["Google Gemini API"]
    end

    UI -->|HTTPS / JSON| Auth --> Routes
    Routes --> Analyzer
    Routes --> DB
    Analyzer -->|Primary AI| Gemini
    Analyzer -.->|Zero-Downtime Fallback| Analyzer
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js `v22+` / `v24+`** (uses Node's built-in `node:sqlite` — zero native C++ compilation required)
- **npm `v10+`**
- *(Optional)* A **Google Gemini API Key** for live LLM scam analysis (the app runs fully out-of-the-box with its backend heuristic scanner even without a key)

### 1. Clone & Install
```bash
git clone https://github.com/Tejas0113/S.P.E.A.R..git
cd S.P.E.A.R.
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```
Edit `.env` and add your Gemini key (optional):
```env
GEMINI_API_KEY="your-gemini-api-key"
PORT=3000
DATABASE_PATH="./data/spear.db"
APP_URL="http://localhost:3000"
```

### 3. Run in Development
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### 4. Production Build & Start
```bash
npm run build
npm start
```

### Demo Access
- **1-Click Guest Entrance:** Click **"1-Click Guest & Judge Entrance"** on the login screen.
- **Seeded Student Account:** `demo.student@spear.edu` / `SPEAR@2026`

---

## 📡 REST API Reference

| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Public | Database connectivity, Gemini AI status & live table counts |
| `POST` | `/api/auth/signup` | Public | Register a new user with `scrypt` hashed password & session cookie |
| `POST` | `/api/auth/signin` | Public | Authenticate credentials and issue `spear_session` cookie |
| `POST` | `/api/auth/guest` | Public | 1-click evaluator/guest session login |
| `POST` | `/api/auth/logout` | Public | Destroy active session in SQLite and clear cookie |
| `GET` | `/api/auth/me` | Optional | Return active authenticated user profile or `null` |
| `POST` | `/api/analyze` | Optional | Analyze suspicious payload via Gemini AI / heuristic fallback & save to SQLite |
| `GET` | `/api/analyses` | Optional | Fetch persisted scam analysis history |
| `GET` | `/api/lessons` | Public | List all cybersecurity academy modules |
| `POST` | `/api/lessons/:id/quiz` | Optional | Grade scenario quiz & award XP (once per user per lesson) |
| `GET` | `/api/incidents` | Public | List incident reports (supports `?type=` and `?severity=` filters) |
| `POST` | `/api/incidents` | Required | File a new incident report (`+25 XP`) |
| `POST` | `/api/incidents/:id/forward` | Required | Escalate report to simulated federal desk (`NCRB-YYYY-XXXXX`) |
| `GET` | `/api/incidents/:id/fir` | Public | Generate downloadable formal Cybercrime FIR / Complaint Draft |
| `GET` | `/api/contacts` | Public | Retrieve national & regional cyber emergency helplines |
| `GET` | `/api/news` | Public | Retrieve cybersecurity advisories |
| `GET` / `POST` | `/api/feedback` | Public | View or submit platform ratings & reviews |
| `PUT` | `/api/settings` | Required | Update profile role, language, theme (`dark`/`light`), and alert toggles |

---

## 🧪 Testing

S.P.E.A.R. ships with automated backend unit/integration tests and a full production bundle E2E test suite using `node:test`:

```bash
# TypeScript type-check
npm run lint

# Run backend API + SQLite restart persistence + production E2E tests
npm test
```

What the tests verify:
- **`tests/backend.test.ts`** — Schema initialization, password hashing, duplicate email rejection, session cookies, quiz XP idempotency, incident creation/forwarding/FIR draft generation, scam analysis persistence, and full state survival across DB restarts.
- **`tests/e2e.test.ts`** — Spawns the compiled `dist/server.cjs` production server, verifies React SPA HTML/JS serving, authenticates via cookies, and verifies SQLite data persistence across server process restarts.

---

## 📁 Project Structure

```text
S.P.E.A.R./
├── index.html                  # Application HTML shell
├── LICENSE                     # MIT License
├── package.json                # Dependencies & scripts
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite + Tailwind CSS v4 setup
├── .env.example                # Environment template
├── docs/                       # Pitch decks, financial model & planning notes
├── server/
│   ├── index.ts                # Express + Vite/static production entrypoint
│   ├── app.ts                  # Express application factory
│   ├── config/env.ts           # Environment & Gemini SDK initialization
│   ├── db/
│   │   ├── database.ts         # SQLite schema, WAL setup & row mappers
│   │   └── seeds.ts            # Initial academy, helpline, incident & news seeds
│   ├── middleware/auth.ts      # Scrypt auth & HTTP-only cookie sessions
│   ├── routes/                 # Modular REST API routers
│   └── services/analyzer.ts    # Gemini AI + rule-based heuristic scanner
├── src/
│   ├── main.tsx                # React entrypoint
│   ├── index.css               # Tailwind v4 theme & dark/light CSS
│   ├── App.tsx                 # Auth gate, navigation, settings & global state
│   ├── types/index.ts          # Shared TypeScript domain interfaces
│   └── components/             # Dashboard, AIAnalyzer, Academy, ThreatMap, etc.
└── tests/                      # Backend & production E2E automated tests
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feat/amazing-defense`)
3. Run `npm run lint && npm test` to ensure everything passes
4. Commit your changes and open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for more information.
