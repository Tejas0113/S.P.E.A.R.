import React, { useState } from "react";
import { 
  BookOpen, 
  Search, 
  Video, 
  HelpCircle, 
  CheckSquare, 
  ChevronRight, 
  ArrowLeft,
  Award,
  Play,
  BookmarkCheck,
  CheckCircle,
  FileCheck2,
  Download
} from "lucide-react";
import { Lesson, UserProfile } from "../types";

interface AcademyProps {
  lessons: Lesson[];
  user: UserProfile | null;
  onRefreshUser: () => void;
}

export default function Academy({ lessons, user, onRefreshUser }: AcademyProps) {
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Interactive checklist status for active lesson
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  
  // Quiz states
  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizStatus, setQuizStatus] = useState<"CORRECT" | "INCORRECT" | null>(null);
  const [completing, setCompleting] = useState(false);
  
  // Certificate view state
  const [showCertificate, setShowCertificate] = useState(false);

  const categories = [
    "All",
    "UPI & Payments",
    "Phishing & Links",
    "Social Engineering",
    "Senior/Family Scams",
    "Device & Password Security"
  ];

  const filteredLessons = lessons.filter(l => {
    const matchesCategory = filterCategory === "All" || l.category === filterCategory;
    const matchesSearch = l.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          l.summary.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenLesson = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setChecklist({});
    setQuizAnswer(null);
    setQuizSubmitted(false);
    setQuizStatus(null);
    setShowCertificate(false);
  };

  const handleToggleChecklist = (item: string) => {
    setChecklist(prev => ({ ...prev, [item]: !prev[item] }));
  };

  const allChecked = selectedLesson 
    ? selectedLesson.preventionTactics.every(t => checklist[t]) 
    : false;

  const handleSubmitQuiz = async () => {
    if (!selectedLesson || quizAnswer === null) return;
    
    setCompleting(true);
    try {
      const response = await fetch(`/api/lessons/${selectedLesson.id}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedAnswerIndex: quizAnswer })
      });

      if (response.ok) {
        const data = await response.json();
        setQuizSubmitted(true);
        if (data.isCorrect) {
          setQuizStatus("CORRECT");
          onRefreshUser(); // Updates Safety Score & Completion State globally
        } else {
          setQuizStatus("INCORRECT");
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCompleting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {!selectedLesson ? (
        // Curriculum Hub Directory View
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-blue-400" />
              Cyber Security Academy
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl">
              Complete dynamic micro-courses, test your split-second reactions with scenario quizzes, and download verified digital security certificates.
            </p>
          </div>

          {/* Search and Filters panel */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-sec-card p-4 rounded-xl border border-sec-border">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search courses..."
                className="w-full pl-10 pr-4 py-2 bg-slate-950 rounded-lg border border-sec-border focus:border-blue-500/50 focus:outline-none text-sm text-slate-200"
              />
            </div>

            {/* Category selection scrollbar */}
            <div className="flex gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {categories.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all cursor-pointer flex-shrink-0 ${
                    filterCategory === cat
                      ? "bg-blue-500/10 border-blue-500/40 text-blue-400 font-semibold"
                      : "bg-slate-900 border-sec-border text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Lessons Grid */}
          {filteredLessons.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLessons.map((lesson) => {
                const isCompleted = user?.completedLessons?.includes(lesson.id);
                return (
                  <div 
                    key={lesson.id} 
                    className="p-5 rounded-xl border border-sec-border bg-sec-card flex flex-col justify-between space-y-4 hover:border-blue-500/30 hover:shadow-lg hover:shadow-blue-500/5 transition-all group"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 font-mono">
                          {lesson.category}
                        </span>
                        
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                            <BookmarkCheck className="w-3.5 h-3.5" /> COMPLETED
                          </span>
                        ) : (
                          <span className="text-[10px] text-blue-400 font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                            +{lesson.xpReward} XP
                          </span>
                        )}
                      </div>

                      <h4 className="font-display font-bold text-white text-base leading-snug group-hover:text-blue-400 transition-colors">
                        {lesson.title}
                      </h4>
                      
                      <p className="text-slate-400 text-xs line-clamp-3 leading-relaxed">
                        {lesson.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-900 text-xs">
                      <span className="text-slate-500 font-mono">
                        Difficulty: <strong className="text-slate-400">{lesson.difficulty}</strong>
                      </span>
                      <button 
                        onClick={() => handleOpenLesson(lesson)}
                        className="text-blue-400 hover:text-white inline-flex items-center gap-1 font-mono cursor-pointer"
                      >
                        Start Lesson <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center border border-sec-border rounded-xl bg-sec-card/50 max-w-md mx-auto space-y-3">
              <BookOpen className="w-10 h-10 text-slate-600 mx-auto" />
              <h4 className="font-display font-semibold text-white">No lessons found</h4>
              <p className="text-xs text-slate-500">
                Try modifying your search query or selecting a different safety category filter.
              </p>
            </div>
          )}
        </div>
      ) : (
        // Detailed Active Lesson View
        <div className="space-y-6">
          <button 
            onClick={() => setSelectedLesson(null)}
            className="inline-flex items-center gap-2 text-xs text-slate-400 hover:text-white font-mono bg-slate-900 border border-sec-border px-3 py-1.5 rounded-lg cursor-pointer transition-all"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Curriculum Directory
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Side (8 Cols) - Course Material & Video */}
            <div className="lg:col-span-8 space-y-6">
              <div className="p-6 rounded-xl border border-sec-border bg-sec-card space-y-6">
                
                {/* Lesson Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900 pb-5">
                  <div className="space-y-1">
                    <span className="text-xs text-blue-400 font-mono">{selectedLesson.category}</span>
                    <h3 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
                      {selectedLesson.title}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono text-slate-400 block">REWARD XP</span>
                    <span className="text-lg font-bold text-blue-400 font-display">+{selectedLesson.xpReward} XP</span>
                  </div>
                </div>

                {/* Integrated Media Video Block */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400 flex items-center gap-1">
                    <Video className="w-3.5 h-3.5 text-blue-400" /> Embedded video curriculum
                  </span>
                  <div className="aspect-video w-full rounded-lg bg-slate-950 border border-slate-900 overflow-hidden relative flex flex-col justify-center items-center group">
                    {/* YouTube Embed mock with interactive player skin */}
                    <iframe 
                      src={`https://www.youtube.com/embed/${selectedLesson.videoUrl}?autoplay=0&rel=0`}
                      title="Cybersecurity Lesson Video"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="w-full h-full absolute inset-0 z-10"
                    />
                    
                    {/* Fallback mock graphic in case offline */}
                    <div className="absolute inset-0 bg-slate-950 flex flex-col items-center justify-center p-6 text-center space-y-3 z-0">
                      <div className="w-14 h-14 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                        <Play className="w-6 h-6 fill-current" />
                      </div>
                      <div>
                        <h5 className="font-semibold text-slate-200 text-sm">Offline Education Fallback</h5>
                        <p className="text-[10px] text-slate-500">Connecting video streams from youtube.com</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Markdown Text Description */}
                <div className="prose prose-invert prose-sm max-w-none text-slate-300 space-y-4 pt-4 border-t border-slate-900 leading-relaxed font-sans">
                  <div className="text-xs text-slate-400 font-mono border-l-2 border-blue-500 pl-3 py-1 bg-blue-500/5 rounded">
                    Course Summary: {selectedLesson.summary}
                  </div>
                  <div className="text-sm space-y-2.5">
                    {selectedLesson.content
                      .trim()
                      .split("\n")
                      .map((rawLine, idx) => {
                        const line = rawLine.trim();
                        if (!line) return null;
                        if (line.startsWith("# ")) {
                          return (
                            <h4 key={idx} className="text-base font-display font-bold text-white pt-1">
                              {line.slice(2)}
                            </h4>
                          );
                        }
                        if (line.startsWith("### ")) {
                          return (
                            <h5 key={idx} className="text-xs font-mono uppercase tracking-wider text-blue-400 pt-2">
                              {line.slice(4)}
                            </h5>
                          );
                        }
                        const renderInline = (text: string) =>
                          text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g).map((part, pIdx) => {
                            if (part.startsWith("**") && part.endsWith("**")) {
                              return (
                                <strong key={pIdx} className="text-white font-semibold">
                                  {part.slice(2, -2)}
                                </strong>
                              );
                            }
                            if (part.startsWith("*") && part.endsWith("*")) {
                              return (
                                <em key={pIdx} className="text-slate-200 italic">
                                  {part.slice(1, -1)}
                                </em>
                              );
                            }
                            if (part.startsWith("`") && part.endsWith("`")) {
                              return (
                                <code key={pIdx} className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded text-cyan-300 text-xs font-mono">
                                  {part.slice(1, -1)}
                                </code>
                              );
                            }
                            return <React.Fragment key={pIdx}>{part}</React.Fragment>;
                          });

                        if (line.startsWith("- ") || /^\d+\.\s/.test(line)) {
                          const content = line.startsWith("- ") ? line.slice(2) : line.replace(/^\d+\.\s/, "");
                          const prefix = line.startsWith("- ") ? "•" : line.match(/^\d+\./)?.[0] || "•";
                          return (
                            <div key={idx} className="flex items-start gap-2 pl-2 text-slate-300">
                              <span className="text-blue-400 font-mono text-xs mt-0.5">{prefix}</span>
                              <span>{renderInline(content)}</span>
                            </div>
                          );
                        }
                        return (
                          <p key={idx} className="text-slate-300">
                            {renderInline(line)}
                          </p>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side (4 Cols) - Tactics Checklist & Quizzes */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Checklist Block */}
              <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-900 pb-2">
                  Prevention Tactics Checklist
                </span>
                <p className="text-xs text-slate-400 leading-snug">
                  Review and check off every vital safety guideline to activate the Scenario Quiz sandbox:
                </p>

                <div className="space-y-3">
                  {selectedLesson.preventionTactics.map((tactic, idx) => (
                    <label 
                      key={idx}
                      className="flex items-start gap-3 p-2.5 rounded border border-slate-900 bg-slate-950/40 cursor-pointer select-none hover:bg-slate-950 transition-colors"
                    >
                      <input
                        type="checkbox"
                        checked={!!checklist[tactic]}
                        onChange={() => handleToggleChecklist(tactic)}
                        className="w-4 h-4 rounded mt-0.5 text-blue-500 border-sec-border bg-slate-900 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                      />
                      <span className={`text-xs ${checklist[tactic] ? "text-slate-500 line-through" : "text-slate-300"}`}>
                        {tactic}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Scenario Quiz Sandbox */}
              <div className="p-5 rounded-xl border border-sec-border bg-sec-card space-y-4">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-widest block border-b border-slate-900 pb-2">
                  Scenario Quiz Sandbox
                </span>

                {allChecked ? (
                  <div className="space-y-4">
                    <p className="text-xs text-slate-200 font-medium leading-relaxed bg-slate-900 p-3 rounded border border-slate-800">
                      Scenario Question: <br />
                      <span className="text-slate-300 font-normal">{selectedLesson.quiz[0].question}</span>
                    </p>

                    <div className="space-y-2">
                      {selectedLesson.quiz[0].options.map((opt, i) => (
                        <button
                          key={i}
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswer(i)}
                          className={`w-full p-3 text-left rounded-lg text-xs leading-relaxed transition-all cursor-pointer border ${
                            quizSubmitted
                              ? i === selectedLesson.quiz[0].correctAnswerIndex
                                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                                : quizAnswer === i
                                ? "bg-red-500/10 border-red-500/40 text-red-300"
                                : "bg-slate-950 border-slate-900 text-slate-500"
                              : quizAnswer === i
                              ? "bg-blue-500/10 border-blue-500 text-blue-300 font-medium"
                              : "bg-slate-950 border-slate-900 text-slate-400 hover:bg-slate-900 hover:text-white"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>

                    {!quizSubmitted ? (
                      <button
                        onClick={handleSubmitQuiz}
                        disabled={quizAnswer === null || completing}
                        className="w-full py-2.5 rounded-lg bg-blue-500 hover:bg-blue-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-600 font-display font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        {completing ? "Evaluating..." : "Submit Answer"}
                      </button>
                    ) : (
                      <div className="space-y-3.5">
                        {quizStatus === "CORRECT" ? (
                          <div className="p-3.5 rounded-lg border border-emerald-500/20 bg-emerald-500/5 text-xs text-emerald-400 space-y-1.5">
                            <div className="font-bold flex items-center gap-1.5">
                              <CheckCircle className="w-4.5 h-4.5" /> Reaction Correct! +{selectedLesson.xpReward} XP awarded!
                            </div>
                            <p className="text-slate-300 leading-normal">{selectedLesson.quiz[0].explanation}</p>
                          </div>
                        ) : (
                          <div className="p-3.5 rounded-lg border border-red-500/20 bg-red-500/5 text-xs text-red-400 space-y-1.5">
                            <div className="font-bold flex items-center gap-1.5">
                              <HelpCircle className="w-4.5 h-4.5" /> Reaction Incorrect. Retry requested.
                            </div>
                            <p className="text-slate-300 leading-normal">{selectedLesson.quiz[0].explanation}</p>
                            <button
                              onClick={() => {
                                setQuizAnswer(null);
                                setQuizSubmitted(false);
                                setQuizStatus(null);
                              }}
                              className="px-3 py-1.5 rounded border border-red-500/20 bg-red-500/10 text-red-400 font-mono text-[10px] mt-1.5 hover:bg-red-500/20 cursor-pointer"
                            >
                              Reset and Retry
                            </button>
                          </div>
                        )}

                        {quizStatus === "CORRECT" && (
                          <button
                            onClick={() => setShowCertificate(true)}
                            className="w-full py-2.5 rounded-lg bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 hover:opacity-90 font-display font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
                          >
                            <Award className="w-4 h-4" /> Download Safety Certificate
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-6 text-center text-slate-500 space-y-2">
                    <HelpCircle className="w-8 h-8 text-slate-700 mx-auto" />
                    <h5 className="font-semibold text-xs text-slate-400">Quiz Sandbox Locked</h5>
                    <p className="text-[10px] leading-relaxed max-w-xs mx-auto">
                      You must complete and check off all the **Prevention Tactics** guidelines on the checklist above to unlock the scenario quiz.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Certificate Modal Overlay */}
          {showCertificate && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
              <div className="relative w-full max-w-2xl p-6 md:p-8 bg-slate-900 border-2 border-emerald-500/30 rounded-2xl space-y-6 shadow-2xl">
                
                {/* Certificate Border decoration */}
                <div className="absolute inset-2 border border-emerald-500/10 rounded-xl pointer-events-none" />
                
                {/* Certificate Layout */}
                <div className="text-center space-y-6 py-6 relative">
                  <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/30 rounded-full flex items-center justify-center text-emerald-400 mx-auto shadow-lg">
                    <FileCheck2 className="w-8 h-8" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] tracking-widest text-emerald-400 font-mono uppercase font-bold">
                      S.P.E.A.R. SECURITY PLATFORM
                    </span>
                    <h3 className="text-xl md:text-2xl font-display font-bold text-white uppercase">
                      Certificate of Achievement
                    </h3>
                    <p className="text-slate-500 font-serif italic text-xs">
                      This document officially certifies that
                    </p>
                  </div>

                  <h4 className="text-lg md:text-xl font-display font-semibold text-white underline decoration-emerald-500/30 underline-offset-8">
                    {user?.displayName || "Alex Mercer"}
                  </h4>

                  <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                    has successfully processed and mastered the defense curriculum regarding <br />
                    <strong className="text-slate-200">{selectedLesson.title}</strong>, demonstrating flawless defensive awareness and qualifying as an active threat responder.
                  </p>

                  <div className="flex justify-between items-center max-w-sm mx-auto pt-6 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono">
                    <div className="text-center">
                      <span className="block font-bold text-slate-400">VERIFIED ID</span>
                      <span>SEC-AUTH-{Math.floor(100000 + Math.random() * 900000)}</span>
                    </div>
                    <div className="text-center">
                      <span className="block font-bold text-slate-400">ISSUED DATE</span>
                      <span>{new Date().toISOString().split("T")[0]}</span>
                    </div>
                  </div>
                </div>

                {/* Modal Buttons */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 relative z-10">
                  <button
                    onClick={() => {
                      const certHtml = `<!doctype html>
<html><head><meta charset="utf-8"><title>S.P.E.A.R. Certificate - ${selectedLesson.title}</title>
<style>body{font-family:system-ui,sans-serif;background:#070d19;color:#f3f4f6;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0}
.cert{border:2px solid #10b981;border-radius:16px;padding:48px;max-width:680px;text-align:center;background:#0e1726}
.badge{color:#10b981;font-family:monospace;font-size:12px;letter-spacing:2px;text-transform:uppercase}
h1{margin:12px 0;font-size:28px}.name{font-size:24px;color:#fff;border-bottom:1px solid #10b981;display:inline-block;padding-bottom:6px;margin:16px 0}
.meta{display:flex;justify-content:space-between;margin-top:32px;padding-top:16px;border-top:1px solid #1b2a4a;font-family:monospace;font-size:12px;color:#94a3b8}</style></head>
<body><div class="cert"><div class="badge">S.P.E.A.R. — Systemic Prevention, Elite Awareness &amp; Resilience</div><h1>Certificate of Achievement</h1>
<p>This document officially certifies that</p><div class="name">${user?.displayName || "S.P.E.A.R. Defender"}</div>
<p>has successfully completed and passed the scenario assessment for <strong>${selectedLesson.title}</strong> (+${selectedLesson.xpReward} XP).</p>
<div class="meta"><span>ID: SEC-${selectedLesson.id.toUpperCase()}</span><span>ISSUED: ${new Date().toISOString().split("T")[0]}</span></div></div></body></html>`;
                      const blob = new Blob([certHtml], { type: "text/html" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = `SPEAR-Certificate-${selectedLesson.id}.html`;
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                    className="px-4 py-2 bg-emerald-500 text-slate-950 rounded-lg hover:bg-emerald-400 font-display font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" /> Download Certificate
                  </button>
                  <button
                    onClick={() => setShowCertificate(false)}
                    className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:text-white hover:bg-slate-700 font-mono text-xs cursor-pointer border border-sec-border"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
