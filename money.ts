export type Currency = "EGP" | "USD" | "EUR" | "SAR" | "AED" | "GBP";
export const currencies: Currency[] = ["EGP","USD","EUR","SAR","AED","GBP"];
export const formatMoney = (amount: number, currency: Currency) =>
  new Intl.NumberFormat("ar-EG", { style:"currency", currency, maximumFractionDigits:2 }).format(amount);
