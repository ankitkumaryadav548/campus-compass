// components/modules/landing/FeatureGrid.jsx
import { CheckSquare, Smartphone, Utensils, Users, Languages, MessageSquare } from "lucide-react";
import { FEATURE_ITEMS } from "@/lib/landing/content";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

const FEATURE_ICONS = {
  checklist: CheckSquare,
  guides: Smartphone,
  food: Utensils,
  community: Users,
  language: Languages,
  chat: MessageSquare,
};

export default function FeatureGrid() {
  return (
    <section id="features" className="py-20 bg-slate-50 dark:bg-slate-950">
      <div className="section-container">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-3">
            Everything organized for your arrival
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Guides, checklists, nearby dining, and peer connections in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FEATURE_ITEMS.map((item) => {
            const Icon = FEATURE_ICONS[item.id] || CheckSquare;
            const accent = MODULE_ACCENTS[item.accentKey] || MODULE_ACCENTS.guides;

            return (
              <div
                key={item.id}
                className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 depth-1 edge-light hover-lift p-6"
              >
                <div
                  aria-hidden="true"
                  className={cn("absolute inset-x-4 top-0 h-1 rounded-b-full", accent.topEdge)}
                />

                <div
                  className={cn(
                    "mb-4 inline-flex items-center justify-center w-11 h-11 rounded-xl",
                    accent.iconBg,
                    accent.iconText,
                    accent.iconRing
                  )}
                >
                  <Icon size={20} aria-hidden="true" />
                </div>

                <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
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
