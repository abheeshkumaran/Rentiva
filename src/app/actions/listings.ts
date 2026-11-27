"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { generateListingCode } from "@/lib/ids";
import { MAX_IMAGES } from "@/lib/constants";
import { parseImages } from "@/lib/format";
import { deleteImages, saveImages, validateImages } from "@/lib/uploads";
import type { FormState } from "./auth";

const optStr = z.string().trim().optional().transform((v) => (v ? v : null));
const optInt = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v ? Number.parseInt(v, 10) : null))
  .refine((v) => v === null || (Number.isFinite(v) && v >= 0), "Enter a valid number.");

const listingSchema = z.object({
  purpose: z.enum(["RENT", "SALE"], { message: "Choose rent or sale." }),
  category: z.enum(["CAR", "BIKE", "PLOT"], { message: "Choose a category." }),
  title: z.string().trim().min(3, "Give your listing a title."),
  vehicleNumber: z.string().trim().min(3, "Enter the registration / plot number.").transform((v) => v.toUpperCase()),
  rentalType: z.enum(["DAILY", "WEEKLY", "MONTHLY"]).optional(),
  price: z.coerce.number().int().min(1, "Enter the price."),
  cautionDeposit: optInt,
  negotiable: z.string().optional().transform((v) => v === "on"),
  kmDriven: optInt,
  ownerCount: optInt,
  city: z.string().trim().min(2, "Enter the city."),
  place: z.string().trim().min(2, "Enter the locality / pickup place."),
  description: optStr,
  brand: optStr,
  model: optStr,
  year: optInt,
  fuelType: optStr,
  transmission: optStr,
  seats: optInt,
  areaSqft: optInt,
  plotUse: optStr,
});

function pickFields(formData: FormData) {
  const keys = Object.keys(listingSchema.shape);
  return Object.fromEntries(keys.map((k) => [k, formData.get(k) ?? undefined]));
}

function newFiles(formData: FormData) {
  return formData.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
}

export async function saveListing(listingId: string | null, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["OWNER"]);
  const parsed = listingSchema.safeParse(pickFields(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const { cautionDeposit, rentalType, ...rest } = parsed.data;

  // Purpose-specific fields
  if (rest.purpose === "RENT" && !rentalType) return { error: "Choose a rental type (daily, weekly or monthly)." };
  const data = {
    ...rest,
    rentalType: rest.purpose === "RENT" ? rentalType! : null,
    cautionDeposit: rest.purpose === "RENT" ? (cautionDeposit ?? 0) : 0,
  };
  if (data.purpose === "RENT") Object.assign(data, { negotiable: false, kmDriven: null, ownerCount: null });

  // Category-specific cleanup
  if (data.category === "PLOT") {
    Object.assign(data, { brand: null, model: null, year: null, fuelType: null, transmission: null, seats: null, kmDriven: null, ownerCount: null });
  } else {
    Object.assign(data, { areaSqft: null, plotUse: null });
    if (data.category === "BIKE") Object.assign(data, { seats: null });
  }

  const existing = listingId
    ? await prisma.listing.findFirst({ where: { id: listingId, ownerId: user.id } })
    : null;
  if (listingId && !existing) return { error: "Listing not found." };

  const files = newFiles(formData);
  const fileError = validateImages(files);
  if (fileError) return { error: fileError };

  const previous = existing ? parseImages(existing.images) : [];
  const keep = formData.getAll("keepImages").map(String).filter((n) => previous.includes(n));
  if (keep.length + files.length > MAX_IMAGES) return { error: `You can upload up to ${MAX_IMAGES} photos.` };
  if (keep.length + files.length === 0) return { error: "Add at least one photo." };

  const wantsPublish = formData.get("intent") === "publish";
  if (wantsPublish && !user.profileComplete) {
    return { error: "Complete your profile (address, place, city, PIN) before publishing." };
  }

  let status = wantsPublish ? "PUBLISHED" : "DRAFT";
  if (existing?.status === "BLOCKED") status = "BLOCKED";

  let saved: string[] = [];
  try {
    saved = await saveImages(files);
    const images = JSON.stringify([...keep, ...saved]);
    if (existing) {
      await prisma.listing.update({ where: { id: existing.id }, data: { ...data, images, status } });
      await deleteImages(previous.filter((p) => !keep.includes(p)));
    } else {
      await prisma.listing.create({
        data: { ...data, images, status, ownerId: user.id, code: await generateListingCode() },
      });
    }
  } catch (err) {
    console.error("saveListing failed:", err);
    await deleteImages(saved).catch(() => {});
    return { error: "We couldn’t save your listing right now. Please try again in a moment." };
  }

  revalidatePath("/", "layout");
  redirect(`/owner/listings?saved=${status.toLowerCase()}`);
}

export async function setListingPublished(listingId: string, publish: boolean) {
  const user = await requireUser(["OWNER"]);
  const listing = await prisma.listing.findFirst({ where: { id: listingId, ownerId: user.id } });
  if (!listing || listing.status === "BLOCKED") return;
  if (publish && !user.profileComplete) redirect("/owner/profile?needed=1");
  await prisma.listing.update({ where: { id: listing.id }, data: { status: publish ? "PUBLISHED" : "DRAFT" } });
  revalidatePath("/", "layout");
}

export async function deleteListing(listingId: string) {
  const user = await requireUser(["OWNER"]);
  const listing = await prisma.listing.findFirst({ where: { id: listingId, ownerId: user.id } });
  if (!listing) return;
  await prisma.listing.delete({ where: { id: listing.id } });
  await deleteImages(parseImages(listing.images));
  revalidatePath("/", "layout");
}
