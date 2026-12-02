import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Card from "@/components/ui/Card";
import { cn } from "@/lib/utils";

export default function StatCard({
  title,
  value,
  subtext,
  icon: Icon,
  badge,
  href,
  actionLabel = "View all",
  className,
}) {
  const cardContent = (
    <Card
      interactive={Boolean(href)}
      className={cn(
        "p-5 flex items-start justify-between border border-slate-200 dark:border-slate-800 shadow-sm h-full",
        href &&
          "cursor-pointer transition-colors hover:border-primary-400/80 dark:hover:border-primary-500/70 group-focus-visible:ring-2 group-focus-visible:ring-primary-500",
        className
      )}
    >
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <div className="flex items-baseline gap-2">
          <p className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white">
            {value}
          </p>
          {badge && <span>{badge}</span>}
        </div>
        {subtext && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {subtext}
          </p>
        )}
        {href && (
          <p className="pt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 group-hover:gap-1.5 transition-all">
            <span>{actionLabel}</span>
            <ArrowRight size={12} aria-hidden="true" />
          </p>
        )}
      </div>
      {Icon && (
        <div className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400 shrink-0">
          <Icon size={22} aria-hidden="true" />
        </div>
      )}
    </Card>
  );

  if (href) {
    return (
      <Link href={href} className="block group focus:outline-none rounded-2xl">
        {cardContent}
      </Link>
    );
  }

  return cardContent;
}
