// lib/currency/convert.js
// Pure currency parsing, conversion, formatting, and quick-reference table builders.

import { CURRENCY_CONFIG, getCurrencyMeta } from "./currencies.js";

/**
 * Parses a raw user input string or number into a valid non-negative number.
 * Returns null for invalid, negative, NaN, Infinity, or oversized inputs.
 */
export function parseAmountInput(raw) {
  if (raw === "" || raw === null || raw === undefined) return 0;
  const cleaned = typeof raw === "string" ? raw.replace(/,/g, "").trim() : raw;
  if (cleaned === "") return 0;

  const num = Number(cleaned);
  if (!Number.isFinite(num) || num < 0 || num > CURRENCY_CONFIG.maxAmount) {
    return null;
  }
  return num;
}

/**
 * Converts an amount from `fromCode` to `toCode` using an `INR`-based rates map
 * where `inrRates[code]` represents how many units of `code` equal `1 INR`.
 */
export function convertBetweenCurrencies({ amount, fromCode, toCode, inrRates }) {
  const numericAmount = parseAmountInput(amount);
  if (numericAmount === null) {
    return { ok: false, error: "Please enter a valid non-negative amount." };
  }

  const from = String(fromCode || "").toUpperCase();
  const to = String(toCode || "").toUpperCase();
  if (!from || !to) {
    return { ok: false, error: "Select both source and target currencies." };
  }

  if (from === to) {
    return {
      ok: true,
      amount: numericAmount,
      convertedAmount: numericAmount,
      unitRateFromTo: 1,
      unitRateToFrom: 1,
    };
  }

  const fromRate = from === "INR" ? 1 : Number(inrRates?.[from]);
  const toRate = to === "INR" ? 1 : Number(inrRates?.[to]);

  if (!Number.isFinite(fromRate) || fromRate <= 0) {
    return { ok: false, error: `Exchange rate unavailable for ${from}.` };
  }
  if (!Number.isFinite(toRate) || toRate <= 0) {
    return { ok: false, error: `Exchange rate unavailable for ${to}.` };
  }

  // Convert source -> INR -> target
  const amountInInr = numericAmount / fromRate;
  const convertedAmount = amountInInr * toRate;
  const unitRateFromTo = toRate / fromRate;
  const unitRateToFrom = fromRate / toRate;

  return {
    ok: true,
    amount: numericAmount,
    convertedAmount,
    unitRateFromTo,
    unitRateToFrom,
  };
}

/**
 * Formats an amount cleanly for display using Intl.NumberFormat with Indian
 * grouping when formatting INR and unit-appropriate decimal precision.
 */
export function formatCurrencyAmount(value, currencyCode, { unitRate = false } = {}) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "—";

  const code = String(currencyCode || "INR").toUpperCase();
  const abs = Math.abs(num);

  let minDecimals = 2;
  let maxDecimals = 2;

  if (unitRate) {
    if (abs > 0 && abs < 0.01) {
      minDecimals = 4;
      maxDecimals = 5;
    } else if (abs > 0 && abs < 1) {
      minDecimals = 4;
      maxDecimals = 4;
    } else {
      minDecimals = 2;
      maxDecimals = 4;
    }
  } else if (abs >= 1000 && !Number.isInteger(num) && (code === "UGX" || code === "VND" || code === "IDR" || code === "TZS")) {
    minDecimals = 0;
    maxDecimals = 2;
  }

  try {
    return new Intl.NumberFormat(code === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: minDecimals,
      maximumFractionDigits: maxDecimals,
    }).format(num);
  } catch {
    const meta = getCurrencyMeta(code);
    const symbol = meta?.symbol || code;
    return `${symbol} ${num.toFixed(maxDecimals)}`;
  }
}

/**
 * Builds quick reference conversion rows (e.g., 1,000 UGX -> INR) based on presets.
 */
export function buildReferenceRows({ fromCode, toCode, inrRates, amounts }) {
  const meta = getCurrencyMeta(fromCode);
  const baseAmounts =
    Array.isArray(amounts) && amounts.length > 0
      ? amounts
      : meta?.presets || [100, 1000, 5000, 10000, 50000];

  const rows = [];
  for (const amt of baseAmounts) {
    const res = convertBetweenCurrencies({
      amount: amt,
      fromCode,
      toCode,
      inrRates,
    });
    if (res.ok) {
      rows.push({
        sourceAmount: amt,
        targetAmount: res.convertedAmount,
        sourceFormatted: formatCurrencyAmount(amt, fromCode),
        targetFormatted: formatCurrencyAmount(res.convertedAmount, toCode),
      });
    }
  }
  return rows;
}
