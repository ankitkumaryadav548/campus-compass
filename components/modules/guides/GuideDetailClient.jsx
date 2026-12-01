"use client";
// components/modules/guides/GuideDetailClient.jsx
// Interactive guide viewer with stacked opacity-only country/general crossfade,
// DrawCheckbox step completion, CountUp + scaleX progress, and verification footer.

import { useState, useMemo, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  Smartphone,
  Landmark,
  Check,
  Building2,
  Lightbulb,
  ExternalLink,
  ArrowRight,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MOTION_CONFIG } from "@/lib/motion/config";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { useToast } from "@/components/ui/Toast";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import ProgressBar from "@/components/ui/ProgressBar";
import CountUp from "@/components/motion/CountUp";
import StepCard from "@/components/ui/StepCard";

function GuideSectionPanel({
  guide,
  userCountry,
  completedSteps,
  savingStepKey,
  onToggleStep,
}) {
  const totalSteps = guide?.steps?.length || 0;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps.length / totalSteps) * 100) : 0;
  const isAllStepsDone = totalSteps > 0 && completedSteps.length === totalSteps;
  const cleanTitle = guide?.title?.replace(/^\[SAMPLE\]\s*/i, "") || "";
  const isCountrySpecific = guide?.specificityLabel === "country";

  const formattedLastVerified = guide?.lastVerified
    ? new Date(guide.lastVerified).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-6">
      {/* Active guide header & progress card (depth-2 primary focus) */}
      <Card
        variant="raised"
        gradientBorder
        accentClass={MODULE_ACCENTS.guides.topEdge}
        className="p-6"
      >
        <div className="mb-4">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              {cleanTitle}
            </h1>
            {isCountrySpecific ? (
              <Badge variant="info">For {userCountry}</Badge>
            ) : (
              <Badge variant="neutral">General guide</Badge>
            )}
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Follow these steps in order to complete setup smoothly.
          </p>
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
              <CountUp
                value={completedSteps.length}
                duration={MOTION_CONFIG.durations.countUpChange}
                changeDuration={MOTION_CONFIG.durations.countUpChange}
              />{" "}
              of {totalSteps} steps completed
            </span>
            <span className="text-xs font-bold text-primary-700 dark:text-primary-300 tabular-nums">
              <CountUp
                value={progressPercent}
                duration={MOTION_CONFIG.durations.countUpChange}
                changeDuration={MOTION_CONFIG.durations.countUpChange}
                suffix="%"
              />
            </span>
          </div>
          <ProgressBar value={progressPercent} size="md" showLabel={false} />
          {isAllStepsDone && (
            <div className="mt-3 flex items-center gap-2 text-xs font-medium text-success-800 dark:text-success-200 bg-success-50 dark:bg-success-950/30 p-2.5 rounded-lg border border-success-200 dark:border-success-800">
              <Check size={15} className="text-success-700 dark:text-success-300 shrink-0" aria-hidden="true" />
              <span>All steps in this guide are complete.</span>
            </div>
          )}
        </div>
      </Card>

      {/* Required Documents Card (depth-1) */}
      {guide?.requiredDocs && guide.requiredDocs.length > 0 && (
        <Card variant="default" className="p-6">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
            What you need to bring
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {guide.requiredDocs.map((doc, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-200"
              >
                <span className="w-5 h-5 rounded-full bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0 mt-0.5">
                  <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                </span>
                <span className="leading-relaxed">{doc}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Providers Cards (depth-1) */}
      {guide?.providers && guide.providers.length > 0 && (
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
            Recommended providers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {guide.providers.map((p, idx) => (
              <Card key={idx} variant="default" className="p-4">
                <div className="flex items-center gap-2 mb-1.5">
                  <Building2
                    size={16}
                    className="text-indigo-700 dark:text-indigo-300 shrink-0"
                    aria-hidden="true"
                  />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {p.name.replace(/^\[SAMPLE\]\s*/i, "")}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {p.notes}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Step-by-step checklist */}
      {guide?.steps && guide.steps.length > 0 && (
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-3">
            Step-by-step checklist
          </h2>
          <div className="space-y-3">
            {guide.steps.map((step) => {
              const isDone = completedSteps.includes(step.order);
              const isSaving = savingStepKey === `${guide._id}-${step.order}`;

              return (
                <StepCard
                  key={step.order}
                  stepNumber={step.order}
                  title={step.title}
                  description={step.description.replace(/^\[SAMPLE\]\s*/i, "")}
                  done={isDone}
                  disabled={isSaving}
                  onToggle={() => onToggleStep(guide._id, step.order)}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Tips Card (depth-1) */}
      {guide?.tips && guide.tips.length > 0 && (
        <Card
          variant="default"
          className="p-6 bg-amber-50/50 dark:bg-amber-950/15 border-amber-200/80 dark:border-amber-800/60"
        >
          <div className="flex items-center gap-2 mb-3 text-amber-900 dark:text-amber-200">
            <Lightbulb size={18} aria-hidden="true" />
            <h2 className="text-sm font-bold">Helpful tips from senior students</h2>
          </div>
          <ul className="space-y-2">
            {guide.tips.map((tip, idx) => (
              <li
                key={idx}
                className="text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2 leading-relaxed"
              >
                <span className="text-amber-600 dark:text-amber-300 mt-0.5 shrink-0">•</span>
                <span>{tip.replace(/^\[SAMPLE\]\s*/i, "")}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Checklist shortcut reminder */}
      <Card variant="default" className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            Finished setting this up?
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Update your arrival checklist to keep track of your overall onboarding progress.
          </p>
        </div>
        <Link
          href="/checklist"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline min-h-[36px] shrink-0"
        >
          Mark checklist item as done <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </Card>

      {/* Prominent verification footer */}
      <Card variant="default" className="p-4 bg-slate-50 dark:bg-slate-900 space-y-2 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-slate-700 dark:text-slate-200 font-medium">
            {formattedLastVerified && <span>Last verified: {formattedLastVerified}</span>}
            {guide?.sourceUrl && (
              <>
                <span aria-hidden="true">•</span>
                <a
                  href={guide.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary-700 dark:text-primary-300 hover:underline inline-flex items-center gap-1 font-semibold"
                >
                  Official source <ExternalLink size={12} aria-hidden="true" />
                </a>
              </>
            )}
          </div>
          {guide?.isSample && (
            <Badge variant="neutral">Sample data</Badge>
          )}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Rules may change. Please confirm with the provider or your university&apos;s international office.
        </p>
      </Card>
    </div>
  );
}

export default function GuideDetailClient({
  category,
  guides,
  userCountry,
  noContentBannerText,
}) {
  const router = useRouter();
  const toast = useToast();
  const prefersReducedMotion = useReducedMotion();

  const countryGuide = useMemo(
    () => guides.find((g) => g.specificityLabel === "country"),
    [guides]
  );
  const generalGuide = useMemo(
    () => guides.find((g) => g.specificityLabel === "all" || g.region.includes("ALL")),
    [guides]
  );

  const displayGuides = useMemo(() => {
    if (countryGuide && generalGuide && countryGuide._id !== generalGuide._id) {
      return [countryGuide, generalGuide];
    }
    return guides[0] ? [guides[0]] : [];
  }, [countryGuide, generalGuide, guides]);

  const hasBothGuides = displayGuides.length === 2;
  const [selectedGuideId, setSelectedGuideId] = useState(displayGuides[0]?._id);

  const [progressState, setProgressState] = useState(() => {
    const initialMap = {};
    for (const g of guides) {
      initialMap[g._id] = g.completedSteps || [];
    }
    return initialMap;
  });

  const [savingStepKey, setSavingStepKey] = useState(null);

  const handleToggleStep = useCallback(
    async (guideId, stepNumber) => {
      const targetGuide = guides.find((g) => g._id === guideId);
      if (!targetGuide || savingStepKey) return;

      const currentSteps = progressState[guideId] || [];
      const isCurrentlyDone = currentSteps.includes(stepNumber);
      const newDone = !isCurrentlyDone;
      const stepKey = `${guideId}-${stepNumber}`;

      setSavingStepKey(stepKey);

      setProgressState((prev) => {
        const current = prev[guideId] || [];
        const next = newDone
          ? [...current, stepNumber]
          : current.filter((s) => s !== stepNumber);
        return { ...prev, [guideId]: next };
      });

      try {
        const res = await fetch("/api/guides/progress", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            guideId,
            step: stepNumber,
            done: newDone,
          }),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Could not save step progress.");
        }

        const data = await res.json();
        if (newDone && data.completedSteps?.length === data.totalSteps) {
          toast({
            message: "All steps in this guide are complete.",
            type: "success",
          });
        }

        router.refresh();
      } catch (err) {
        setProgressState((prev) => {
          const current = prev[guideId] || [];
          const next = isCurrentlyDone
            ? [...current, stepNumber]
            : current.filter((s) => s !== stepNumber);
          return { ...prev, [guideId]: next };
        });
        toast({
          message: err.message || "Failed to update step. Please try again.",
          type: "error",
        });
      } finally {
        setSavingStepKey(null);
      }
    },
    [guides, progressState, savingStepKey, toast, router]
  );

  const fadeDuration = prefersReducedMotion ? 0.01 : MOTION_CONFIG.durations.base / 1000;

  return (
    <div className="space-y-6">
      {/* Category Tabs + Country/General Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex gap-2">
          <Link
            href="/guides/sim"
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-fast min-h-[44px]",
              category === "sim"
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200 depth-1"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <Smartphone size={16} aria-hidden="true" />
            SIM Card Guide
          </Link>
          <Link
            href="/guides/bank"
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors duration-fast min-h-[44px]",
              category === "bank"
                ? "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-200 depth-1"
                : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            )}
          >
            <Landmark size={16} aria-hidden="true" />
            Bank Account Guide
          </Link>
        </div>

        {hasBothGuides && (
          <div
            role="radiogroup"
            aria-label="Select guide version"
            className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0 self-start sm:self-auto border border-slate-200 dark:border-slate-700"
          >
            <button
              type="button"
              role="radio"
              aria-checked={selectedGuideId === countryGuide._id}
              onClick={() => setSelectedGuideId(countryGuide._id)}
              className={cn(
                "px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                selectedGuideId === countryGuide._id
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white depth-1"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              For {userCountry}
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={selectedGuideId === generalGuide._id}
              onClick={() => setSelectedGuideId(generalGuide._id)}
              className={cn(
                "px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[36px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                selectedGuideId === generalGuide._id
                  ? "bg-white dark:bg-slate-700 text-slate-900 dark:text-white depth-1"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              )}
            >
              General
            </button>
          </div>
        )}
      </div>

      {/* Info Banner when only generic content exists */}
      {!countryGuide && noContentBannerText && (
        <div className="flex items-start gap-3 p-4 rounded-xl border border-primary-200 bg-primary-50/70 dark:bg-primary-950/20 dark:border-primary-800">
          <Info size={18} className="text-primary-700 dark:text-primary-300 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-xs text-primary-900 dark:text-primary-200 leading-relaxed">
            {noContentBannerText}
          </p>
        </div>
      )}

      {/* Stacked in a single grid cell so opacity crossfade never changes container height or scroll */}
      <div className="grid grid-cols-1 grid-rows-1">
        {displayGuides.map((guide) => {
          const isActive = guide._id === selectedGuideId;
          const completedSteps = progressState[guide._id] || [];

          return (
            <motion.div
              key={guide._id}
              aria-hidden={!isActive}
              initial={false}
              animate={{ opacity: isActive ? 1 : 0 }}
              transition={{ duration: fadeDuration, ease: MOTION_CONFIG.easings.easeOut }}
              className={cn(
                "col-start-1 row-start-1",
                !isActive && "pointer-events-none select-none invisible"
              )}
            >
              <GuideSectionPanel
                guide={guide}
                userCountry={userCountry}
                completedSteps={completedSteps}
                savingStepKey={savingStepKey}
                onToggleStep={handleToggleStep}
              />
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
