// lib/currency/rates.js
// Server-side cached exchange rate fetcher anchored to INR with a labeled fallback snapshot.

import { CURRENCY_CONFIG, SUPPORTED_CURRENCIES } from "./currencies.js";

// Mid-market reference snapshot used only if the live API cannot be reached.
export const FALLBACK_INR_RATES = {
  INR: 1,
  UGX: 46.61,
  NGN: 19.35,
  KES: 1.52,
  GHS: 0.175,
  TZS: 30.8,
  RWF: 16.4,
  ETB: 1.48,
  ZMW: 0.32,
  VND: 298.5,
  BDT: 1.41,
  NPR: 1.6,
  LKR: 3.45,
  MYR: 0.052,
  THB: 0.4,
  IDR: 187.5,
  USD: 0.0117,
  EUR: 0.0111,
  GBP: 0.0092,
  AED: 0.043,
  SAR: 0.044,
  CAD: 0.0165,
  AUD: 0.0181,
};

function sanitizeRatesMap(rawRates) {
  const sanitized = { INR: 1 };
  for (const item of SUPPORTED_CURRENCIES) {
    if (item.code === "INR") continue;
    const candidate = Number(rawRates?.[item.code]);
    if (Number.isFinite(candidate) && candidate > 0) {
      sanitized[item.code] = candidate;
    } else if (FALLBACK_INR_RATES[item.code]) {
      sanitized[item.code] = FALLBACK_INR_RATES[item.code];
    }
  }
  return sanitized;
}

export async function getExchangeRates({ forceRefresh = false } = {}) {
  const cache = globalThis._currencyRatesCache;
  const now = Date.now();

  if (
    !forceRefresh &&
    cache &&
    cache.data &&
    now - cache.fetchedAt < CURRENCY_CONFIG.cacheTtlMs
  ) {
    return cache.data;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), CURRENCY_CONFIG.requestTimeoutMs);

  try {
    const res = await fetch(CURRENCY_CONFIG.apiUrl, {
      signal: controller.signal,
      next: { revalidate: Math.floor(CURRENCY_CONFIG.cacheTtlMs / 1000) },
    });
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`Exchange rate API returned HTTP ${res.status}`);
    }

    const json = await res.json();
    if (json?.result !== "success" || !json?.rates) {
      throw new Error("Unexpected exchange rate API response shape");
    }

    const data = {
      base: "INR",
      rates: sanitizeRatesMap(json.rates),
      updatedAt: json.time_last_update_utc || new Date().toISOString(),
      source: "ExchangeRate-API (open.er-api.com)",
      isLive: true,
    };

    globalThis._currencyRatesCache = { fetchedAt: now, data };
    return data;
  } catch {
    clearTimeout(timer);

    if (cache?.data) {
      return {
        ...cache.data,
        isLive: false,
      };
    }

    return {
      base: "INR",
      rates: { ...FALLBACK_INR_RATES },
      updatedAt: "Reference snapshot",
      source: "Built-in reference table (offline fallback)",
      isLive: false,
    };
  }
}
