// components/modules/food/SelectedPlaceCard.jsx
// Single floating glass summary card shown at the bottom of the Food Map when a place is selected.

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { MapPin, Navigation, Star, X } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import DietBadge from "./DietBadge";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { directionsUrl } from "@/lib/geo";

export default function SelectedPlaceCard({
  place,
  origin,
  searchKey,
  onClose,
  onOpenDetails,
}) {
  const prefersReducedMotion = useReducedMotion();
  const dirUrl = place ? directionsUrl(origin, place) : "#";

  return (
    <AnimatePresence mode="wait">
      {place && (
        <motion.div
          key={place.placeKey}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          transition={{
            duration: prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.fast / 1000,
            ease: MOTION_CONFIG.easings.easeOut,
          }}
          className="pointer-events-auto w-full sm:w-80 md:w-96"
        >
          <GlassCard
            variant="float"
            accentClass={MODULE_ACCENTS.food.topEdge}
            padding="p-3 sm:p-3.5"
            className="shadow-xl"
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                    {place.kind === "grocery" ? "Grocery" : "Food"}
                  </span>
                  {place.reviewCount > 0 && (
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
                      <Star size={11} className="fill-amber-400 text-amber-400" aria-hidden="true" />
                      {place.ratingAverage.toFixed(1)}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {place.name}
                </h3>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Clear selected place"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800/70 transition-colors shrink-0 min-h-[32px] min-w-[32px] flex items-center justify-center"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            {place.address && (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 flex items-center gap-1 truncate mb-1.5">
                <MapPin size={11} className="shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{place.address}</span>
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                about {place.distanceKm} km · {place.walkingMinutes} min walk
              </span>
              <DietBadge
                diet={place.diet}
                kind={place.kind}
                placeKey={place.placeKey}
                searchKey={searchKey}
              />
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="primary"
                onClick={() => onOpenDetails?.(place)}
                className="flex-1 text-xs min-h-[36px]"
              >
                View details
              </Button>
              <a
                href={dirUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1 text-xs px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800/90 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-700/80 hover:bg-white dark:hover:bg-slate-800 font-semibold transition-colors min-h-[36px]"
              >
                <Navigation size={12} aria-hidden="true" />
                Directions
              </a>
            </div>
          </GlassCard>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
