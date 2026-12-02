// components/modules/dashboard/GuideCards.jsx
import Link from "next/link";
import { BookOpen, Smartphone, Landmark, Info, ArrowRight } from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ProgressBar from "@/components/ui/ProgressBar";
import { calculateProgress } from "@/lib/dashboard";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

export default function GuideCards({ simGuide, bankGuide, country, showGenericBanner, bannerText }) {
  const guides = [
    { guide: simGuide, category: "sim", icon: Smartphone, label: "SIM and mobile connectivity", href: "/guides/sim" },
    { guide: bankGuide, category: "bank", icon: Landmark, label: "Bank account and payments", href: "/guides/bank" },
  ].filter((item) => item.guide);

  return (
    <div className="space-y-4">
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
            <BookOpen size={18} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Your guides
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Country-specific steps for essential accounts and setup
            </p>
          </div>
        </div>
      </div>

      {showGenericBanner && (
        <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-primary-50/70 dark:bg-primary-950/30 border border-primary-200/80 dark:border-primary-800 text-primary-900 dark:text-primary-200 text-xs">
          <Info size={16} className="text-primary-600 dark:text-primary-400 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{bannerText}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {guides.map(({ guide, icon: IconComponent, label, href }) => {
          const totalSteps = guide.steps?.length || 0;
          const completedCount = guide.completedSteps?.length || 0;
          const progressPercent = calculateProgress(completedCount, totalSteps);
          const isCountrySpecific = country && guide.region?.includes(country);

          return (
            <Card
              key={guide._id.toString()}
              variant="default"
              gradientBorder
              accentClass={MODULE_ACCENTS.guides.topEdge}
              className="flex flex-col justify-between p-5 space-y-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        MODULE_ACCENTS.guides.iconBg,
                        MODULE_ACCENTS.guides.iconText
                      )}
                    >
                      <IconComponent size={16} aria-hidden="true" />
                    </div>
                    <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {label}
                    </span>
                  </div>

                  <Badge variant={isCountrySpecific ? "success" : "neutral"} className="text-[11px] shrink-0">
                    {isCountrySpecific ? `For ${country}` : "General guide"}
                  </Badge>
                </div>

                <h3 className="text-sm font-bold text-slate-900 dark:text-white mt-1">
                  {guide.title.replace("[SAMPLE] ", "")}
                </h3>
              </div>

              <div className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>Progress</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {completedCount} of {totalSteps} steps
                    </span>
                  </div>
                  <ProgressBar value={progressPercent} color="primary" size="sm" showLabel={false} />
                </div>

                <Button
                  as={Link}
                  href={href}
                  variant="secondary"
                  size="sm"
                  rightIcon={<ArrowRight size={14} aria-hidden="true" />}
                  className="w-full justify-center text-xs"
                >
                  Open guide
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
