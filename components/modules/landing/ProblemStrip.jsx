// components/modules/landing/ProblemStrip.jsx
import { Languages, Utensils, FileText, CreditCard, Users } from "lucide-react";
import { PROBLEM_ITEMS } from "@/lib/landing/content";

const PROBLEM_ICONS = {
  language: Languages,
  food: Utensils,
  documents: FileText,
  "banking-sim": CreditCard,
  isolation: Users,
};

export default function ProblemStrip() {
  return (
    <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-100 dark:border-slate-800">
      <div className="section-container">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            What international students navigate on arrival
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PROBLEM_ITEMS.map((item) => {
            const Icon = PROBLEM_ICONS[item.id] || FileText;
            return (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-50/70 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 depth-1 edge-light p-5 text-center"
              >
                <div className="mx-auto mb-3 w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 ring-1 ring-indigo-200/70 dark:ring-indigo-800/60 flex items-center justify-center text-indigo-700 dark:text-indigo-300">
                  <Icon size={20} aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
