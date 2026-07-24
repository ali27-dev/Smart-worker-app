// Minimal but broad country → currency map.
// Extend as needed; falls back to USD for anything unlisted.
export const COUNTRY_CURRENCY = {
  Kenya: { code: "KES", symbol: "KSh", locale: "en-KE" },
  "United States": { code: "USD", symbol: "$", locale: "en-US" },
  "United Kingdom": { code: "GBP", symbol: "£", locale: "en-GB" },
  Nigeria: { code: "NGN", symbol: "₦", locale: "en-NG" },
  "South Africa": { code: "ZAR", symbol: "R", locale: "en-ZA" },
  Uganda: { code: "UGX", symbol: "USh", locale: "en-UG" },
  Tanzania: { code: "TZS", symbol: "TSh", locale: "en-TZ" },
  Ghana: { code: "GHS", symbol: "GH₵", locale: "en-GH" },
  India: { code: "INR", symbol: "₹", locale: "en-IN" },
  Pakistan: { code: "PKR", symbol: "Rs", locale: "en-PK" },
  Canada: { code: "CAD", symbol: "CA$", locale: "en-CA" },
  Australia: { code: "AUD", symbol: "A$", locale: "en-AU" },
  Germany: { code: "EUR", symbol: "€", locale: "de-DE" },
  France: { code: "EUR", symbol: "€", locale: "fr-FR" },
  UAE: { code: "AED", symbol: "AED", locale: "ar-AE" },
};

export const CURRENCY_FALLBACK = { code: "USD", symbol: "$", locale: "en-US" };

export const currencyForCountry = (country) =>
  COUNTRY_CURRENCY[country] || CURRENCY_FALLBACK;

export const COUNTRY_LIST = Object.keys(COUNTRY_CURRENCY);
