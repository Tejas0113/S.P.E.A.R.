import React, { useState } from "react";
import { MessageSquareHeart, Star, StarOff, CheckCircle, Award } from "lucide-react";
import { FeedbackItem, UserProfile } from "../types";

interface FeedbackProps {
  feedback: FeedbackItem[];
  user: UserProfile | null;
  onAddFeedback: (feedback: { name: string; role: string; rating: number; comment: string }) => Promise<void>;
}

export default function Feedback({ feedback, user, onAddFeedback }: FeedbackProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment) return;

    setSubmitting(true);
    try {
      await onAddFeedback({
        name: user?.displayName || "Anonymous Defender",
        role: user?.role || "student",
        rating,
        comment
      });
      setSuccess(true);
      setComment("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Title */}
      <div className="space-y-2">
        <h2 className="text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          <MessageSquareHeart className="w-6 h-6 text-pink-400" />
          Community Reviews & Feedback
        </h2>
        <p className="text-sm text-slate-400 max-w-2xl">
          We are committed to securing our community. Share your experiences, suggest new modules, or rate our scanner accuracy.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Write Feedback (5 Cols) */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-xl border border-sec-border bg-sec-card space-y-5">
            <h3 className="font-display font-bold text-white text-base">Write Platform Review</h3>

            {success ? (
              <div className="p-6 text-center space-y-4 animate-fade-in">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-semibold text-slate-200 text-sm">Feedback Shared!</h4>
                  <p className="text-xs text-slate-400">Thank you for helping us design and refine a safer community space.</p>
                </div>
                <button
                  onClick={() => setSuccess(false)}
                  className="px-4 py-2 bg-slate-900 border border-sec-border text-xs rounded text-slate-300 hover:text-white cursor-pointer"
                >
                  Write Another Review
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Star selection */}
                <div className="space-y-1">
                  <span className="block text-xs font-mono text-slate-400 uppercase tracking-widest">Rate Platform Experience</span>
                  <div className="flex gap-1.5 pt-1">
                    {[1, 2, 3, 4, 5].map((s) => {
                      const Active = s <= rating;
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setRating(s)}
                          className="p-1 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star className={`w-6 h-6 ${Active ? "text-amber-400 fill-current" : "text-slate-600"}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-widest">Review Comments</label>
                  <textarea
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Did the courses help you identify a fraud attempts? What new lessons or cyber cells would you like us to seed?"
                    className="w-full h-32 p-3 bg-slate-950 rounded border border-sec-border focus:border-pink-500/50 focus:outline-none text-xs text-slate-200 resize-none leading-relaxed"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || !comment}
                  className="w-full py-2 bg-pink-500 hover:bg-pink-400 disabled:bg-slate-800 text-slate-950 disabled:text-slate-600 font-display font-semibold text-xs rounded-lg transition-all cursor-pointer"
                >
                  {submitting ? "Posting..." : "Submit Review"}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Feedback List (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-display font-semibold text-white text-base">Testimonials</h3>

          <div className="space-y-4 max-h-[460px] overflow-y-auto pr-1">
            {feedback.map((feed) => (
              <div key={feed.id} className="p-4 rounded-xl border border-sec-border bg-sec-card space-y-3">
                <div className="flex items-center justify-between border-b border-slate-900 pb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-slate-800 border border-sec-border flex items-center justify-center text-pink-400 font-display font-bold text-xs uppercase">
                      {feed.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-semibold text-xs text-slate-200 leading-none">{feed.name}</h4>
                      <span className="text-[10px] text-slate-500 font-mono capitalize">{feed.role}</span>
                    </div>
                  </div>

                  <div className="flex gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className={`w-3.5 h-3.5 ${s <= feed.rating ? "text-amber-400 fill-current" : "text-slate-700"}`} />
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans italic">
                  "{feed.comment}"
                </p>

                <div className="text-[9px] text-slate-500 font-mono text-right">
                  Posted: {feed.date}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
