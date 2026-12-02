import React, { useState, useEffect, useRef } from "react";
import { 
  Terminal as TermIcon, 
  ShieldAlert, 
  ShieldCheck, 
  Play, 
  HelpCircle, 
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  Clock,
  ArrowRight,
  Cpu,
  Database
} from "lucide-react";
import { ScamAnalysis } from "../types";

const PRESETS = [
  {
    title: "UPI Cashback Request",
    text: "CONGRATULATIONS! You have received a scratch card cashback of Rs. 4,999 from Google Pay. Click here to claim your reward instantly in your bank account: http://gpay-cashback-refunds.net/scratch-card. Scan QR and enter UPI PIN to claim."
  },
  {
    title: "Fake DHL Parcel Hold",
    text: "DHL Express Delivery Alert: Your parcel package tracking number #DHL-9842 is currently held at our sorting center due to incorrect address registration. Please confirm your billing street address and pay a small fee of $1.50 to schedule immediate dispatch: https://dhl-express-parcel-lookup.info/update."
  },
  {
    title: "Grandson Medical Panic SMS",
    text: "Grandpa, it is me! I am calling from a friend's phone. I got into a bad car accident in the city center. The police are threatening to lock me up unless I pay Rs 50,000 immediately for the other driver's repair bills. Please do not call my mom, she is too stressed. Send money to this UPI ID: emergency.aid@paytm."
  }
];

interface AIAnalyzerProps {
  aiConfigured?: boolean;
  onAnalysisComplete?: () => void;
}

