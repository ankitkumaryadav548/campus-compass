"use client";
// components/modules/currency/CurrencyConverter.jsx
// Interactive currency converter tailored to the student's home currency <-> INR,
// with quick presets, swap toggle, live rate refresh, and clickable reference table.

import { useState, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeftRight,
  RefreshCw,
  CheckCircle2,
  Landmark,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { MODULE_ACCENTS } from "@/lib/ui/moduleAccents";
import { useToast } from "@/components/ui/Toast";
import Button from "@/components/ui/Button";
import {
  SUPPORTED_CURRENCIES,
  getCurrencyMeta,
} from "@/lib/currency/currencies";
import {
  convertBetweenCurrencies,
  formatCurrencyAmount,
  buildReferenceRows,
} from "@/lib/currency/convert";

export default function CurrencyConverter({
  userCountry = "",
  defaultFromCode = "USD",
  initialRatesData,
}) {
  const prefersReducedMotion = useReducedMotion();
  const toast = useToast();

  const initialMeta = getCurrencyMeta(defaultFromCode);
  const [fromCode, setFromCode] = useState(initialMeta ? initialMeta.code : "USD");
  const [toCode, setToCode] = useState("INR");
  const [amountInput, setAmountInput] = useState(
    String(initialMeta?.defaultAmount ?? 1000)
  );
  const [ratesData, setRatesData] = useState(initialRatesData);
  const [refreshing, setRefreshing] = useState(false);
  const [swapCount, setSwapCount] = useState(0);

  const fromMeta = getCurrencyMeta(fromCode);
  const toMeta = getCurrencyMeta(toCode);

  const conversion = useMemo(
    () =>
      convertBetweenCurrencies({
        amount: amountInput,
        fromCode,
        toCode,
        inrRates: ratesData?.rates,
      }),
    [amountInput, fromCode, toCode, ratesData]
  );

  const referenceRows = useMemo(
    () =>
      buildReferenceRows({
        fromCode,
        toCode,
        inrRates: ratesData?.rates,
      }),
    [fromCode, toCode, ratesData]
  );

  const activePresets = fromMeta?.presets || [100, 1000, 5000, 10000, 50000];

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
    setSwapCount((c) => c + 1);
  };

  const handleFromChange = (nextFrom) => {
    if (nextFrom === toCode) {
      setToCode(fromCode);
    }
    setFromCode(nextFrom);
  };

  const handleToChange = (nextTo) => {
    if (nextTo === fromCode) {
      setFromCode(toCode);
    }
    setToCode(nextTo);
  };

  const handleRefreshRates = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      const res = await fetch("/api/currency?refresh=1");
      if (!res.ok) throw new Error("Could not refresh exchange rates.");
      const data = await res.json();
      if (data?.rates) {
        setRatesData({
          base: data.base,
          rates: data.rates,
          updatedAt: data.updatedAt,
          source: data.source,
          isLive: data.isLive,
        });
        toast({
          message: data.isLive
            ? "Exchange rates updated."
            : "Showing cached reference rates right now.",
          type: data.isLive ? "success" : "info",
        });
      }
    } catch {
      toast({
        message: "Unable to refresh rates right now. Showing last loaded rates.",
        type: "error",
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleAmountChange = (e) => {
    const val = e.target.value;
    if (val === "" || /^\d*\.?\d{0,4}$/.test(val)) {
      setAmountInput(val);
    }
  };

  return (
    <div className="space-y-6">
      {/* Primary Converter Card (depth-2 raised focus surface matching backdrop) */}
      <div className="relative rounded-2xl border border-cyan-200/80 dark:border-cyan-800/60 bg-gradient-to-br from-indigo-50/95 via-cyan-50/85 to-emerald-50/80 dark:from-slate-900/95 dark:via-cyan-950/55 dark:to-slate-900 depth-2 edge-light p-5 sm:p-6 space-y-5 overflow-hidden">
        <div
          className={`absolute inset-x-4 top-0 h-1 rounded-b-full ${MODULE_ACCENTS.currency.topEdge}`}
          aria-hidden="true"
        />

        {/* Top status row: Personalized home country note + Refresh rate */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold",
                ratesData?.isLive
                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
              )}
            >
              <CheckCircle2 size={12} aria-hidden="true" />
              {ratesData?.isLive ? "Live reference rate" : "Reference snapshot"}
            </span>
            {userCountry && (
              <span className="text-slate-600 dark:text-slate-300">
                Defaulted for <strong className="font-semibold">{userCountry}</strong>
              </span>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={handleRefreshRates}
            loading={refreshing}
            leftIcon={<RefreshCw size={13} />}
            className="text-xs text-cyan-800 dark:text-cyan-200 hover:bg-cyan-100/80 dark:hover:bg-cyan-900/50 min-h-[34px]"
          >
            Refresh rate
          </Button>
        </div>

        {/* Inputs Row: Amount + From -> Swap -> To */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
          {/* Amount */}
          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="currency-amount-input"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 block"
            >
              Amount ({fromCode})
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-cyan-700 dark:text-cyan-300">
                {fromMeta?.symbol || fromCode}
              </span>
              <input
                id="currency-amount-input"
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={handleAmountChange}
                placeholder="1000"
                className="w-full rounded-xl border border-cyan-300/80 dark:border-cyan-800/70 bg-cyan-50/70 dark:bg-slate-900/90 focus:bg-indigo-50/90 dark:focus:bg-slate-800 pl-12 pr-3.5 py-2.5 text-base font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500 transition-colors tabular-nums min-h-[46px]"
              />
            </div>
          </div>

          {/* From Currency */}
          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="currency-from-select"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 block"
            >
              From currency
            </label>
            <select
              id="currency-from-select"
              value={fromCode}
              onChange={(e) => handleFromChange(e.target.value)}
              className="w-full rounded-xl border border-cyan-300/80 dark:border-cyan-800/70 bg-cyan-50/70 dark:bg-slate-900/90 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500 min-h-[46px]"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} – {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <div className="md:col-span-2 flex justify-center">
            <motion.button
              type="button"
              onClick={handleSwap}
              aria-label={`Swap ${fromCode} and ${toCode}`}
              animate={prefersReducedMotion ? undefined : { rotate: swapCount * 180 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="inline-flex items-center justify-center gap-1.5 w-full md:w-12 h-[46px] rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-semibold text-xs shadow-sm active:scale-95 transition-colors"
            >
              <ArrowLeftRight size={17} aria-hidden="true" />
              <span className="md:hidden">Swap currencies</span>
            </motion.button>
          </div>

          {/* To Currency */}
          <div className="md:col-span-3 space-y-1.5">
            <label
              htmlFor="currency-to-select"
              className="text-xs font-semibold text-slate-700 dark:text-slate-200 block"
            >
              Converted to
            </label>
            <select
              id="currency-to-select"
              value={toCode}
              onChange={(e) => handleToChange(e.target.value)}
              className="w-full rounded-xl border border-cyan-300/80 dark:border-cyan-800/70 bg-cyan-50/70 dark:bg-slate-900/90 px-3 py-2.5 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500 min-h-[46px]"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} – {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Preset Amount Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mr-1">
            Quick fill:
          </span>
          {activePresets.map((preset) => {
            const isActivePreset = Number(amountInput) === preset;
            return (
              <button
                key={preset}
                type="button"
                onClick={() => setAmountInput(String(preset))}
                className={cn(
                  "px-3 py-1 rounded-full text-xs font-semibold transition-all min-h-[30px] active:scale-95",
                  isActivePreset
                    ? "bg-cyan-600 text-white shadow-xs"
                    : "bg-cyan-100/80 hover:bg-cyan-200/80 text-cyan-900 dark:bg-cyan-950/60 dark:hover:bg-cyan-900/70 dark:text-cyan-200 border border-cyan-200/80 dark:border-cyan-800/50"
                )}
              >
                {preset.toLocaleString("en-US")} {fromCode}
              </button>
            );
          })}
        </div>

        {/* Result Box */}
        <div className="rounded-2xl border border-cyan-300/70 dark:border-cyan-700/60 bg-gradient-to-r from-cyan-100/80 via-indigo-100/70 to-emerald-100/75 dark:from-cyan-950/65 dark:via-slate-900/85 dark:to-emerald-950/55 p-4 sm:p-5">
          {!conversion.ok ? (
            <p className="text-sm font-medium text-danger-600 dark:text-danger-400">
              {conversion.error}
            </p>
          ) : (
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {formatCurrencyAmount(conversion.amount, fromCode)} equals
                </p>
                <p className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight tabular-nums">
                  {formatCurrencyAmount(conversion.convertedAmount, toCode)}{" "}
                  <span className="text-base sm:text-lg font-bold text-cyan-700 dark:text-cyan-300">
                    {toCode}
                  </span>
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {toMeta?.name || toCode}
                </p>
              </div>

              <div className="text-xs text-slate-700 dark:text-slate-300 space-y-1 sm:text-right tabular-nums">
                <p className="font-semibold">
                  1 {fromCode} ={" "}
                  {formatCurrencyAmount(conversion.unitRateFromTo, toCode, {
                    unitRate: true,
                  })}
                </p>
                <p className="text-slate-500 dark:text-slate-400">
                  1 {toCode} ={" "}
                  {formatCurrencyAmount(conversion.unitRateToFrom, fromCode, {
                    unitRate: true,
                  })}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Supporting Grid: Quick Reference Table + Student Money Tips */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Quick Reference Cheat Sheet (depth-1) */}
        <div className="relative rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-b from-indigo-50/90 via-violet-50/75 to-cyan-50/80 dark:from-slate-900/90 dark:to-indigo-950/50 depth-1 edge-light p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Quick {fromCode} → {toCode} table
            </h2>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any row to fill
            </span>
          </div>

          <div className="divide-y divide-indigo-200/60 dark:divide-indigo-800/50">
            {referenceRows.map((row) => (
              <button
                key={row.sourceAmount}
                type="button"
                onClick={() => setAmountInput(String(row.sourceAmount))}
                className="w-full flex items-center justify-between py-2.5 px-2.5 rounded-lg hover:bg-indigo-100/70 dark:hover:bg-indigo-900/40 transition-colors text-xs tabular-nums text-left"
              >
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  {row.sourceFormatted}
                </span>
                <span className="font-bold text-cyan-800 dark:text-cyan-300">
                  {row.targetFormatted}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Student Tips Card (depth-1) */}
        <div className="relative rounded-2xl border border-indigo-200/80 dark:border-indigo-800/60 bg-gradient-to-b from-emerald-50/80 via-cyan-50/75 to-indigo-50/85 dark:from-slate-900/90 dark:to-emerald-950/35 depth-1 edge-light p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span
              className={`w-8 h-8 rounded-lg inline-flex items-center justify-center shrink-0 ${MODULE_ACCENTS.currency.iconBg} ${MODULE_ACCENTS.currency.iconText}`}
            >
              <Landmark size={16} aria-hidden="true" />
            </span>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Tips for exchanging to INR
            </h2>
          </div>

          <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed list-disc pl-4">
            <li>
              <strong>Avoid airport kiosks</strong> for large sums — airport counters often charge higher spreads than city RBI-authorized exchangers or your local Indian student bank account.
            </li>
            <li>
              <strong>Carry USD notes for arrival:</strong> Smaller African/Asian local currencies can be harder to exchange directly in cash; USD/EUR cash converts easily on arrival.
            </li>
            <li>
              <strong>Set up a local Indian bank + UPI</strong> once your FRRO/passport verification completes so family transfers via Wire/Remitly land directly in INR.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
