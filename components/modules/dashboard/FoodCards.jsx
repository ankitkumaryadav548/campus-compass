// components/modules/dashboard/FoodCards.jsx
import Link from "next/link";
import { Utensils, ArrowRight } from "lucide-react";
import Card from "@/components/ui/Card";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { cn } from "@/lib/utils";

export default function FoodCards({ userDiet }) {
  return (
    <Card
      variant="default"
      gradientBorder
      accentClass={MODULE_ACCENTS.food.topEdge}
      className="p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "p-2.5 rounded-xl shrink-0 mt-0.5",
              MODULE_ACCENTS.food.iconBg,
              MODULE_ACCENTS.food.iconText,
              MODULE_ACCENTS.food.iconRing
            )}
          >
            <Utensils size={20} aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Food near you
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 leading-relaxed">
              Find nearby restaurants and grocery stores powered by OpenStreetMap, sorted by distance.
            </p>
            {userDiet && userDiet !== "no preference" && (
              <span className="inline-block mt-2 text-xs font-medium text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-full border border-amber-200 dark:border-amber-800">
                Personalized for {userDiet}
              </span>
            )}
          </div>
        </div>

        <Link
          href="/food"
          className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 shrink-0 self-start sm:self-center min-h-[36px]"
        >
          Explore map <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
