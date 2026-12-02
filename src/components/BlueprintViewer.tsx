import React, { useState } from "react";
import { 
  ShieldAlert, 
  Database, 
  Code, 
  Layers, 
  Milestone, 
  FileText, 
  Terminal, 
  Key, 
  Globe, 
  Tv2,
  ChevronRight,
  ChevronDown,
  Copy,
  Check
} from "lucide-react";

export default function BlueprintViewer() {
  const [activeTab, setActiveTab] = useState<"arch" | "db" | "auth" | "api" | "front" | "integrations" | "roadmap">("arch");
  const [copiedIndex, setCopiedIndex] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(id);
    setTimeout(() => setCopiedIndex(null), 1500);
  };

  const menuItems = [
    { id: "arch", label: "1. Architecture Overview", icon: Layers, color: "text-emerald-400" },
    { id: "db", label: "2. Database Schemas", icon: Database, color: "text-blue-400" },
    { id: "auth", label: "3. Authentication Flow", icon: Key, color: "text-yellow-400" },
    { id: "api", label: "4. REST API Endpoint Specs", icon: Code, color: "text-cyan-400" },
    { id: "front", label: "5. Component Structure", icon: Terminal, color: "text-purple-400" },
    { id: "integrations", label: "6. External Integrations", icon: Globe, color: "text-pink-400" },
    { id: "roadmap", label: "7. Implementation Roadmap", icon: Milestone, color: "text-orange-400" }
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div className="space-y-2">
        <h2 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-purple-400" />
          Technical Blueprint & Sprints Roadmap
        </h2>
        <p className="text-sm text-slate-400 max-w-2xl">
          Interact with the live, developer-ready architecture files, database structures, and production roadmaps prepared for the S.P.E.A.R. founding team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar (4 Cols) */}
        <div className="lg:col-span-4 p-4 rounded-xl border border-sec-border bg-sec-card space-y-2">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block border-b border-slate-900 pb-2">
            Blueprint Documentation Sections
          </span>
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id as any)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg text-xs leading-none transition-all cursor-pointer ${
                    active 
                      ? "bg-slate-950 border border-sec-border text-white font-semibold"
                      : "text-slate-400 hover:bg-slate-900 hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${item.color}`} />
                    <span>{item.label}</span>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 transition-transform ${active ? "rotate-90 text-white" : "text-slate-600"}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Viewer (8 Cols) */}
        <div className="lg:col-span-8 p-6 md:p-8 rounded-xl border border-sec-border bg-sec-card space-y-6">
          {/* ARCHITECTURE TAB */}
          {activeTab === "arch" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">System Architecture & Deployment</h3>
                <p className="text-xs text-slate-400">Micro-Founders Team (2-3 people) Resource-Efficient Flow Diagram</p>
              </div>

              {/* ASCII Diagram representation */}
              <pre className="p-4 rounded-lg bg-slate-950 border border-slate-900 font-mono text-[10px] text-emerald-400 overflow-x-auto leading-relaxed">
{`+--------------------------------------------------------+
|                      CLIENT TIER                       |
|  [React Frontend / Vite Client - Single Page App]      |
|  - Renders dashboard, visual coordinate map, forms     |
+--------------------------------------------------------+
                           ||   (SECURE HTTPS REST API / JSON)
                           \\/
+--------------------------------------------------------+
|                     PROXY SERVER                       |
|  [Node.js / Express Server - Port 3000 Container]       |
|  - Houses business rules & secure proxy routers        |
|  - Implements rule-based heuristic security scanner    |
+--------------------+-----------------------------------+
                     |
         +-----------+-----------+
         || (Server-Side SDK)    || (Firebase Web SDK)
         \\/                      \\/
+--------------------+  +--------------------------------+
|    AI SERVICES     |  |       DATABASE TIER            |
| [Google GenAI SDK] |  | [Firebase Auth & Firestore]    |
| - gemini-3.5-flash |  | - User accounts, completions   |
+--------------------+  | - Crowdsourced active threats  |
                        +--------------------------------+`}
              </pre>

              <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                <h4 className="font-bold text-sm text-slate-200">Architecture Decoupling Justifications:</h4>
                <ul className="list-disc pl-5 space-y-2">
                  <li>
                    <strong>Single-Container (Vite + Express Proxy):</strong> Bundles static files in `/dist` and serves them alongside Express API routers in a single Cloud Run container. Eliminates Cross-Origin Resource Sharing (CORS) complex setup and reduces network overhead.
                  </li>
                  <li>
                    <strong>Server-Side AI Integration (Safe-Proxy):</strong> Running the `@google/genai` model client-side exposes your master `GEMINI_API_KEY` to browser inspect networks. Routing requests through the backend `/api/analyze` ensures secrets stay safe in server environments.
                  </li>
                  <li>
                    <strong>Managed Firestore:</strong> Using document-oriented Firebase Firestore reduces backend boilerplate (no database connection pooling, no migrations scripts), which fits perfect for small, agile developer profiles.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* DATABASE SCHEMAS TAB */}
          {activeTab === "db" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">Firestore Collection Schemas</h3>
                <p className="text-xs text-slate-400">Database mapping models and search indexing rules</p>
              </div>

              {/* Collections bento details */}
              <div className="space-y-4 text-xs">
                {/* Users collection schema */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                  <h4 className="font-mono font-bold text-emerald-400 text-xs">/users/{"{uid}"} (Document)</h4>
                  <pre className="text-[10px] text-slate-300 font-mono leading-relaxed">
{`{
  uid: string,                // Firebase Auth unique user identifier
  email: string,              // e.g. "alex.mercer@gmail.com"
  displayName: string,        // User profile name
  role: "student" | "parent" | "senior",
  score: number,              // Master safety score (earned from courses and filing reports)
  completedLessons: string[], // List of complete course IDs (e.g., ["upi-scam"])
  reportsFiledCount: number,  // Count of logs compiled
  createdAt: timestamp,       // Creation timestamp
  settings: {
    theme: "dark" | "light",
    notificationsEnabled: boolean
  }
}`}
                  </pre>
                </div>

                {/* Incidents schema */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                  <h4 className="font-mono font-bold text-cyan-400 text-xs">/incidents/{"{reportId}"} (Document)</h4>
                  <pre className="text-[10px] text-slate-300 font-mono leading-relaxed">
{`{
  id: string,                 // Autogenerated unique registry key
  title: string,              // Short summary of threat (e.g. "Fake Electricity Block Sms")
  description: string,        // Raw text snippet pasted by victim
  type: "Financial Fraud" | "Phishing & Identity" | "Harassment",
  location: string,           // Metropolitan region (e.g. "Delhi, Dwarka")
  lat: number, lng: number,   // Geo-coordinates plotted on visual threat maps
  date: string,               // YYYY-MM-DD
  severity: "Low" | "Medium" | "High",
  status: "PENDING" | "FORWARDED" | "RESOLVED",
  governmentRefId: string     // Returned track index (e.g. "NCRB-2026-89412")
}`}
                  </pre>
                </div>

                {/* Indexing section */}
                <div className="space-y-2 text-xs text-slate-300 leading-normal pt-2">
                  <h4 className="font-bold text-slate-200 text-sm flex items-center gap-1">
                    <Database className="w-4 h-4 text-blue-400" /> Firestore Indexing Strategy:
                  </h4>
                  <p>
                    Firestore requires explicit indexation for compound queries. To prevent "Missing Query Index" query exceptions when users filter the registry, compile the following composite indices inside `firestore.indexes.json`:
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-slate-400">
                    <li>`incidents` collection: <strong>type</strong> (Ascending) + <strong>date</strong> (Descending)</li>
                    <li>`incidents` collection: <strong>severity</strong> (Ascending) + <strong>date</strong> (Descending)</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* AUTHENTICATION TAB */}
          {activeTab === "auth" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">Authentication Flow Integration</h3>
                <p className="text-xs text-slate-400">Bridges client-side Firebase Auth securely with Node.js controllers</p>
              </div>

              <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                <p>
                  We utilize <strong>Firebase Authentication</strong> to handle credentials storage, password resets, and session management. Since Express proxies requests, the backend needs to authenticate client requests securely.
                </p>

                <h4 className="font-bold text-slate-200 text-sm">Auth Handshake Lifecycle:</h4>
                <ol className="list-decimal pl-5 space-y-3">
                  <li>
                    <strong>Credential Exchange:</strong> Client authenticates directly via Firebase Auth SDK in the browser, storing an encrypted JSON Web Token (ID Token) in session memory.
                  </li>
                  <li>
                    <strong>Secure Header Request:</strong> The client app attaches the user ID token inside the `Authorization: Bearer {"<ID_TOKEN>"}` header for subsequent REST calls (e.g. `/api/incidents` write).
                  </li>
                  <li>
                    <strong>Server Verification:</strong> The Node/Express proxy utilizes the server-side `firebase-admin` SDK helper to parse and verify the header token securely:
                    <pre className="p-3 bg-slate-950 rounded border border-slate-900 font-mono text-[9px] text-yellow-400 mt-2 block overflow-x-auto">
{`import admin from "firebase-admin";

export async function checkAuth(req, res, next) {
  const token = req.headers.authorization?.split("Bearer ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized access" });

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken; // Attaches verified user context
    next();
  } catch (error) {
    res.status(401).json({ error: "Invalid ID Token" });
  }
}`}
                    </pre>
                  </li>
                </ol>
              </div>
            </div>
          )}

          {/* API ENDPOINTS TAB */}
          {activeTab === "api" && (
            <div className="space-y-6 animate-fade-in font-sans text-xs">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">Proxy REST Endpoints</h3>
                <p className="text-xs text-slate-400">Specifications for active backend router controllers</p>
              </div>

              <div className="space-y-6">
                {/* Endpoint 1 */}
                <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-cyan-400">POST /api/analyze</span>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 uppercase font-mono">Public Proxy</span>
                  </div>
                  <p className="text-slate-400">Triggers structured scam analysis utilizing server-side Gemini 3.5 models.</p>
                  
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-slate-500 uppercase block">Sample Request Payload</span>
                    <pre className="p-3 bg-slate-950 border border-slate-900 text-[10px] text-cyan-300 font-mono leading-relaxed rounded block overflow-x-auto">
{`{
  "text": "CONGRATULATIONS! Click http://scratch-gpay.net to scratch prize."
}`}
                    </pre>
                  </div>
                </div>

                {/* Endpoint 2 */}
                <div className="p-4 rounded-xl border border-slate-900 bg-slate-950/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-400">POST /api/incidents/:id/forward</span>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 uppercase font-mono">Auth Header Required</span>
                  </div>
                  <p className="text-slate-400">Simulates direct push integration to the federal National Cyber Crime Desk.</p>
                  
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono text-slate-500 uppercase block">Sample Response Payload</span>
                    <pre className="p-3 bg-slate-950 border border-slate-900 text-[10px] text-emerald-300 font-mono leading-relaxed rounded block overflow-x-auto">
{`{
  "success": true,
  "status": "FORWARDED",
  "governmentRefId": "NCRB-2026-89412",
  "message": "Incident successfully pushed to federal cybersecurity desk."
}`}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* COMPONENT TREE TAB */}
          {activeTab === "front" && (
            <div className="space-y-6 animate-fade-in text-xs text-slate-300">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">Client-Side Component Tree</h3>
                <p className="text-xs text-slate-400">Structural directory hierarchy of React components</p>
              </div>

              <pre className="p-4 rounded-lg bg-slate-950 border border-slate-900 font-mono text-[10px] text-purple-400 overflow-x-auto leading-relaxed">
{`src/
├── main.tsx                # Client mounting file
├── index.css               # Security styles & tailwind overrides
├── App.tsx                 # Core App controller, state context & auth observer
│
├── types.ts                # Master shared TypeScript interface mappings
│
└── components/             # Sub-component modules directory
    ├── Sidebar.tsx         # Responsive navigation sidebar
    ├── Dashboard.tsx       # Bento dashboard stats & visual bar metrics
    ├── AIAnalyzer.tsx      # Gemini scam analysis & circular gauges
    ├── Academy.tsx         # micro-curriculum lesson renderer, quiz, certificate
    ├── ThreatMap.tsx       # Incident logger & coordinate plotting map
    ├── Contacts.tsx        # Searchable regional authority directories
    └── BlueprintViewer.tsx # Documentation viewer interface (This Screen)`}
              </pre>

              <div className="space-y-2">
                <h4 className="font-bold text-slate-200">State Management Architecture:</h4>
                <p className="leading-relaxed">
                  We leverage clean **React State hooks** combined with local memory synchronization. User profiles, lesson completion tallies, and active telemetry arrays are updated dynamically via Express API endpoints and fed into the components tree, avoiding excessive re-renders.
                </p>
              </div>
            </div>
          )}

          {/* INTEGRATIONS TAB */}
          {activeTab === "integrations" && (
            <div className="space-y-6 animate-fade-in text-xs text-slate-300">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">External Service Integration Points</h3>
                <p className="text-xs text-slate-400">YouTube Video Curriculums, Maps telemetry & Government API fallbacks</p>
              </div>

              <div className="space-y-4">
                {/* Integration 1 */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                  <h4 className="font-mono font-semibold text-pink-400 text-xs flex items-center gap-1">
                    <Tv2 className="w-4 h-4" /> YouTube API (Educational Video Integration)
                  </h4>
                  <p className="leading-relaxed">
                    Rather than bloating local container assets with gigabytes of raw video files, we integrate the <strong>YouTube IFrame Player API</strong>. We store compact 11-character YouTube video identifiers in the `lessons` database collections (e.g. `dQw4w9WgXcQ`), and compile standard visual IFrames on-the-fly.
                  </p>
                </div>

                {/* Integration 2 */}
                <div className="p-4 rounded-lg bg-slate-950 border border-slate-900 space-y-2">
                  <h4 className="font-mono font-semibold text-cyan-400 text-xs flex items-center gap-1">
                    <Globe className="w-4 h-4" /> National Cyber Crime Portal Forwarding
                  </h4>
                  <p className="leading-relaxed">
                    To automate threat submissions safely, our backend endpoints queue report payloads and structure them into federal formats. In production, we integrate with secure REST API interfaces published by national reporting desks.
                  </p>
                  <div className="p-3 bg-red-500/5 border border-red-500/10 rounded font-mono text-[9px] text-red-400">
                    CRITICAL EXCEPTION ROUTINE: If government endpoints time out or go offline, report states are cached locally inside a retry queue, preventing user submission losses.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* IMPLEMENTATION ROADMAP TAB */}
          {activeTab === "roadmap" && (
            <div className="space-y-6 animate-fade-in text-xs text-slate-300">
              <div className="border-b border-slate-900 pb-4">
                <h3 className="font-display font-bold text-lg text-white">Sprints Roadmap (2-Month Timeline)</h3>
                <p className="text-xs text-slate-400">Founding team execution plan for limited resources</p>
              </div>

              <div className="relative border-l-2 border-slate-800 ml-4 pl-6 space-y-6">
                {/* Sprint 1 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-emerald-500 border-4 border-slate-900" />
                  <h4 className="font-display font-bold text-white text-sm">Sprint A: Core Framework (Weeks 1-2)</h4>
                  <p className="text-slate-400 mt-1 leading-relaxed">
                    Complete basic layout frameworks, theme configurations, and establish Firebase Auth interfaces. Build the central database seeds for structured lessons and hotlines. Setup server-side Express proxies.
                  </p>
                </div>

                {/* Sprint 2 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-cyan-500 border-4 border-slate-900" />
                  <h4 className="font-display font-bold text-white text-sm">Sprint B: Core Modules Launch (Weeks 3-4)</h4>
                  <p className="text-slate-400 mt-1 leading-relaxed">
                    Establish the primary **AI Scam Analyzer** connected to Gemini 3.5 API. Build the active **Security Academy** with 20+ lessons, scenario quizzes, and dynamic certificate modules.
                  </p>
                </div>

                {/* Sprint 3 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-blue-500 border-4 border-slate-900" />
                  <h4 className="font-display font-bold text-white text-sm">Sprint C: Regional Crowdsourcing (Weeks 5-6)</h4>
                  <p className="text-slate-400 mt-1 leading-relaxed">
                    Build **Threat Maps** with crowdsourced incident registries. Implement simulated government submission routines and community score loops. Integrate mobile spam advisories feed.
                  </p>
                </div>

                {/* Sprint 4 */}
                <div className="relative">
                  <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full bg-orange-500 border-4 border-slate-900" />
                  <h4 className="font-display font-bold text-white text-sm">Sprint D: Production Release (Weeks 7-8)</h4>
                  <p className="text-slate-400 mt-1 leading-relaxed">
                    Refine layouts, perform extreme responsive design testing across mobile/desktop, and conduct security reviews (XSS checks, key audits). Deploy application on Vercel and Cloud Run.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
