// scripts/test-currency-logic.js
// Verifies pure currency mapping, input parsing, conversion math, formatting, and reference rows.

import assert from "node:assert/strict";
import {
  SUPPORTED_CURRENCIES,
  getDefaultCurrencyForCountry,
  getCurrencyMeta,
} from "../lib/currency/currencies.js";
import {
  parseAmountInput,
  convertBetweenCurrencies,
  formatCurrencyAmount,
  buildReferenceRows,
} from "../lib/currency/convert.js";
import { FALLBACK_INR_RATES } from "../lib/currency/rates.js";

console.log("=== Testing Currency Exchanger Pure Logic ===\n");

// 1. Country-to-currency defaults
assert.equal(getDefaultCurrencyForCountry("Uganda"), "UGX");
assert.equal(getDefaultCurrencyForCountry("  uganda "), "UGX");
assert.equal(getDefaultCurrencyForCountry("Nigeria"), "NGN");
assert.equal(getDefaultCurrencyForCountry("Vietnam"), "VND");
assert.equal(getDefaultCurrencyForCountry("Ghana"), "GHS");
assert.equal(getDefaultCurrencyForCountry("Unknownland"), "USD");
assert.equal(getDefaultCurrencyForCountry(""), "USD");
console.log("PASS 1: Country-to-currency defaults resolve accurately");

// 2. Metadata catalog check
assert.ok(SUPPORTED_CURRENCIES.some((c) => c.code === "INR"));
assert.ok(SUPPORTED_CURRENCIES.some((c) => c.code === "UGX"));
assert.equal(getCurrencyMeta("ugx")?.code, "UGX");
assert.equal(getCurrencyMeta("INVALID"), null);
console.log("PASS 2: Currency catalog and metadata helpers verified");

// 3. Amount parsing & validation guards
assert.equal(parseAmountInput("1,000"), 1000);
assert.equal(parseAmountInput("250.5"), 250.5);
assert.equal(parseAmountInput(""), 0);
assert.equal(parseAmountInput("-50"), null);
assert.equal(parseAmountInput("abc"), null);
assert.equal(parseAmountInput(Infinity), null);
console.log("PASS 3: Input parser validates and rejects invalid amounts");

// 4. Forward & reverse conversions (1000 UGX -> INR -> UGX)
const mockRates = {
  INR: 1,
  UGX: 50, // 1 INR = 50 UGX => 1000 UGX = 20 INR
  USD: 0.012,
};

const forward = convertBetweenCurrencies({
  amount: 1000,
  fromCode: "UGX",
  toCode: "INR",
  inrRates: mockRates,
});
assert.equal(forward.ok, true);
assert.equal(forward.convertedAmount, 20);
assert.equal(forward.unitRateFromTo, 0.02);
assert.equal(forward.unitRateToFrom, 50);

const reverse = convertBetweenCurrencies({
  amount: 20,
  fromCode: "INR",
  toCode: "UGX",
  inrRates: mockRates,
});
assert.equal(reverse.ok, true);
assert.equal(reverse.convertedAmount, 1000);

const cross = convertBetweenCurrencies({
  amount: 100,
  fromCode: "USD",
  toCode: "UGX",
  inrRates: mockRates,
});
assert.equal(cross.ok, true);
assert.ok(Math.abs(cross.convertedAmount - (100 / 0.012) * 50) < 0.001);

const sameCurrency = convertBetweenCurrencies({
  amount: 500,
  fromCode: "INR",
  toCode: "INR",
  inrRates: mockRates,
});
assert.equal(sameCurrency.convertedAmount, 500);

const invalidCurrency = convertBetweenCurrencies({
  amount: 100,
  fromCode: "ZZZ",
  toCode: "INR",
  inrRates: mockRates,
});
assert.equal(invalidCurrency.ok, false);
console.log("PASS 4: Forward, reverse, cross-currency, and guard conversions pass");

// 5. Fallback rates completeness & formatting
for (const currency of SUPPORTED_CURRENCIES) {
  assert.ok(
    Number.isFinite(FALLBACK_INR_RATES[currency.code]) && FALLBACK_INR_RATES[currency.code] > 0,
    `Fallback INR rate missing for ${currency.code}`
  );
}
const formattedInr = formatCurrencyAmount(1234.5, "INR");
assert.ok(formattedInr.includes("1,234.50"));
assert.equal(formatCurrencyAmount(NaN, "INR"), "—");
console.log("PASS 5: Fallback rates completeness and money formatting pass");

// 6. Reference rows generation
const rows = buildReferenceRows({
  fromCode: "UGX",
  toCode: "INR",
  inrRates: mockRates,
});
assert.ok(rows.length >= 4);
assert.equal(rows[0].sourceAmount, 1000);
assert.equal(rows[0].targetAmount, 20);
console.log("PASS 6: Quick reference conversion table builder verified");

console.log("\nAll currency logic tests passed!");
