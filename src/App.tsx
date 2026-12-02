import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import AIAnalyzer from "./components/AIAnalyzer";
import Academy from "./components/Academy";
import ThreatMap from "./components/ThreatMap";
import Contacts from "./components/Contacts";
import Feedback from "./components/Feedback";
import BlueprintViewer from "./components/BlueprintViewer";
import {
  UserProfile,
  IncidentReport,
  EmergencyContact,
  NewsAlert,
  FeedbackItem,
  Lesson,
} from "./types";
import { ShieldCheck, Award, Sliders, Sun, Moon } from "lucide-react";

interface HealthStatus {
  status: string;
  database: string;
  aiConfigured: boolean;
  stats: {
    users: number;
    incidents: number;
    analyses: number;
    lessons: number;
  };
}

export default function App() {
  const [currentTab, setTab] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // App Telemetry Data States
  const [user, setUser] = useState<UserProfile | null>(null);
  const [news, setNews] = useState<NewsAlert[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [health, setHealth] = useState<HealthStatus | null>(null);

  // Auth Inputs
  const [isSignUp, setIsSignUp] = useState(false);
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authName, setAuthName] = useState("");
  const [authRole, setAuthRole] = useState<UserProfile["role"]>("student");
  const [authError, setAuthError] = useState("");

  // Settings modification state
  const [settingsName, setSettingsName] = useState("");
  const [settingsRole, setSettingsRole] = useState<UserProfile["role"]>("student");
  const [settingsLanguage, setSettingsLanguage] = useState<UserProfile["settings"]["language"]>("en");
  const [settingsTheme, setSettingsTheme] = useState<"dark" | "light">("dark");
  const [settingsNotifications, setSettingsNotifications] = useState(true);
  const [settingsSmsAlerts, setSettingsSmsAlerts] = useState(false);

  const syncSettingsState = (profile: UserProfile | null) => {
    if (!profile) return;
    setSettingsName(profile.displayName);
    setSettingsRole(profile.role);
    setSettingsLanguage(profile.settings.language);
    setSettingsTheme(profile.settings.theme);
    setSettingsNotifications(profile.settings.notificationsEnabled);
    setSettingsSmsAlerts(profile.settings.smsAlertsEnabled);
  };

  // Apply light/dark mode class to <html>
  useEffect(() => {
    const theme = user?.settings?.theme || "dark";
    if (theme === "light") {
      document.documentElement.classList.add("theme-light");
    } else {
      document.documentElement.classList.remove("theme-light");
    }
  }, [user?.settings?.theme]);

  const fetchCurrentUser = async () => {
    try {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data: UserProfile | null = await res.json();
        setUser(data);
        syncSettingsState(data);
      }
    } catch (err) {
      console.error("Error fetching current user session:", err);
    }
  };

  const fetchHealth = async () => {
    try {
      const res = await fetch("/api/health");
      if (res.ok) {
        setHealth(await res.json());
      }
    } catch (err) {
      console.error("Error fetching system health:", err);
    }
  };

  const fetchAppData = async () => {
    try {
      const [resNews, resIncidents, resContacts, resFeedback, resLessons, resHealth] =
        await Promise.all([
          fetch("/api/news"),
          fetch("/api/incidents"),
          fetch("/api/contacts"),
          fetch("/api/feedback"),
          fetch("/api/lessons"),
          fetch("/api/health"),
        ]);

      if (resNews.ok) setNews(await resNews.json());
      if (resIncidents.ok) setIncidents(await resIncidents.json());
      if (resContacts.ok) setContacts(await resContacts.json());
      if (resFeedback.ok) setFeedback(await resFeedback.json());
      if (resLessons.ok) setLessons(await resLessons.json());
      if (resHealth.ok) setHealth(await resHealth.json());
    } catch (err) {
      console.error("Error fetching app data arrays:", err);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
    fetchAppData();
  }, []);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/auth/signin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      });

      if (res.ok) {
        const data: UserProfile = await res.json();
        setUser(data);
        syncSettingsState(data);
        setAuthEmail("");
        setAuthPassword("");
        fetchAppData();
      } else {
        const errData = await res.json();
        setAuthError(errData.error || "Login parameters invalid.");
      }
    } catch {
      setAuthError("Server unavailable. Please verify development console.");
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: authEmail,
          password: authPassword,
          displayName: authName,
          role: authRole,
        }),
      });

      if (res.ok) {
        const data: UserProfile = await res.json();
        setUser(data);
        syncSettingsState(data);
        setAuthEmail("");
        setAuthPassword("");
        setAuthName("");
        fetchAppData();
      } else {
        const errData = await res.json();
        setAuthError(errData.error || "Registration validation error.");
      }
    } catch {
      setAuthError("Server failed to register. Please retry.");
    }
  };

  const handleGuestLogin = async () => {
    setAuthError("");
    try {
      const res = await fetch("/api/auth/guest", {
        method: "POST",
      });

      if (res.ok) {
        const data: UserProfile = await res.json();
        setUser(data);
        syncSettingsState(data);
        fetchAppData();
      } else {
        setAuthError("Failed to authenticate guest session.");
      }
    } catch {
      setAuthError("Offline guest authentication error.");
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      setTab("dashboard");
      document.documentElement.classList.remove("theme-light");
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: settingsName,
          role: settingsRole,
          language: settingsLanguage,
          theme: settingsTheme,
          notificationsEnabled: settingsNotifications,
          smsAlertsEnabled: settingsSmsAlerts,
        }),
      });

      if (res.ok) {
        const data: UserProfile = await res.json();
        setUser(data);
        syncSettingsState(data);
        setShowSettings(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickThemeToggle = async () => {
    if (!user) return;
    const nextTheme = user.settings.theme === "dark" ? "light" : "dark";
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ theme: nextTheme }),
      });
      if (res.ok) {
        const data: UserProfile = await res.json();
        setUser(data);
        syncSettingsState(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddIncident = async (payload: any) => {
    const res = await fetch("/api/incidents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data: IncidentReport = await res.json();
      setIncidents((prev) => [data, ...prev]);
      fetchHealth();
      return data;
    }
    throw new Error("Failed to post report");
  };

  const handleIncidentUpdated = (updated: IncidentReport) => {
    setIncidents((prev) => prev.map((inc) => (inc.id === updated.id ? updated : inc)));
  };

  const handleAddFeedback = async (payload: any) => {
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data: FeedbackItem = await res.json();
      setFeedback((prev) => [data, ...prev]);
    }
  };

  const renderContent = () => {
    switch (currentTab) {
      case "dashboard":
        return (
          <Dashboard
            user={user}
            news={news}
            incidents={incidents}
            lessonsCount={lessons.length}
            health={health}
            setTab={setTab}
          />
        );
      case "analyzer":
        return <AIAnalyzer aiConfigured={health?.aiConfigured} onAnalysisComplete={fetchHealth} />;
      case "academy":
        return <Academy lessons={lessons} user={user} onRefreshUser={fetchCurrentUser} />;
      case "threats":
        return (
          <ThreatMap
            incidents={incidents}
            user={user}
            onRefreshUser={fetchCurrentUser}
            onAddIncident={handleAddIncident}
            onIncidentUpdated={handleIncidentUpdated}
          />
        );
      case "contacts":
        return <Contacts contacts={contacts} />;
      case "blueprints":
        return <BlueprintViewer />;
      case "feedback":
        return <Feedback feedback={feedback} user={user} onAddFeedback={handleAddFeedback} />;
      default:
        return (
          <Dashboard
            user={user}
            news={news}
            incidents={incidents}
            lessonsCount={lessons.length}
            health={health}
            setTab={setTab}
          />
        );
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-sec-dark flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="w-full max-w-md p-6 md:p-8 bg-sec-card border border-sec-border rounded-2xl space-y-6 shadow-2xl relative z-10 animate-fade-in">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-center text-emerald-400 mx-auto shadow-lg">
              <ShieldCheck className="w-7 h-7" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl text-white tracking-tight">
                S.P.E.A.R.
              </h1>
              <span className="text-[10px] font-mono font-bold tracking-wider text-emerald-400 uppercase block">
                Systemic Prevention, Elite Awareness &amp; Resilience
              </span>
            </div>
          </div>

          {isSignUp ? (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={authName}
                  onChange={(e) => setAuthName(e.target.value)}
                  placeholder="e.g. Alex Mercer"
                  className="w-full px-3.5 py-2.5 bg-slate-950 rounded-lg border border-sec-border focus:border-emerald-500/50 focus:outline-none text-xs text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@university.edu"
                  className="w-full px-3.5 py-2.5 bg-slate-950 rounded-lg border border-sec-border focus:border-emerald-500/50 focus:outline-none text-xs text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={4}
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 bg-slate-950 rounded-lg border border-sec-border focus:border-emerald-500/50 focus:outline-none text-xs text-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                    Your Role
                  </label>
                  <select
                    value={authRole}
                    onChange={(e) => setAuthRole(e.target.value as UserProfile["role"])}
                    className="w-full px-3 py-2.5 bg-slate-950 rounded-lg border border-sec-border focus:border-emerald-500/50 focus:outline-none text-xs text-slate-200"
                  >
                    <option value="student">Student / Campus</option>
                    <option value="parent">Family / Parent</option>
                    <option value="senior">Senior Citizen</option>
                  </select>
                </div>
              </div>

              {authError && <p className="text-[10px] text-red-400 font-mono text-center">{authError}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-semibold text-xs transition-all cursor-pointer shadow-lg shadow-emerald-500/10 uppercase"
              >
                Assemble Account
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="demo.student@spear.edu"
                  className="w-full px-3.5 py-2.5 bg-slate-950 rounded-lg border border-sec-border focus:border-emerald-500/50 focus:outline-none text-xs text-slate-200"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 bg-slate-950 rounded-lg border border-sec-border focus:border-emerald-500/50 focus:outline-none text-xs text-slate-200"
                />
              </div>

              {authError && <p className="text-[10px] text-red-400 font-mono text-center">{authError}</p>}

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-semibold text-xs transition-all cursor-pointer shadow-lg shadow-emerald-500/10 uppercase"
              >
                Authenticate Entry
              </button>
            </form>
          )}

          <div className="space-y-3 pt-2">
            <div className="relative flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-900"></div>
              </div>
              <span className="relative px-3 bg-sec-card text-[9px] font-mono uppercase tracking-widest text-slate-500">
                OR BYPASS GATEWAY
              </span>
            </div>

            <button
              type="button"
              onClick={handleGuestLogin}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white font-display font-bold text-xs transition-all cursor-pointer shadow-lg shadow-cyan-500/20 uppercase flex items-center justify-center gap-2 border border-cyan-400/20"
            >
              <ShieldCheck className="w-4 h-4 text-cyan-300 animate-pulse" />
              1-Click Guest &amp; Judge Entrance
            </button>
          </div>

          <div className="text-center text-xs text-slate-500 border-t border-slate-900 pt-4">
            {isSignUp ? (
              <p>
                Already have a profile?{" "}
                <button
                  onClick={() => {
                    setIsSignUp(false);
                    setAuthError("");
                  }}
                  className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                >
                  Sign In Here
                </button>
              </p>
            ) : (
              <p>
                New founding member?{" "}
                <button
                  onClick={() => {
                    setIsSignUp(true);
                    setAuthError("");
                  }}
                  className="text-emerald-400 hover:underline font-semibold cursor-pointer"
                >
                  Create Account
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sec-dark flex font-sans text-slate-200">
      <Sidebar
        currentTab={currentTab}
        setTab={setTab}
        user={user}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      <main
        className={`flex-grow min-h-screen transition-all duration-300 pb-16 flex flex-col ${
          sidebarCollapsed ? "ml-20" : "ml-64"
        }`}
      >
        <header className="h-16 border-b border-sec-border bg-sec-card flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <h2 className="font-display font-bold text-white text-sm tracking-wide capitalize">
              {currentTab === "blueprints" ? "Platform Technical Spec Blueprints" : currentTab}
            </h2>
            <div className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[9px] font-mono text-emerald-400">
              <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />{" "}
              {health?.database === "sqlite-connected" ? "SQLITE DB: ONLINE" : "NODES: ONLINE"}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-4 bg-slate-950 px-3.5 py-1 rounded-lg border border-sec-border text-xs">
              <div className="flex items-center gap-1.5 font-mono">
                <Award className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-400 text-[10px]">SAFETY XP:</span>
                <strong className="text-white">{user.score}</strong>
              </div>
              <div className="w-px h-3.5 bg-slate-800" />
              <div className="flex items-center gap-1.5 font-mono">
                <ShieldCheck className="w-4 h-4 text-blue-400" />
                <span className="text-slate-400 text-[10px]">COURSES:</span>
                <strong className="text-white">{user.completedLessons.length}</strong>
              </div>
            </div>

            <button
              onClick={handleQuickThemeToggle}
              className="p-2 hover:bg-slate-800 border border-sec-border text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              title={`Switch to ${user.settings.theme === "dark" ? "light" : "dark"} theme`}
            >
              {user.settings.theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-cyan-400" />
              )}
            </button>

            <button
              onClick={() => {
                syncSettingsState(user);
                setShowSettings(!showSettings);
              }}
              className="p-2 hover:bg-slate-800 border border-sec-border text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer relative"
              title="Settings & Role Config"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </header>

        <div className="p-6 md:p-8 max-w-7xl w-full mx-auto flex-grow">{renderContent()}</div>

        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-md p-6 bg-sec-card border border-sec-border rounded-xl space-y-5 shadow-2xl">
              <div className="border-b border-slate-900 pb-3">
                <h3 className="font-display font-bold text-white text-base">
                  Profile Security Configurations
                </h3>
                <p className="text-[10px] text-slate-400 mt-1">
                  Configure parameters to customize your security experience
                </p>
              </div>

              <form onSubmit={handleUpdateSettings} className="space-y-4 text-xs">
                <div className="space-y-1">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                    Display Identifier
                  </label>
                  <input
                    type="text"
                    required
                    value={settingsName}
                    onChange={(e) => setSettingsName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-sec-border focus:border-emerald-500/50 focus:outline-none text-slate-200 rounded"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      Profile Role Group
                    </label>
                    <select
                      value={settingsRole}
                      onChange={(e) => setSettingsRole(e.target.value as UserProfile["role"])}
                      className="w-full px-3 py-2 bg-slate-950 border border-sec-border focus:border-emerald-500/50 focus:outline-none text-slate-200 rounded"
                    >
                      <option value="student">Student / Campus</option>
                      <option value="parent">Family / Parent</option>
                      <option value="senior">Senior Citizen</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      Display Language
                    </label>
                    <select
                      value={settingsLanguage}
                      onChange={(e) =>
                        setSettingsLanguage(e.target.value as UserProfile["settings"]["language"])
                      }
                      className="w-full px-3 py-2 bg-slate-950 border border-sec-border focus:border-emerald-500/50 focus:outline-none text-slate-200 rounded"
                    >
                      <option value="en">English (US/UK)</option>
                      <option value="es">Español (ES)</option>
                      <option value="hi">Hindi (IN)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-900">
                  <label className="block text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                    Interface Theme
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSettingsTheme("dark")}
                      className={`py-2 px-3 rounded border text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                        settingsTheme === "dark"
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-semibold"
                          : "bg-slate-950 border-sec-border text-slate-400"
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" /> Dark Cyber
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettingsTheme("light")}
                      className={`py-2 px-3 rounded border text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                        settingsTheme === "light"
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400 font-semibold"
                          : "bg-slate-950 border-sec-border text-slate-400"
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" /> Light Mode
                    </button>
                  </div>
                </div>

                <div className="space-y-2 pt-1">
                  <label className="flex items-center justify-between p-2.5 rounded bg-slate-950 border border-sec-border cursor-pointer">
                    <span className="text-slate-300">Real-time Threat Notifications</span>
                    <input
                      type="checkbox"
                      checked={settingsNotifications}
                      onChange={(e) => setSettingsNotifications(e.target.checked)}
                      className="cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-2.5 rounded bg-slate-950 border border-sec-border cursor-pointer">
                    <span className="text-slate-300">Emergency SMS Advisory Alerts</span>
                    <input
                      type="checkbox"
                      checked={settingsSmsAlerts}
                      onChange={(e) => setSettingsSmsAlerts(e.target.checked)}
                      className="cursor-pointer"
                    />
                  </label>
                </div>

                <div className="flex gap-2 justify-end pt-3 border-t border-slate-900">
                  <button
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="px-4 py-2 bg-slate-900 border border-sec-border rounded text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-emerald-500 text-slate-950 font-display font-semibold rounded hover:bg-emerald-400 cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
