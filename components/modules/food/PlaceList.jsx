"use client";
// components/modules/food/PlaceList.jsx
// Scrollable container for PlaceCards with count summary, meta notices,
// tier 2 "Diet not confirmed" divider, skeletons, and error/empty states.

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertCircle, RefreshCw, Utensils, Info } from "lucide-react";
import Skeleton from "@/components/ui/Skeleton";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { Stagger, StaggerItem } from "@/components/motion/Stagger";
import {
  FOOD_STAGGER_LIMIT,
  shouldAnimateFoodResults,
} from "@/lib/motion/foodAnimation";
import PlaceCard from "./PlaceCard";

export default function PlaceList({
  places = [],
  origin,
  meta,
  dietMode,
  searchKey = "",
  filterKey = "",
  selectedPlace,
  onSelectPlace,
  onOpenDetails,
  loading,
  error,
  onRetry,
  onClearFilters,
}) {
  const prefersReducedMotion = useReducedMotion();
  const [renderedSearchKey, setRenderedSearchKey] = useState(null);
  const [renderedFilterKey, setRenderedFilterKey] = useState(filterKey);
  const [staggerEnabled, setStaggerEnabled] = useState(false);

  if (!loading && searchKey) {
    if (searchKey !== renderedSearchKey) {
      const animateNewSearch = shouldAnimateFoodResults({
        previousSearchKey: renderedSearchKey,
        nextSearchKey: searchKey,
        hasPlaces: places.length > 0,
        isFilterChange: false,
      });
      setRenderedSearchKey(searchKey);
      setRenderedFilterKey(filterKey);
      setStaggerEnabled(animateNewSearch);
    } else if (filterKey !== renderedFilterKey) {
      setRenderedFilterKey(filterKey);
      setStaggerEnabled(
        shouldAnimateFoodResults({
          previousSearchKey: renderedSearchKey,
          nextSearchKey: searchKey,
          hasPlaces: places.length > 0,
          isFilterChange: true,
        })
      );
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="space-y-1">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3 w-72 max-w-full" />
        </div>
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1.5 flex-1">
                  <Skeleton className="h-4 w-44 max-w-[75%]" />
                  <Skeleton className="h-3 w-56 max-w-[90%]" />
                </div>
                <Skeleton className="h-5 w-14 rounded-full shrink-0" />
              </div>
              <Skeleton className="h-3.5 w-48" />
              <div className="flex gap-1.5">
                <Skeleton className="h-5 w-24 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <Skeleton className="h-3.5 w-28" />
                <div className="flex gap-1.5">
                  <Skeleton className="h-9 w-22 rounded-xl" />
                  <Skeleton className="h-9 w-24 rounded-xl" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-danger-50 dark:bg-danger-950/40 text-danger-600">
          <AlertCircle size={24} aria-hidden="true" />
        </div>
        <div className="max-w-sm mx-auto">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            Could not load places
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {error.message || "Places are temporarily unavailable from OpenStreetMap services. Please try again."}
          </p>
        </div>
        <Button
          size="sm"
          variant="primary"
          onClick={onRetry}
          leftIcon={<RefreshCw size={13} />}
          className="text-xs min-h-[38px]"
        >
          Try again
        </Button>
      </div>
    );
  }

  const radiusKm = meta?.radius ? meta.radius / 1000 : 2;

  if (places.length === 0) {
    return (
      <EmptyState
        icon={<Utensils size={32} />}
        title="No places found"
        description={`No places found within ${radiusKm} km. Try a bigger radius or another location.`}
        action={
          <Button variant="secondary" size="sm" onClick={onClearFilters}>
            Clear filters
          </Button>
        }
      />
    );
  }

  // Split into tier 1 and tier 2 if in veg/nonveg mode
  const showTierDivider = dietMode === "veg" || dietMode === "nonveg";
  const tier1Places = showTierDivider ? places.filter((p) => p.tier === 1) : places;
  const tier2Places = showTierDivider ? places.filter((p) => p.tier === 2) : [];

  const tier1Animated = staggerEnabled ? tier1Places.slice(0, FOOD_STAGGER_LIMIT) : [];
  const tier1Static = staggerEnabled ? tier1Places.slice(FOOD_STAGGER_LIMIT) : tier1Places;

  const remainingStagger = staggerEnabled
    ? Math.max(0, FOOD_STAGGER_LIMIT - tier1Animated.length)
    : 0;
  const tier2Animated = staggerEnabled ? tier2Places.slice(0, remainingStagger) : [];
  const tier2Static = staggerEnabled ? tier2Places.slice(remainingStagger) : tier2Places;

  const countSignature = `${places.length}-${radiusKm}`;

  const renderPlaceCard = (place) => (
    <PlaceCard
      key={place.placeKey}
      place={place}
      origin={origin}
      searchKey={searchKey}
      isSelected={selectedPlace?.placeKey === place.placeKey}
      onSelect={() => onSelectPlace(place)}
      onOpenDetails={onOpenDetails}
    />
  );

  return (
    <div className="space-y-4">
      {/* Count summary and OpenStreetMap notice */}
      <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <AnimatePresence mode="wait">
            <motion.span
              key={countSignature}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.14 }}
              className="font-semibold text-slate-700 dark:text-slate-300"
            >
              {places.length} {places.length === 1 ? "place" : "places"} within {radiusKm} km
            </motion.span>
          </AnimatePresence>
          {meta?.truncated && (
            <span className="text-amber-600 dark:text-amber-400 font-medium text-[11px]">
              Showing the 150 closest places
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-400 flex items-center gap-1">
          <Info size={11} className="shrink-0" aria-hidden="true" />
          Data comes from OpenStreetMap contributors and can be incomplete or out of date.
        </p>
      </div>

      {/* Tier 1 Places (first 8 stagger on new search only) */}
      <div className="space-y-3">
        {tier1Animated.length > 0 && (
          <Stagger key={searchKey} enabled={staggerEnabled} className="space-y-3">
            {tier1Animated.map((place) => (
              <StaggerItem key={place.placeKey} enabled={staggerEnabled}>
                {renderPlaceCard(place)}
              </StaggerItem>
            ))}
          </Stagger>
        )}
        {tier1Static.map(renderPlaceCard)}
      </div>

      {/* Tier 2 Divider: "Diet not confirmed" */}
      {showTierDivider && tier2Places.length > 0 && (
        <div className="pt-3 space-y-3">
          <div className="relative flex items-center justify-center py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-dashed border-slate-200 dark:border-slate-700" />
            </div>
            <span className="relative px-3 bg-slate-50 dark:bg-slate-900 text-[11px] font-semibold text-slate-400 dark:text-slate-500 rounded-full">
              Diet not confirmed
            </span>
          </div>

          <div className="space-y-3">
            {tier2Animated.length > 0 && (
              <Stagger key={`${searchKey}-t2`} enabled={staggerEnabled} className="space-y-3">
                {tier2Animated.map((place) => (
                  <StaggerItem key={place.placeKey} enabled={staggerEnabled}>
                    {renderPlaceCard(place)}
                  </StaggerItem>
                ))}
              </Stagger>
            )}
            {tier2Static.map(renderPlaceCard)}
          </div>
        </div>
      )}
    </div>
  );
}
