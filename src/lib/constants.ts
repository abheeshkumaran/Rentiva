export const APP_NAME = "Rendino";
export const APP_TAGLINE = "Rent or buy cars, bikes & plots — direct from owners.";

export type Role = "SUPER_ADMIN" | "OWNER" | "RENTER";
export type Purpose = "RENT" | "SALE";
export type Category = "CAR" | "BIKE" | "PLOT";
export type RentalType = "DAILY" | "WEEKLY" | "MONTHLY";
export type ListingStatus = "DRAFT" | "PUBLISHED" | "BLOCKED";
export type EnquiryStatus = "NEW" | "CONTACTED" | "CLOSED";

export const PURPOSES: { value: Purpose; label: string; short: string; verb: string }[] = [
  { value: "RENT", label: "For rent", short: "Rent", verb: "Rent out" },
  { value: "SALE", label: "For sale", short: "Buy", verb: "Sell" },
];

export const CATEGORIES: { value: Category; label: string; plural: string; numberLabel: string }[] = [
  { value: "CAR", label: "Car", plural: "Cars", numberLabel: "Registration number" },
  { value: "BIKE", label: "Bike", plural: "Bikes", numberLabel: "Registration number" },
  { value: "PLOT", label: "Plot", plural: "Plots", numberLabel: "Plot / survey number" },
];

export const RENTAL_TYPES: { value: RentalType; label: string; per: string }[] = [
  { value: "DAILY", label: "Daily", per: "day" },
  { value: "WEEKLY", label: "Weekly", per: "week" },
  { value: "MONTHLY", label: "Monthly", per: "month" },
];

export const FUEL_TYPES = ["Petrol", "Diesel", "CNG", "Electric", "Hybrid"];
export const TRANSMISSIONS = ["Manual", "Automatic"];
export const PLOT_USES = ["Residential", "Commercial", "Agricultural", "Parking", "Events", "Storage"];

export const MAX_IMAGES = 8;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const ROLE_LABEL: Record<Role, string> = {
  SUPER_ADMIN: "Super Admin",
  OWNER: "Owner / Seller",
  RENTER: "Customer",
};

export function dashboardPath(role: string) {
  if (role === "SUPER_ADMIN") return "/admin";
  if (role === "OWNER") return "/owner";
  return "/renter";
}
