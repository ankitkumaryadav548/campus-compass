// components/modules/dashboard/BuddyList.jsx
import Link from "next/link";
import { Users, ArrowRight } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

function getInitials(name) {
  if (!name) return "B";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export default function BuddyList({ buddies, userLanguages, userCountry }) {
  return (
    <Card
      variant="default"
      gradientBorder
      accentClass={MODULE_ACCENTS.community.topEdge}
      className="p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              "p-2 rounded-xl",
              MODULE_ACCENTS.community.iconBg,
              MODULE_ACCENTS.community.iconText,
              MODULE_ACCENTS.community.iconRing
            )}
          >
            <Users size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Meet your people
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Senior buddies matched by country and language
            </p>
          </div>
        </div>

        <Link
          href="/community?tab=people"
          className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 min-h-[36px] shrink-0"
        >
          View community <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      {buddies && buddies.length > 0 ? (
        <div className="space-y-3">
          {buddies.map((buddy) => {
            const isSameCountry = userCountry && buddy.country === userCountry;

            return (
              <Link
                key={buddy._id.toString()}
                href="/community?tab=people"
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 flex items-start gap-3 hover:border-primary-400 dark:hover:border-primary-600 transition-colors block group"
              >
                <div className="w-9 h-9 rounded-full bg-gradient-primary flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {getInitials(buddy.name)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {buddy.name.replace(" (Sample)", "")}
                    </span>
                    <Badge variant={isSameCountry ? "success" : "info"} className="text-[11px]">
                      {buddy.country}
                    </Badge>
                  </div>

                  {buddy.bio && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed mb-2">
                      {buddy.bio.replace("[SAMPLE] ", "")}
                    </p>
                  )}

                  {buddy.languages?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {buddy.languages.map((lang) => {
                        const isShared = userLanguages?.includes(lang);
                        return (
                          <span
                            key={lang}
                            className={`text-[11px] px-2 py-0.5 rounded-full border ${
                              isShared
                                ? "bg-primary-50 dark:bg-primary-950/40 text-primary-700 dark:text-primary-200 border-primary-200 dark:border-primary-800 font-medium"
                                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                            }`}
                          >
                            {lang}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Users size={32} />}
          title="Looking for buddies"
          description="We are matching you with senior volunteers from your region."
          className="py-6"
        />
      )}
    </Card>
  );
}