export default function AIAnalyzer({ aiConfigured, onAnalysisComplete }: AIAnalyzerProps) {
  const [inputText, setInputText] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [logLines, setLogLines] = useState<string[]>([]);
  const [result, setResult] = useState<ScamAnalysis | null>(null);
  const [history, setHistory] = useState<ScamAnalysis[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const res = await fetch("/api/analyses?limit=8");
        if (res.ok) {
          setHistory(await res.json());
        }
      } catch (err) {
        console.error("Failed to load scan history:", err);
      }
    };
    loadHistory();
  }, []);

  // Terminal telemetry log timing
  const logsRef = useRef<HTMLDivElement>(null);

  const writeLogs = async (lines: string[], delay: number = 300) => {
    setLogLines([]);
    for (let i = 0; i < lines.length; i++) {
      await new Promise(resolve => setTimeout(resolve, delay));
      setLogLines(prev => [...prev, lines[i]]);
      if (logsRef.current) {
        logsRef.current.scrollTop = logsRef.current.scrollHeight;
      }
    }
  };

  const handleScan = async (textToScan: string = inputText) => {
    if (!textToScan || textToScan.trim().length === 0) return;
    
    setError(null);
    setResult(null);
    setAnalyzing(true);

    const telemetryLines = [
      "⚡ [SYSTEM] Launching S.P.E.A.R. Security Engine...",
      "⚡ [SYSTEM] Tokenizing input payload...",
      "⚡ [NET] Connecting to S.P.E.A.R. Express + SQLite backend...",
      aiConfigured
        ? "⚡ [AI] Binding Gemini model: gemini-3.5-flash-lite"
        : "⚡ [AI] Binding local threat heuristic engine (configure GEMINI_API_KEY in .env for AI)",
      "⚡ [AI] Evaluating psychological manipulation & credential risk...",
      "⚡ [DB] Persisting threat evaluation to SQLite audit log...",
    ];

    // Trigger terminal scrolling logs
    writeLogs(telemetryLines, 200);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToScan })
      });

      if (!response.ok) {
        throw new Error("Analysis failed. Server returned error status.");
      }

      const data: ScamAnalysis = await response.json();
      
      // Hold analyzing for 2 seconds to let the user admire the logs
      await new Promise(resolve => setTimeout(resolve, 1600));
      
      setResult(data);
      setHistory(prev => [data, ...prev.filter(item => item.id !== data.id).slice(0, 7)]);
      onAnalysisComplete?.();
    } catch (err: any) {
      setError("Unable to process request. Please verify your internet connection or API Key configs.");
      console.error(err);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApplyPreset = (text: string) => {
    setInputText(text);
    setError(null);
    setResult(null);
  };

  const getVerdictStyles = (verdict: string) => {
    switch (verdict) {
      case "FRAUD":
        return {
          bg: "bg-red-500/10 border-red-500/30 text-red-400",
          ring: "ring-red-500/20",
          icon: ShieldAlert,
          text: "Critical Threat: Verified Scam"
        };
      case "SUSPICIOUS":
        return {
          bg: "bg-orange-500/10 border-orange-500/30 text-orange-400",
          ring: "ring-orange-500/20",
          icon: AlertTriangle,
          text: "Suspicious Behavior Detected"
        };
      default:
        return {
          bg: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
          ring: "ring-emerald-500/20",
          icon: ShieldCheck,
          text: "No Known Scam Signatures"
        };
    }
  };

  const verdictMeta = result ? getVerdictStyles(result.verdict) : null;
  const VerdictIcon = verdictMeta ? verdictMeta.icon : ShieldCheck;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title Header */}
      <div className="space-y-2">
        <h2 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          <TermIcon className="w-6 h-6 text-cyan-400" />
          AI Scam Analyzer
        </h2>
        <p className="text-sm text-slate-400 max-w-2xl">
          Instantly evaluate suspicious SMS forwards, emails, payment requests, or URL domains. Powered by real-time server-side intelligence.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Panel (8 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
            <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">
              Suspicious Input Payload
            </label>
            
            <textarea
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                setError(null);
              }}
              placeholder="Paste suspicious text message, email snippet, URL links, or payment description details here..."
              className="w-full h-44 p-4 rounded-lg bg-slate-950 border border-sec-border focus:border-cyan-500/50 focus:outline-none text-slate-200 text-sm placeholder:text-slate-600 font-sans resize-none transition-all leading-relaxed"
            />

            {/* Presets Grid */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest block">
                Quick Test Scenarios
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {PRESETS.map((p, i) => (
                  <button
                    key={i}
                    onClick={() => handleApplyPreset(p.text)}
                    className="p-3 text-left rounded-lg bg-slate-900 border border-sec-border hover:border-cyan-500/30 hover:bg-slate-900/50 transition-all text-xs cursor-pointer group"
                  >
                    <div className="font-semibold text-slate-200 leading-none mb-1 group-hover:text-cyan-400 transition-colors">
                      {p.title}
                    </div>
                    <p className="text-slate-500 line-clamp-1 truncate text-[10px]">
                      {p.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Scan Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleScan()}
                disabled={analyzing || inputText.trim().length === 0}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:from-slate-800 disabled:to-slate-800 text-slate-950 disabled:text-slate-600 font-display font-semibold text-sm flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-cyan-500/10"
              >
                {analyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                    Analyzing Payload...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    Analyze Message
                  </>
                )}
              </button>
              
              <button
                onClick={() => {
                  setInputText("");
                  setResult(null);
                  setError(null);
                }}
                className="px-4 py-2.5 rounded-lg border border-sec-border bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>

            {error && (
              <div className="p-3.5 rounded-lg border border-red-500/20 bg-red-500/5 text-xs text-red-400 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}
          </div>

          {/* Telemetry log viewer while scanning */}
          {analyzing && (
            <div className="p-4 rounded-lg bg-slate-950 border border-cyan-500/20 font-mono text-xs text-cyan-400/80 space-y-1.5">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-900">
                <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
                <span className="font-bold text-[10px] tracking-wider text-cyan-400">TELEMETRY SCANNING LIVE</span>
              </div>
              <div ref={logsRef} className="max-h-40 overflow-y-auto space-y-1 pt-1 h-32">
                {logLines.map((line, index) => (
                  <div key={index} className="animate-fade-in">{line}</div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Results / History Panel (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {analyzing ? (
            <div className="p-6 rounded-xl border border-cyan-500/30 bg-slate-950/40 space-y-6 min-h-[380px] flex flex-col justify-between">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-900">
                <Cpu className="w-4 h-4 text-cyan-400 animate-spin" />
                <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-bold">S.P.E.A.R. Live Threat Scan</span>
              </div>

              <div className="flex flex-col items-center text-center space-y-4 my-auto py-4">
                {/* Pulsating radar scanning circle */}
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20 animate-ping" />
                  <div className="absolute inset-2 rounded-full border border-cyan-400/30 animate-pulse" />
                  <div className="w-14 h-14 rounded-full bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center shadow-lg shadow-cyan-500/20">
                    <TermIcon className="w-6 h-6 text-cyan-400 animate-pulse" />
                  </div>
                </div>
                
                <div className="space-y-1 w-full animate-pulse">
                  <h3 className="font-display font-bold text-white text-base tracking-wide">Analyzing Payload Live...</h3>
                  <p className="text-xs text-cyan-400 font-mono tracking-wider">Running full-stack safety evaluation</p>
                </div>
              </div>

              {/* Progress skeleton elements */}
              <div className="space-y-3 pt-4 border-t border-slate-900/60">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>HEURISTICS & NETWORK RULES</span>
                  <span className="animate-pulse">RUNNING...</span>
                </div>
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full w-4/5 rounded-full animate-pulse" />
                </div>
              </div>
            </div>
          ) : result ? (
            <div className="space-y-4 animate-fade-in">
              <div className={`p-6 rounded-xl border bg-sec-card space-y-5 ${verdictMeta?.bg}`}>
                
                {/* Verdict Headline Section */}
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-800/40">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">Analysis Verdict</span>
                    <div className="flex items-center gap-2">
                      <VerdictIcon className="w-5 h-5 flex-shrink-0" />
                      <h3 className="font-display font-bold text-lg text-white tracking-wide">
                        {result.verdict}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300 font-medium">
                      {result.scamType}
                    </p>
                  </div>

                  {/* Circular Risk Gauge */}
                  <div className="relative w-16 h-16 flex items-center justify-center flex-shrink-0">
                    <svg className="w-full h-full -rotate-90">
                      <circle cx="32" cy="32" r="28" fill="transparent" stroke="#1b2a4a" strokeWidth="4" />
                      <circle 
                        cx="32" cy="32" r="28" 
                        fill="transparent" 
                        stroke={result.verdict === "FRAUD" ? "#ef4444" : result.verdict === "SUSPICIOUS" ? "#f97316" : "#10b981"} 
                        strokeWidth="4" 
                        strokeDasharray={175} 
                        strokeDashoffset={175 - (175 * result.riskScore) / 100}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute font-mono font-bold text-sm text-white">{result.riskScore}%</div>
                  </div>
                </div>

                {/* Highly requested "Concise Detail Answer" Highlight Banner */}
                <div className="p-4 bg-slate-950/80 border border-slate-800/80 rounded-xl space-y-1.5 shadow-inner">
                  <div className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400 font-bold">Concise Summary Detail</span>
                  </div>
                  <p className="text-xs text-slate-100 leading-relaxed font-sans font-medium">
                    {result.explanation}
                  </p>
                </div>

                {/* Banner notice handling missing / fallback keys */}
                {result.isAiFallback && (
                  <div className="p-3.5 bg-amber-500/5 border border-amber-500/20 rounded-lg flex items-start gap-2.5 text-[11px] leading-relaxed text-amber-300">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0 text-amber-500 mt-0.5" />
                    <div className="space-y-1">
                      {result.isKeyMissing ? (
                        <>
                          <span className="font-bold text-amber-400 block">Heuristic Security Active</span>
                          <span>S.P.E.A.R. scanned this via the backend threat heuristic engine and saved it to SQLite. To unlock deep-reasoning Gemini AI analysis, add your <strong className="text-white">GEMINI_API_KEY</strong> to the project <strong className="text-white">.env</strong> file and restart the server.</span>
                        </>
                      ) : (
                        <>
                          <span className="font-bold text-amber-400 block">Gemini Network Load Balance Active</span>
                          <span>Gemini is currently under extremely high load. S.P.E.A.R. successfully secured your safety using our offline threat heuristic database.</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Danger Signs */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">Identified Red Flags</span>
                  <ul className="space-y-1.5 text-xs text-slate-300">
                    {result.dangerSigns.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Psychological tactics */}
                {result.tacticsUsed && result.tacticsUsed.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">Psychological Tactics Found</span>
                    <div className="flex flex-wrap gap-1.5">
                      {result.tacticsUsed.map((t, idx) => (
                        <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-sec-border text-slate-300 font-mono">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Safety recommendations */}
                <div className="space-y-2 pt-3 border-t border-slate-800">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 block">Defense Recommendations</span>
                  <ul className="space-y-1.5 text-xs text-emerald-300">
                    {result.safetyRecommendations.map((r, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl border border-sec-border bg-slate-900/10 flex flex-col items-center justify-center text-center h-full min-h-[300px] space-y-3">
              <div className="p-3 bg-slate-900 border border-sec-border rounded-full text-slate-500">
                <HelpCircle className="w-8 h-8" />
              </div>
              <h3 className="font-display font-semibold text-white">Awaiting Analysis</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                Paste raw details or select an interactive test preset card to trigger security evaluation.
              </p>
            </div>
          )}

          {/* Past History */}
          {history.length > 0 && (
            <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block">Session History Logs</span>
              <div className="space-y-2">
                {history.map((h, i) => (
                  <div 
                    key={i} 
                    onClick={() => {
                      setResult(h);
                      setInputText(h.inputText);
                    }}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-900 hover:border-slate-800 flex items-center justify-between cursor-pointer transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className={`w-2 h-2 rounded-full ${
                        h.verdict === "FRAUD" ? "bg-red-400" : h.verdict === "SUSPICIOUS" ? "bg-orange-400" : "bg-emerald-400"
                      }`} />
                      <div>
                        <div className="text-xs font-bold text-slate-200 line-clamp-1">{h.scamType}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{h.analyzedAt.split("T")[0]}</div>
                      </div>
                    </div>
                    <div className="font-mono text-xs font-bold text-slate-400">{h.riskScore}%</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
