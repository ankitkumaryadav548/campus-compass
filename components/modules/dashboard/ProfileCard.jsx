// components/modules/dashboard/ProfileCard.jsx
import Link from "next/link";
import { User, Edit3, Globe, School, Utensils, Languages } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

export default function ProfileCard({ user }) {
  return (
    <Card
      variant="default"
      gradientBorder
      accentClass={MODULE_ACCENTS.guides.topEdge}
      className="p-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "p-2 rounded-xl",
              MODULE_ACCENTS.guides.iconBg,
              MODULE_ACCENTS.guides.iconText,
              MODULE_ACCENTS.guides.iconRing
            )}
          >
            <User size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Profile summary
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">Your registered settings</p>
          </div>
        </div>

        <Link
          href="/onboarding"
          className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 min-h-[36px]"
        >
          <Edit3 size={13} aria-hidden="true" /> Edit
        </Link>
      </div>

      <div className="space-y-3 text-xs">
        <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Globe size={13} className="text-slate-500 dark:text-slate-400" aria-hidden="true" /> Country
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {user.country || "Not set"}
          </span>
        </div>

        <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <School size={13} className="text-slate-500 dark:text-slate-400" aria-hidden="true" /> University
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100 truncate max-w-[150px]">
            {user.university || "Not set"}
          </span>
        </div>

        <div className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Utensils size={13} className="text-slate-500 dark:text-slate-400" aria-hidden="true" /> Diet
          </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
            {user.diet || "No preference"}
          </span>
        </div>

        <div className="flex items-start justify-between py-1.5">
          <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <Languages size={13} className="text-slate-500 dark:text-slate-400" aria-hidden="true" /> Languages
          </span>
          <div className="flex flex-wrap gap-1 justify-end max-w-[150px]">
            {user.languages?.map((lang) => (
              <Badge key={lang} variant="neutral" className="text-[11px]">
                {lang}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
