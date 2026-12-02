// lib/currency/currencies.js
// Supported currencies, country-to-currency defaults, and rate fetcher configuration.

export const CURRENCY_CONFIG = {
  baseCode: "INR",
  apiUrl: "https://open.er-api.com/v6/latest/INR",
  cacheTtlMs: 6 * 60 * 60 * 1000, // 6 hours
  requestTimeoutMs: 8000,
  maxAmount: 1_000_000_000_000,
};

export const SUPPORTED_CURRENCIES = [
  {
    code: "INR",
    name: "Indian Rupee",
    symbol: "₹",
    countryHint: "India",
    defaultAmount: 1000,
    presets: [100, 500, 1000, 5000, 10000],
  },
  {
    code: "UGX",
    name: "Ugandan Shilling",
    symbol: "USh",
    countryHint: "Uganda",
    defaultAmount: 1000,
    presets: [1000, 10000, 50000, 100000, 500000],
  },
  {
    code: "NGN",
    name: "Nigerian Naira",
    symbol: "₦",
    countryHint: "Nigeria",
    defaultAmount: 1000,
    presets: [1000, 5000, 10000, 50000, 100000],
  },
  {
    code: "KES",
    name: "Kenyan Shilling",
    symbol: "KSh",
    countryHint: "Kenya",
    defaultAmount: 1000,
    presets: [500, 1000, 5000, 10000, 50000],
  },
  {
    code: "GHS",
    name: "Ghanaian Cedi",
    symbol: "GH₵",
    countryHint: "Ghana",
    defaultAmount: 100,
    presets: [50, 100, 500, 1000, 5000],
  },
  {
    code: "TZS",
    name: "Tanzanian Shilling",
    symbol: "TSh",
    countryHint: "Tanzania",
    defaultAmount: 10000,
    presets: [1000, 10000, 50000, 100000, 500000],
  },
  {
    code: "RWF",
    name: "Rwandan Franc",
    symbol: "FRw",
    countryHint: "Rwanda",
    defaultAmount: 10000,
    presets: [1000, 5000, 10000, 50000, 100000],
  },
  {
    code: "ETB",
    name: "Ethiopian Birr",
    symbol: "Br",
    countryHint: "Ethiopia",
    defaultAmount: 1000,
    presets: [500, 1000, 5000, 10000, 50000],
  },
  {
    code: "ZMW",
    name: "Zambian Kwacha",
    symbol: "ZK",
    countryHint: "Zambia",
    defaultAmount: 500,
    presets: [100, 500, 1000, 5000, 10000],
  },
  {
    code: "VND",
    name: "Vietnamese Dong",
    symbol: "₫",
    countryHint: "Vietnam",
    defaultAmount: 100000,
    presets: [50000, 100000, 500000, 1000000, 5000000],
  },
  {
    code: "BDT",
    name: "Bangladeshi Taka",
    symbol: "৳",
    countryHint: "Bangladesh",
    defaultAmount: 1000,
    presets: [500, 1000, 5000, 10000, 50000],
  },
  {
    code: "NPR",
    name: "Nepalese Rupee",
    symbol: "Rs",
    countryHint: "Nepal",
    defaultAmount: 1000,
    presets: [500, 1000, 5000, 10000, 50000],
  },
  {
    code: "LKR",
    name: "Sri Lankan Rupee",
    symbol: "LKR",
    countryHint: "Sri Lanka",
    defaultAmount: 1000,
    presets: [500, 1000, 5000, 10000, 50000],
  },
  {
    code: "MYR",
    name: "Malaysian Ringgit",
    symbol: "RM",
    countryHint: "Malaysia",
    defaultAmount: 100,
    presets: [50, 100, 500, 1000, 5000],
  },
  {
    code: "THB",
    name: "Thai Baht",
    symbol: "฿",
    countryHint: "Thailand",
    defaultAmount: 1000,
    presets: [500, 1000, 5000, 10000, 20000],
  },
  {
    code: "IDR",
    name: "Indonesian Rupiah",
    symbol: "Rp",
    countryHint: "Indonesia",
    defaultAmount: 100000,
    presets: [50000, 100000, 500000, 1000000, 5000000],
  },
  {
    code: "USD",
    name: "US Dollar",
    symbol: "$",
    countryHint: "United States / Global",
    defaultAmount: 100,
    presets: [10, 50, 100, 500, 1000],
  },
  {
    code: "EUR",
    name: "Euro",
    symbol: "€",
    countryHint: "Eurozone",
    defaultAmount: 100,
    presets: [10, 50, 100, 500, 1000],
  },
  {
    code: "GBP",
    name: "British Pound",
    symbol: "£",
    countryHint: "United Kingdom",
    defaultAmount: 100,
    presets: [10, 50, 100, 500, 1000],
  },
  {
    code: "AED",
    name: "UAE Dirham",
    symbol: "AED",
    countryHint: "United Arab Emirates",
    defaultAmount: 100,
    presets: [50, 100, 500, 1000, 5000],
  },
  {
    code: "SAR",
    name: "Saudi Riyal",
    symbol: "SAR",
    countryHint: "Saudi Arabia",
    defaultAmount: 100,
    presets: [50, 100, 500, 1000, 5000],
  },
  {
    code: "CAD",
    name: "Canadian Dollar",
    symbol: "CA$",
    countryHint: "Canada",
    defaultAmount: 100,
    presets: [10, 50, 100, 500, 1000],
  },
  {
    code: "AUD",
    name: "Australian Dollar",
    symbol: "A$",
    countryHint: "Australia",
    defaultAmount: 100,
    presets: [10, 50, 100, 500, 1000],
  },
];

const COUNTRY_TO_CURRENCY = {
  india: "INR",
  uganda: "UGX",
  nigeria: "NGN",
  kenya: "KES",
  ghana: "GHS",
  tanzania: "TZS",
  rwanda: "RWF",
  ethiopia: "ETB",
  zambia: "ZMW",
  vietnam: "VND",
  "viet nam": "VND",
  bangladesh: "BDT",
  nepal: "NPR",
  "sri lanka": "LKR",
  malaysia: "MYR",
  thailand: "THB",
  indonesia: "IDR",
  usa: "USD",
  "united states": "USD",
  "united states of america": "USD",
  uk: "GBP",
  "united kingdom": "GBP",
  uae: "AED",
  "united arab emirates": "AED",
  "saudi arabia": "SAR",
  canada: "CAD",
  australia: "AUD",
  france: "EUR",
  germany: "EUR",
  spain: "EUR",
  italy: "EUR",
  netherlands: "EUR",
};

const CURRENCY_MAP = new Map(SUPPORTED_CURRENCIES.map((c) => [c.code, c]));

export function getCurrencyMeta(code) {
  return CURRENCY_MAP.get(String(code || "").toUpperCase()) || null;
}

export function getDefaultCurrencyForCountry(country) {
  if (!country || typeof country !== "string") return "USD";
  const normalized = country.trim().toLowerCase();
  const mapped = COUNTRY_TO_CURRENCY[normalized];
  if (mapped && mapped !== "INR") return mapped;
  return "USD";
}
