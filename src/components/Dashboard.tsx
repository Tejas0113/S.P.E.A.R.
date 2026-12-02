import React from "react";
import { 
  ShieldCheck, 
  Terminal, 
  BookOpen, 
  MapPin, 
  PhoneCall, 
  ArrowRight, 
  AlertTriangle, 
  Award, 
  Users, 
  FileText,
  Activity,
  Rss
} from "lucide-react";
import { UserProfile, NewsAlert, IncidentReport } from "../types";

interface DashboardProps {
  user: UserProfile | null;
  news: NewsAlert[];
  incidents: IncidentReport[];
  lessonsCount: number;
  health: {
    aiConfigured: boolean;
    stats: { analyses: number; incidents: number; lessons: number; users: number };
  } | null;
  setTab: (tab: string) => void;
}

export default function Dashboard({
  user,
  news,
  incidents,
  lessonsCount,
  health,
  setTab,
}: DashboardProps) {
  const totalLessons = lessonsCount || 6;
  const totalXP = user?.score || 0;
  const completedCount = user?.completedLessons?.length || 0;
  const reportsCount = user?.reportsFiledCount || 0;
  const analysesCount = health?.stats?.analyses ?? 0;

  // Level & Security Rating Heuristic
  const getSecurityTier = (score: number) => {
    if (score >= 200) return { title: "Fortified Pro", rating: "Elite Cybersecurity Shield", color: "text-emerald-400", bg: "bg-emerald-500/10 border-emerald-500/20" };
    if (score >= 100) return { title: "Vigilant Citizen", rating: "Active Threat Defender", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/20" };
    return { title: "Vulnerable Recruit", rating: "Requires Basic Training", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/20" };
  };

  const tier = getSecurityTier(totalXP);

  // Group incidents by type for visual charts
  const incidentGroups = incidents.reduce((acc, curr) => {
    acc[curr.type] = (acc[curr.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const chartData = [
    { name: "Financial Fraud", count: incidentGroups["Financial Fraud"] || 0, color: "bg-emerald-500" },
    { name: "Phishing & Identity", count: incidentGroups["Phishing & Identity"] || 0, color: "bg-cyan-500" },
    { name: "Device Compromise", count: incidentGroups["Device Compromise"] || 0, color: "bg-blue-500" },
    { name: "Harassment Scams", count: incidentGroups["Harassment"] || 0, color: "bg-red-500" }
  ];

  const maxCount = Math.max(...chartData.map(d => d.count), 1);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative p-6 md:p-8 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-950 to-sec-card border border-sec-border overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl" />
        <div className="absolute right-10 bottom-0 w-72 h-72 bg-blue-500/5 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono">
              <Activity className="w-3.5 h-3.5 animate-pulse" />
              SYSTEM STATUS: SECURED & MONITORING
            </div>
            <h2 className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight">
              Welcome back, {user?.displayName || "Guest Defender"}!
            </h2>
            <p className="text-slate-400 text-sm md:text-base max-w-xl">
              S.P.E.A.R. (Systemic Prevention, Elite Awareness &amp; Resilience) consolidates threat telemetry, interactive safety academies, and artificial intelligence to protect your digital footprint.
            </p>
          </div>

          {/* Quick Score */}
          <div className={`p-4 rounded-xl border ${tier.bg} flex items-center gap-4 flex-shrink-0 md:max-w-xs`}>
            <div className="p-3 rounded-lg bg-slate-900 border border-sec-border">
              <Award className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <div className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">
                DEFENSE IQ RATING
              </div>
              <div className="text-lg font-bold text-white font-display">
                {tier.title}
              </div>
              <div className={`text-xs ${tier.color} font-medium`}>
                {tier.rating}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Key Telemetry Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Safety Academy Progress</span>
            <BookOpen className="w-4.5 h-4.5 text-blue-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-white">
              {completedCount} <span className="text-sm font-normal text-slate-400">/ {totalLessons} Completed</span>
            </div>
            <p className="text-xs text-slate-500">Includes live scenarios and certificates</p>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
            <div className="bg-blue-500 h-full" style={{ width: `${Math.min((completedCount / totalLessons) * 100, 100)}%` }} />
          </div>
        </div>

        <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Community Threats Logged</span>
            <MapPin className="w-4.5 h-4.5 text-red-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-white">
              {reportsCount} <span className="text-sm font-normal text-slate-400">Filed Reports</span>
            </div>
            <p className="text-xs text-slate-500">Points awarded for crowdsourced alerts</p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-900 border border-sec-border text-[10px] font-mono text-emerald-400">
            <ShieldCheck className="w-3 h-3" /> VERIFIED CREDENTIALS
          </div>
        </div>

        <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">AI Scans Run</span>
            <Terminal className="w-4.5 h-4.5 text-cyan-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-white">
              {analysesCount} <span className="text-sm font-normal text-slate-400">Logged Scans</span>
            </div>
            <p className="text-xs text-slate-500">
              {health?.aiConfigured ? "Gemini AI + Heuristic Scanner" : "Heuristic Engine (Gemini Ready)"}
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-[10px] font-mono text-cyan-400">
            {health?.aiConfigured ? "MODEL: GEMINI-3.5-FLASH-LITE" : "ENGINE: HEURISTIC ACTIVE"}
          </div>
        </div>

        <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">National Hotlines</span>
            <PhoneCall className="w-4.5 h-4.5 text-orange-400" />
          </div>
          <div className="space-y-1">
            <div className="text-2xl font-bold font-display text-white">
              1930 <span className="text-sm font-normal text-slate-400">Active</span>
            </div>
            <p className="text-xs text-slate-500">Immediate access and contacts portal</p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-[10px] font-mono text-orange-400">
            EMERGENCY PROTOCOL ACTIVE
          </div>
        </div>
      </div>

      {/* Main Grid Content: Core Modules & Telemetry Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Modules & Visual Stat charts */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="font-display font-semibold text-lg text-white">Security Modules</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Analyzer */}
            <div className="p-6 rounded-xl border border-sec-border bg-sec-card hover:border-cyan-500/50 transition-all duration-200 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="p-2.5 bg-cyan-500/10 border border-cyan-500/30 rounded-lg w-fit text-cyan-400">
                  <Terminal className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-white text-lg">AI Scam Analyzer</h4>
                <p className="text-slate-400 text-sm">
                  Paste suspicious messages, URLs, or SMS. Real-time scanning identifies fraud patterns, manipulation tactics, and defense plans.
                </p>
              </div>
              <button 
                onClick={() => setTab("analyzer")}
                className="inline-flex items-center gap-1.5 text-xs text-cyan-400 font-mono hover:text-white transition-colors cursor-pointer"
              >
                Launch Analyzer <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Academy */}
            <div className="p-6 rounded-xl border border-sec-border bg-sec-card hover:border-blue-500/50 transition-all duration-200 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="p-2.5 bg-blue-500/10 border border-blue-500/30 rounded-lg w-fit text-blue-400">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-white text-lg">Security Academy</h4>
                <p className="text-slate-400 text-sm">
                  Interactive modules with videos and quizzes covering phishing, UPI fraud, SIM hijacking, and identity theft. Receive safety certifications.
                </p>
              </div>
              <button 
                onClick={() => setTab("academy")}
                className="inline-flex items-center gap-1.5 text-xs text-blue-400 font-mono hover:text-white transition-colors cursor-pointer"
              >
                Open Academy <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Reports */}
            <div className="p-6 rounded-xl border border-sec-border bg-sec-card hover:border-red-500/50 transition-all duration-200 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="p-2.5 bg-red-500/10 border border-red-500/30 rounded-lg w-fit text-red-400">
                  <MapPin className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-white text-lg">Threat Map & Reports</h4>
                <p className="text-slate-400 text-sm">
                  Log security incidents locally or simulate direct submissions to National Cyber Crime portal. Earn validation points and warn your neighborhood.
                </p>
              </div>
              <button 
                onClick={() => setTab("threats")}
                className="inline-flex items-center gap-1.5 text-xs text-red-400 font-mono hover:text-white transition-colors cursor-pointer"
              >
                Access Threat Registry <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Contacts */}
            <div className="p-6 rounded-xl border border-sec-border bg-sec-card hover:border-orange-500/50 transition-all duration-200 flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="p-2.5 bg-orange-500/10 border border-orange-500/30 rounded-lg w-fit text-orange-400">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <h4 className="font-display font-bold text-white text-lg">Emergency Hotlines</h4>
                <p className="text-slate-400 text-sm">
                  National cybercrime phone numbers, state cyber cells directories, and local authority details for immediate help in financial fraud cases.
                </p>
              </div>
              <button 
                onClick={() => setTab("contacts")}
                className="inline-flex items-center gap-1.5 text-xs text-orange-400 font-mono hover:text-white transition-colors cursor-pointer"
              >
                View Directory <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Regional Crime Distribution Statistics (Custom Chart) */}
          <div className="p-6 rounded-xl border border-sec-border bg-sec-card space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-white text-base">Regional Cybercrime Distribution</h4>
                <p className="text-xs text-slate-400">Aggregated crowdsourced reports filed locally</p>
              </div>
              <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-slate-900 border border-sec-border rounded text-[10px] font-mono text-slate-300">
                <Activity className="w-3 h-3 text-cyan-400" /> DATA-DRIVEN TELEMETRY
              </div>
            </div>

            <div className="space-y-4">
              {chartData.map((data, idx) => {
                const percentage = (data.count / maxCount) * 100;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium">{data.name}</span>
                      <span className="font-mono text-slate-400 font-bold">{data.count} reported</span>
                    </div>
                    <div className="w-full bg-slate-900 h-3 rounded overflow-hidden border border-slate-800">
                      <div 
                        className={`${data.color} h-full transition-all duration-1000`} 
                        style={{ width: `${Math.max(percentage, 5)}%` }} 
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: High-Priority Live Advisory Ticker & Active Alerts */}
        <div className="lg:col-span-4 space-y-6">
          <div className="flex items-center gap-2">
            <Rss className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display font-semibold text-lg text-white">Advisory bulletins</h3>
          </div>

          <div className="space-y-4">
            {news.map((item) => (
              <div 
                key={item.id} 
                className={`p-4 rounded-xl border bg-sec-card space-y-3 transition-colors hover:bg-slate-900/30 ${
                  item.severity === "critical" 
                    ? "border-red-500/20 bg-red-500/5" 
                    : item.severity === "warning"
                    ? "border-orange-500/20 bg-orange-500/5"
                    : "border-sec-border"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono uppercase font-bold tracking-wider ${
                    item.severity === "critical"
                      ? "bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse"
                      : item.severity === "warning"
                      ? "bg-orange-500/10 text-orange-400 border border-orange-500/20"
                      : "bg-slate-800 text-slate-300"
                  }`}>
                    {item.type}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">{item.date}</span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-slate-100 leading-snug hover:text-emerald-400 cursor-pointer">
                    {item.title}
                  </h4>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                    {item.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/50 text-[10px] text-slate-500">
                  <span>Source: <strong className="text-slate-400 font-mono">{item.source}</strong></span>
                  <button 
                    onClick={() => setTab("contacts")}
                    className="text-emerald-400 hover:underline flex items-center gap-0.5"
                  >
                    Get Help <ArrowRight className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Stats Summary */}
          <div className="p-5 rounded-xl border border-sec-border bg-slate-900/20 space-y-4">
            <h4 className="text-xs font-mono tracking-widest text-slate-400 uppercase">Emergency Protocol Checklist</h4>
            <div className="space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                <p>Have you registered on National Cyber Portal (1930) for instant transaction disputes?</p>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                <p>Ensure that elderly relative devices have unauthorized AnyDesk/TeamViewer apps disabled.</p>
              </div>
              <div className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 flex-shrink-0" />
                <p>Test incoming SMS files through the S.P.E.A.R. AI Analyzer before tapping.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
