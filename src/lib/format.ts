import { CATEGORIES, PURPOSES, RENTAL_TYPES } from "./constants";

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export const formatINR = (n: number) => inr.format(n);

export const perLabel = (rentalType: string | null) =>
  RENTAL_TYPES.find((r) => r.value === rentalType)?.per ?? "day";

export const rentalTypeLabel = (rentalType: string | null) =>
  RENTAL_TYPES.find((r) => r.value === rentalType)?.label ?? "";

export const purposeLabel = (purpose: string) => PURPOSES.find((p) => p.value === purpose)?.label ?? purpose;

/** "₹2,800 / day" for rentals, "₹6,50,000" for sales. */
export function priceText(l: { purpose: string; price: number; rentalType: string | null }) {
  return l.purpose === "SALE" ? formatINR(l.price) : `${formatINR(l.price)} / ${perLabel(l.rentalType)}`;
}

export const categoryLabel = (category: string) =>
  CATEGORIES.find((c) => c.value === category)?.label ?? category;

export const numberLabel = (category: string) =>
  CATEGORIES.find((c) => c.value === category)?.numberLabel ?? "Number";

export function parseImages(json: string): string[] {
  try {
    const v = JSON.parse(json);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export const imageUrl = (file: string) => `/media/${file}`;

export function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/** Digits-only phone, prefixed with India country code when 10 digits. */
export function waNumber(mobile: string) {
  const digits = mobile.replace(/\D/g, "");
  return digits.length === 10 ? `91${digits}` : digits;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}
