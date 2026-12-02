// components/modules/dashboard/DashboardStats.jsx
import Link from "next/link";
import { CheckSquare, BookOpen, Clock, ArrowRight } from "lucide-react";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";
import CountUp from "@/components/motion/CountUp";
import { calculateProgress } from "@/lib/dashboard";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

export default function DashboardStats({
  checklistDone,
  checklistTotal,
  guideStepsDone,
  guideStepsTotal,
  arrivalInfo,
}) {
  const checklistProgress = calculateProgress(checklistDone, checklistTotal);
  const guideProgress = calculateProgress(guideStepsDone, guideStepsTotal);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
      <Link
        href="/checklist"
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-2xl"
      >
        <Card
          variant="default"
          hover
          gradientBorder
          accentClass={MODULE_ACCENTS.checklist.topEdge}
          className="h-full flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  MODULE_ACCENTS.checklist.iconBg,
                  MODULE_ACCENTS.checklist.iconText,
                  MODULE_ACCENTS.checklist.iconRing
                )}
              >
                <CheckSquare size={20} aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors flex items-center gap-0.5">
                Checklist <ArrowRight size={13} aria-hidden="true" />
              </span>
            </div>
            <div className="mb-3">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                <CountUp value={checklistDone} /> / <CountUp value={checklistTotal} />
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Tasks completed
              </p>
            </div>
          </div>
          <ProgressBar value={checklistProgress} color="success" size="sm" showLabel={false} />
        </Card>
      </Link>

      <Link
        href="/guides/sim"
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-2xl"
      >
        <Card
          variant="default"
          hover
          gradientBorder
          accentClass={MODULE_ACCENTS.guides.topEdge}
          className="h-full flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  MODULE_ACCENTS.guides.iconBg,
                  MODULE_ACCENTS.guides.iconText,
                  MODULE_ACCENTS.guides.iconRing
                )}
              >
                <BookOpen size={20} aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors flex items-center gap-0.5">
                Guides <ArrowRight size={13} aria-hidden="true" />
              </span>
            </div>
            <div className="mb-3">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                <CountUp value={guideStepsDone} /> / <CountUp value={guideStepsTotal} />
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Guide steps completed
              </p>
            </div>
          </div>
          <ProgressBar value={guideProgress} color="primary" size="sm" showLabel={false} />
        </Card>
      </Link>

      <Link
        href="/checklist"
        className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 rounded-2xl"
      >
        <Card
          variant="default"
          hover
          gradientBorder
          accentClass={MODULE_ACCENTS.food.topEdge}
          className="h-full flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center justify-between mb-3">
              <div
                className={cn(
                  "w-10 h-10 rounded-xl flex items-center justify-center",
                  MODULE_ACCENTS.food.iconBg,
                  MODULE_ACCENTS.food.iconText,
                  MODULE_ACCENTS.food.iconRing
                )}
              >
                <Clock size={20} aria-hidden="true" />
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors flex items-center gap-0.5">
                Schedule <ArrowRight size={13} aria-hidden="true" />
              </span>
            </div>
            <div className="mb-3">
              <span className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {arrivalInfo.isArrived ? (
                  <>Day <CountUp value={arrivalInfo.dayNumber} /></>
                ) : (
                  <><CountUp value={arrivalInfo.daysDiff} /> days</>
                )}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                {arrivalInfo.isArrived ? "In India" : "Until your arrival"}
              </p>
            </div>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Track time-sensitive registration
          </div>
        </Card>
      </Link>
    </div>
  );
}
