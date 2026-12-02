// components/modules/dashboard/EventList.jsx
import Link from "next/link";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

export default function EventList({ events }) {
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
            <Calendar size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Coming up
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Campus and cultural meetups
            </p>
          </div>
        </div>

        <Link
          href="/community?tab=events"
          className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 min-h-[36px] shrink-0"
        >
          All events <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>

      {events && events.length > 0 ? (
        <div className="space-y-3">
          {events.map((event) => {
            const eventDate = new Date(event.date);
            const monthStr = eventDate.toLocaleDateString("en-US", { month: "short" });
            const dayStr = eventDate.getDate();

            return (
              <Link
                key={event._id.toString()}
                href="/community?tab=events"
                className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/40 flex items-center gap-3.5 hover:border-primary-400 dark:hover:border-primary-600 transition-colors block group"
              >
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center shrink-0 text-center">
                  <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400">
                    {monthStr}
                  </span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100 leading-none">
                    {dayStr}
                  </span>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {event.title.replace("[SAMPLE] ", "")}
                  </h3>
                  {event.location && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1 truncate mt-0.5">
                      <MapPin size={11} className="shrink-0" aria-hidden="true" />
                      {event.location}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Calendar size={32} />}
          title="No upcoming events"
          description="Check back soon for upcoming campus orientations and cultural mixers."
          className="py-6"
        />
      )}
    </Card>
  );
}
