import React from "react";
import { 
  ShieldAlert, 
  BookOpen, 
  ShieldCheck, 
  MapPin, 
  PhoneCall, 
  Settings, 
  Terminal,
  LogOut,
  User,
  Award,
  ChevronLeft,
  ChevronRight,
  MessageSquareHeart
} from "lucide-react";
import { UserProfile } from "../types";

interface SidebarProps {
  currentTab: string;
  setTab: (tab: string) => void;
  user: UserProfile | null;
  onLogout: () => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({
  currentTab,
  setTab,
  user,
  onLogout,
  collapsed,
  setCollapsed
}: SidebarProps) {
  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: ShieldCheck, color: "text-emerald-400" },
    { id: "analyzer", label: "AI Scam Analyzer", icon: Terminal, color: "text-cyan-400" },
    { id: "academy", label: "Security Academy", icon: BookOpen, color: "text-blue-400" },
    { id: "threats", label: "Threat Map & Reports", icon: MapPin, color: "text-red-400" },
    { id: "contacts", label: "Emergency Helplines", icon: PhoneCall, color: "text-orange-400" },
    { id: "blueprints", label: "Technical Blueprints", icon: ShieldAlert, color: "text-purple-400" },
    { id: "feedback", label: "Feedback & Ratings", icon: MessageSquareHeart, color: "text-pink-400" },
  ];

  const getRank = (score: number) => {
    if (score >= 200) return { title: "Guardian", color: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5" };
    if (score >= 100) return { title: "Defender", color: "text-blue-400 border-blue-500/20 bg-blue-500/5" };
    return { title: "Recruit", color: "text-slate-400 border-slate-500/20 bg-slate-500/5" };
  };

  const rank = getRank(user?.score || 0);

  return (
    <aside 
      className={`fixed top-0 left-0 z-40 h-screen border-r border-sec-border bg-sec-card transition-all duration-300 flex flex-col justify-between ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div>
        {/* Logo Header */}
        <div className="flex items-center justify-between p-4 border-b border-sec-border h-16">
          {!collapsed ? (
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setTab("dashboard")}>
              <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h1 className="font-display font-bold text-lg text-white leading-none tracking-tight">
                  S.P.E.A.R.
                </h1>
                <span className="text-[9px] font-mono font-medium text-emerald-400 tracking-wider uppercase">
                  Prevention · Awareness
                </span>
              </div>
            </div>
          ) : (
            <div className="mx-auto p-1.5 bg-emerald-500/10 border border-emerald-500/30 rounded-lg cursor-pointer" onClick={() => setTab("dashboard")}>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
          )}

          <button 
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1 hover:bg-slate-800 rounded-md border border-sec-border text-slate-400 hover:text-white"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* User Badging */}
        {user && (
          <div className={`p-4 border-b border-sec-border bg-slate-900/20 ${collapsed ? "text-center" : ""}`}>
            {!collapsed ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-10 h-10 rounded-full bg-slate-800 border border-sec-border flex items-center justify-center text-emerald-400 font-display font-semibold text-lg">
                      {user.displayName.charAt(0)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 p-0.5 bg-emerald-500 rounded-full border-2 border-sec-card">
                      <Award className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium text-sm text-slate-200 line-clamp-1">{user.displayName}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded border uppercase font-mono ${rank.color}`}>
                        {rank.title}
                      </span>
                      <span className="text-[10px] text-slate-400 capitalize">{user.role}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Safety Score</span>
                    <span className="font-semibold text-emerald-400">{user.score} XP</span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-700/50">
                    <div 
                      className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full transition-all duration-500" 
                      style={{ width: `${Math.min((user.score / 300) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-sec-border flex items-center justify-center text-emerald-400 font-display font-medium text-sm">
                  {user.displayName.charAt(0)}
                </div>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">{user.score}</span>
              </div>
            )}
          </div>
        )}

        {/* Navigation Items */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-lg text-sm transition-all duration-150 group ${
                  isActive 
                    ? "bg-slate-800 text-white font-medium border border-sec-border shadow-md" 
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-200 border border-transparent"
                }`}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 transition-transform group-hover:scale-110 ${item.color}`} />
                {!collapsed && (
                  <span className="text-left flex-grow truncate">{item.label}</span>
                )}
                {isActive && !collapsed && (
                  <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout / Bottom */}
      <div className="p-3 border-t border-sec-border bg-slate-950/20">
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 p-3 text-slate-400 hover:text-red-400 hover:bg-red-500/5 rounded-lg text-sm transition-all duration-150 ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="w-5 h-5 flex-shrink-0 text-red-400/80" />
          {!collapsed && <span className="text-left font-medium">Log Out</span>}
        </button>
      </div>
    </aside>
  );
}
