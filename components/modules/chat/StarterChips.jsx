// components/modules/chat/StarterChips.jsx
// Clickable starter question pills displayed on empty chat state.

import { Sparkles } from "lucide-react";

export default function StarterChips({ questions = [], onSelectQuestion }) {
  if (!questions || questions.length === 0) return null;

  return (
    <div className="w-full max-w-xl mx-auto mt-6">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex items-center justify-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
        Frequently asked questions
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {questions.map((question, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectQuestion(question)}
            className="text-left p-3 rounded-xl border border-sky-200/90 dark:border-sky-800/60 bg-gradient-to-br from-sky-100/90 via-indigo-50/90 to-teal-50/90 dark:from-slate-900 dark:via-indigo-950/50 dark:to-sky-950/40 hover:from-sky-200/90 hover:to-indigo-100 dark:hover:from-sky-950/80 dark:hover:to-indigo-900/70 depth-1 edge-light hover-lift hover:border-sky-400 dark:hover:border-sky-500 text-slate-800 dark:text-slate-200 text-sm transition-colors flex flex-col justify-between"
          >
            <span className="font-medium text-slate-900 dark:text-slate-100">
              {question}
            </span>
            <span className="mt-2 text-[11px] text-sky-600 dark:text-sky-400 font-medium flex items-center gap-1">
              Ask this &rarr;
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
