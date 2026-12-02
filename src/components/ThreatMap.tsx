import React, { useState } from "react";
import {
  MapPin,
  AlertOctagon,
  PlusCircle,
  Send,
  CheckCircle,
  Info,
  Map,
  Loader2,
  FileText,
  Copy,
  Check,
  Download,
  X,
} from "lucide-react";
import { IncidentReport, UserProfile } from "../types";

interface ThreatMapProps {
  incidents: IncidentReport[];
  user: UserProfile | null;
  onRefreshUser: () => void;
  onAddIncident: (report: any) => Promise<any>;
  onIncidentUpdated: (incident: IncidentReport) => void;
}

export default function ThreatMap({
  incidents,
  onRefreshUser,
  onAddIncident,
  onIncidentUpdated,
}: ThreatMapProps) {
  const [showReportForm, setShowReportForm] = useState(false);
  const [filterType, setFilterType] = useState("All");
  const [filterSeverity, setFilterSeverity] = useState("All");

  // Report Form Inputs
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<IncidentReport["type"]>("Financial Fraud");
  const [location, setLocation] = useState("");
  const [severity, setSeverity] = useState<IncidentReport["severity"]>("Medium");

  // Form & forwarding states
  const [submitting, setSubmitting] = useState(false);
  const [subSuccess, setSubSuccess] = useState<IncidentReport | null>(null);
  const [forwardingId, setForwardingId] = useState<string | null>(null);
  const [forwardNotice, setForwardNotice] = useState<string | null>(null);

  // FIR Letter Modal states
  const [firModal, setFirModal] = useState<{ title: string; letter: string } | null>(null);
  const [firCopied, setFirCopied] = useState(false);

  const categories = ["All", "Financial Fraud", "Phishing & Identity", "Device Compromise", "Harassment"];
  const severities = ["All", "Low", "Medium", "High"];

  const filteredIncidents = incidents.filter((i) => {
    const matchesType = filterType === "All" || i.type === filterType;
    const matchesSeverity = filterSeverity === "All" || i.severity === filterSeverity;
    return matchesType && matchesSeverity;
  });

  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !location) return;

    setSubmitting(true);
    setSubSuccess(null);

    try {
      const payload = { title, description, type, location, severity };
      const newReport = await onAddIncident(payload);

      setSubSuccess(newReport);
      setTitle("");
      setDescription("");
      setLocation("");
      onRefreshUser();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForwardToGovernment = async (reportId: string) => {
    setForwardingId(reportId);
    setForwardNotice(null);
    try {
      const res = await fetch(`/api/incidents/${reportId}/forward`, {
        method: "POST",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.incident) {
          onIncidentUpdated(data.incident);
        }
        onRefreshUser();
        setForwardNotice(
          `Incident forwarded to National Cyber Crime Desk. Tracking Ref: ${data.governmentRefId}`
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setForwardingId(null);
    }
  };

  const handleOpenFirDraft = async (inc: IncidentReport) => {
    try {
      const res = await fetch(`/api/incidents/${inc.id}/fir`);
      if (res.ok) {
        const data = await res.json();
        setFirModal({ title: inc.title, letter: data.letter });
        setFirCopied(false);
      }
    } catch (err) {
      console.error("Failed to generate FIR draft:", err);
    }
  };

  const handleDownloadFir = () => {
    if (!firModal) return;
    const blob = new Blob([firModal.letter], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Cybercrime-FIR-Draft-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Map Indian geo coordinates (lat ~8..37, lng ~68..97) neatly inside SVG viewBox 400x300
  const mapCoords = (inc: IncidentReport, idx: number) => {
    const lat = inc.lat ?? 18 + (idx % 5) * 3;
    const lng = inc.lng ?? 73 + (idx % 4) * 4;
    const x = Math.min(Math.max(((lng - 68) / 29) * 180 + 115, 115), 290);
    const y = Math.min(Math.max(((37 - lat) / 29) * 220 + 40, 45), 275);
    return { x, y };
  };

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            <MapPin className="w-6 h-6 text-red-400" />
            Threat Registry &amp; Reports
          </h2>
          <p className="text-sm text-slate-400 max-w-2xl">
            Crowdsourced regional cybercrime telemetry backed by SQLite. Log suspicious activities, generate formal FIR complaint drafts, or escalate to federal cyber cells.
          </p>
        </div>

        <button
          onClick={() => {
            setShowReportForm(!showReportForm);
            setSubSuccess(null);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-500 hover:bg-red-400 text-slate-950 font-display font-bold text-xs rounded-lg shadow-lg shadow-red-500/10 cursor-pointer transition-all"
        >
          <PlusCircle className="w-4.5 h-4.5" />
          {showReportForm ? "View Threat Map" : "Report New Fraud"}
        </button>
      </div>

      {forwardNotice && (
        <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>{forwardNotice}</span>
          </div>
          <button onClick={() => setForwardNotice(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!showReportForm ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Map className="w-4 h-4 text-red-400" /> Active Regional Telemetry Nodes
              </span>

              <div className="aspect-[4/3] w-full bg-slate-950 border border-slate-900 rounded-lg overflow-hidden relative flex items-center justify-center">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#111a30_1px,transparent_1px),linear-gradient(to_bottom,#111a30_1px,transparent_1px)] bg-[size:24px_24px] opacity-40" />

                <svg viewBox="0 0 400 300" className="w-full h-full relative z-10 max-w-md mx-auto">
                  <path
                    d="M 120 40 L 220 30 L 240 70 L 280 120 L 300 200 L 250 270 L 180 290 L 150 250 L 110 180 Z"
                    fill="none"
                    stroke="#1e2d4d"
                    strokeWidth="1.5"
                    strokeDasharray="3,3"
                  />

                  {filteredIncidents.map((inc, i) => {
                    const color =
                      inc.severity === "High" ? "#ef4444" : inc.severity === "Medium" ? "#f97316" : "#3b82f6";
                    const { x, y } = mapCoords(inc, i);
                    const boxX = Math.min(Math.max(x - 65, 10), 265);
                    const boxY = y > 60 ? y - 44 : y + 12;
                    return (
                      <g key={inc.id} className="cursor-pointer group">
                        {inc.severity === "High" && (
                          <circle
                            cx={x}
                            cy={y}
                            r="8"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1"
                            className="animate-ping"
                            style={{ transformOrigin: `${x}px ${y}px` }}
                          />
                        )}
                        <circle
                          cx={x}
                          cy={y}
                          r="5"
                          fill={color}
                          className="transition-all group-hover:scale-150 duration-200"
                        />
                        <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                          <rect x={boxX} y={boxY} width="130" height="34" rx="4" fill="#0e1726" stroke="#1b2a4a" strokeWidth="1" />
                          <text x={boxX + 65} y={boxY + 13} fill="#ffffff" fontSize="6.5" fontWeight="bold" textAnchor="middle">
                            {inc.title.slice(0, 26)}
                          </text>
                          <text x={boxX + 65} y={boxY + 25} fill="#ef4444" fontSize="5.8" textAnchor="middle">
                            {inc.type} | {inc.location}
                          </text>
                        </g>
                      </g>
                    );
                  })}
                </svg>

                <div className="absolute bottom-3 left-3 p-2.5 rounded border border-sec-border bg-slate-900/95 flex flex-col gap-1.5 z-20 text-[9px] font-mono">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500" /> High Severity (Financial Theft)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-orange-500" /> Medium Severity (Phishing alerts)
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Low Severity (System advisories)
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl border border-sec-border bg-sec-card flex flex-wrap gap-3">
              <div className="space-y-1 w-full sm:w-auto">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Category Filter</span>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-slate-950 border border-sec-border rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-red-500/50"
                >
                  {categories.map((c, idx) => (
                    <option key={idx} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1 w-full sm:w-auto">
                <span className="text-[10px] font-mono text-slate-500 uppercase block">Severity Filter</span>
                <select
                  value={filterSeverity}
                  onChange={(e) => setFilterSeverity(e.target.value)}
                  className="bg-slate-950 border border-sec-border rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-red-500/50"
                >
                  {severities.map((s, idx) => (
                    <option key={idx} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3.5 max-h-[460px] overflow-y-auto pr-1">
              {filteredIncidents.length > 0 ? (
                filteredIncidents.map((inc) => (
                  <div key={inc.id} className="p-4 rounded-xl border border-sec-border bg-sec-card space-y-3">
                    <div className="flex items-start justify-between gap-2 border-b border-slate-900 pb-2">
                      <div>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-400 font-mono">
                          {inc.type}
                        </span>
                        <h4 className="font-semibold text-sm text-slate-200 mt-1">{inc.title}</h4>
                      </div>
                      <span
                        className={`text-[9px] px-2 py-0.5 rounded font-mono uppercase font-bold ${
                          inc.severity === "High"
                            ? "bg-red-500/10 text-red-400"
                            : inc.severity === "Medium"
                            ? "bg-orange-500/10 text-orange-400"
                            : "bg-blue-500/10 text-blue-400"
                        }`}
                      >
                        {inc.severity}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">{inc.description}</p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
                      <span>
                        Location: <strong className="text-slate-300">{inc.location}</strong>
                      </span>
                      <span>Date: {inc.date}</span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-slate-900 text-xs">
                      <div className="flex items-center gap-2">
                        {inc.governmentRefId ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-mono">
                            <CheckCircle className="w-3.5 h-3.5" /> Ref: {inc.governmentRefId}
                          </span>
                        ) : (
                          <button
                            onClick={() => handleForwardToGovernment(inc.id)}
                            disabled={forwardingId !== null}
                            className="text-[10px] text-red-400 hover:text-white inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 px-2.5 py-1 rounded-full cursor-pointer transition-all"
                          >
                            {forwardingId === inc.id ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" /> Forwarding...
                              </>
                            ) : (
                              <>
                                <Send className="w-3 h-3" /> Push to Govt Portal
                              </>
                            )}
                          </button>
                        )}

                        <button
                          onClick={() => handleOpenFirDraft(inc)}
                          className="text-[10px] text-cyan-400 hover:text-white inline-flex items-center gap-1 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-full cursor-pointer transition-all"
                        >
                          <FileText className="w-3 h-3" /> FIR Draft
                        </button>
                      </div>

                      <span className="text-[10px] text-slate-500">
                        Status: <strong className="text-slate-300">{inc.status}</strong>
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center border border-sec-border rounded-xl bg-slate-900/10 space-y-2">
                  <AlertOctagon className="w-8 h-8 text-slate-600 mx-auto" />
                  <h5 className="font-semibold text-slate-400 text-xs">No threats registered</h5>
                  <p className="text-[10px] text-slate-500">No active threat alerts match your filter matrix.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 md:p-8 rounded-xl border border-sec-border bg-sec-card max-w-2xl mx-auto space-y-6">
          <div className="border-b border-slate-900 pb-4">
            <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5.5 h-5.5 text-red-400" /> Formulate Public Security Incident
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Your submissions are persisted in SQLite and aggregated dynamically in our telemetry graphs, helping protect students and families.
            </p>
          </div>

          {subSuccess ? (
            <div className="p-6 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-center space-y-4 animate-fade-in">
              <div className="w-14 h-14 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="font-display font-bold text-white text-base">Incident Registered Successfully</h4>
                <p className="text-xs text-slate-300">
                  Congratulations! You earned <strong className="text-emerald-400">+25 Safety XP points</strong> for contributing to the threat map.
                </p>
              </div>

              <div className="p-4 bg-slate-950 rounded border border-slate-900 text-xs text-left max-w-sm mx-auto space-y-1">
                <div>
                  <span className="font-mono text-[9px] text-slate-500">ID:</span>{" "}
                  <code className="text-slate-300">{subSuccess.id}</code>
                </div>
                <div>
                  <span className="font-mono text-[9px] text-slate-500">TITLE:</span>{" "}
                  <span className="text-slate-300 font-medium">{subSuccess.title}</span>
                </div>
                <div>
                  <span className="font-mono text-[9px] text-slate-500">LOCATION:</span>{" "}
                  <span className="text-slate-300">{subSuccess.location}</span>
                </div>
                <div>
                  <span className="font-mono text-[9px] text-slate-500">STATUS:</span>{" "}
                  <span className="text-amber-400 font-bold">{subSuccess.status}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  onClick={() => handleOpenFirDraft(subSuccess)}
                  className="px-4 py-2 bg-cyan-500/10 border border-cyan-500/30 text-xs text-cyan-300 hover:bg-cyan-500/20 rounded cursor-pointer inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> View FIR Complaint Draft
                </button>
                <button
                  onClick={() => setShowReportForm(false)}
                  className="px-4 py-2 bg-slate-900 border border-sec-border text-xs text-slate-300 hover:text-white rounded cursor-pointer"
                >
                  View Threat Map
                </button>
                <button
                  onClick={() => setSubSuccess(null)}
                  className="px-4 py-2 bg-red-500 text-slate-950 font-semibold text-xs rounded cursor-pointer"
                >
                  Log Another Incident
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                    Incident Header Title
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Electricity bill smishing message"
                    className="w-full px-3.5 py-2 bg-slate-950 rounded border border-sec-border focus:border-red-500/50 focus:outline-none text-xs text-slate-200"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                    Location (State/City)
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. New Delhi, Dwarka"
                    className="w-full px-3.5 py-2 bg-slate-950 rounded border border-sec-border focus:border-red-500/50 focus:outline-none text-xs text-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                    Incident Category
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as IncidentReport["type"])}
                    className="w-full px-3.5 py-2 bg-slate-950 rounded border border-sec-border focus:border-red-500/50 focus:outline-none text-xs text-slate-200"
                  >
                    <option value="Financial Fraud">Financial Fraud (UPI Scams, OTP traps)</option>
                    <option value="Phishing & Identity">Phishing &amp; Identity (Spoof emails, SIM Swap)</option>
                    <option value="Device Compromise">Device Compromise (APK Malware, Screen lockouts)</option>
                    <option value="Harassment">Harassment (Extortion calls, Cyberbullying)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                    Severity Assessment
                  </label>
                  <select
                    value={severity}
                    onChange={(e) => setSeverity(e.target.value as IncidentReport["severity"])}
                    className="w-full px-3.5 py-2 bg-slate-950 rounded border border-sec-border focus:border-red-500/50 focus:outline-none text-xs text-slate-200"
                  >
                    <option value="Low">Low Severity (Heuristic threat only)</option>
                    <option value="Medium">Medium Severity (Attempted threat, no funds lost)</option>
                    <option value="High">High Severity (Successful fraud, account empty)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
                  Detailed Event Description
                </label>
                <textarea
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Paste details of the message, numbers that contacted you, names claimed, financial portals compromised, or software requested. Keep it objective."
                  className="w-full h-32 p-3.5 bg-slate-950 rounded border border-sec-border focus:border-red-500/50 focus:outline-none text-xs text-slate-200 resize-none leading-relaxed"
                />
              </div>

              <div className="p-3 bg-red-500/5 border border-red-500/10 rounded-lg text-xs text-slate-400 flex gap-2">
                <Info className="w-4.5 h-4.5 text-red-400 flex-shrink-0" />
                <p>
                  To protect public privacy, do NOT include your personal account numbers, passwords, card CVVs, or private identity numbers in the description text block.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-lg bg-red-500 hover:bg-red-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-600 font-display font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                {submitting ? "Submitting Incident Report..." : "Verify and Submit to Registry"}
              </button>
            </form>
          )}
        </div>
      )}

      {/* FIR Complaint Draft Modal */}
      {firModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-2xl p-6 bg-sec-card border border-sec-border rounded-2xl space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-900 pb-3">
              <div>
                <h3 className="font-display font-bold text-white text-base flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" /> Cybercrime FIR / Complaint Draft
                </h3>
                <p className="text-[11px] text-slate-400">{firModal.title}</p>
              </div>
              <button
                onClick={() => setFirModal(null)}
                className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-900 font-mono text-xs text-slate-200 whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed">
              {firModal.letter}
            </pre>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-900">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(firModal.letter);
                  setFirCopied(true);
                  setTimeout(() => setFirCopied(false), 1500);
                }}
                className="px-3.5 py-2 rounded-lg bg-slate-900 border border-sec-border text-xs text-slate-200 hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
              >
                {firCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {firCopied ? "Copied" : "Copy Text"}
              </button>
              <button
                onClick={handleDownloadFir}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-display font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" /> Download .txt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
