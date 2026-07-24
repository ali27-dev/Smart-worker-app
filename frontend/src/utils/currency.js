export const COUNTRY_LIST = [
  "Kenya",
  "United States",
  "United Kingdom",
  "Nigeria",
  "South Africa",
  "Uganda",
  "Tanzania",
  "Ghana",
  "India",
  "Pakistan",
  "Canada",
  "Australia",
  "Germany",
  "France",
  "UAE",
];

const LOCALE_BY_CURRENCY = {
  KES: "en-KE",
  USD: "en-US",
  GBP: "en-GB",
  NGN: "en-NG",
  ZAR: "en-ZA",
  UGX: "en-UG",
  TZS: "en-TZ",
  GHS: "en-GH",
  INR: "en-IN",
  PKR: "en-PK",
  CAD: "en-CA",
  AUD: "en-AU",
  EUR: "en-DE",
  AED: "ar-AE",
};

export function formatMoney(amount, currency = "USD") {
  if (amount == null) return "";
  const locale = LOCALE_BY_CURRENCY[currency] || "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    // Fallback if Intl doesn't recognize the currency code
    return `${currency} ${Number(amount).toLocaleString()}`;
  }
}
