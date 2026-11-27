"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { FormState } from "./auth";

export async function sendEnquiry(listingId: string, _prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["RENTER"]);
  if (!user.profileComplete) return { error: "Complete your profile before contacting owners." };

  const listing = await prisma.listing.findFirst({
    where: { id: listingId, status: "PUBLISHED", owner: { status: "ACTIVE" } },
  });
  if (!listing) return { error: "This listing is no longer available." };

  const message = String(formData.get("message") ?? "").trim().slice(0, 1000) || null;
  const startRaw = String(formData.get("startDate") ?? "");
  const startDate = startRaw ? new Date(startRaw) : null;

  await prisma.enquiry.upsert({
    where: { listingId_renterId: { listingId, renterId: user.id } },
    create: { listingId, renterId: user.id, ownerId: listing.ownerId, message, startDate },
    update: { message, startDate, status: "NEW" },
  });

  revalidatePath(`/listings/${listingId}`);
  revalidatePath("/renter", "layout");
  revalidatePath("/owner", "layout");
  return { success: "Request sent. The owner can now see your contact details and will reach out." };
}

export async function setEnquiryStatus(enquiryId: string, formData: FormData) {
  const user = await requireUser(["OWNER"]);
  const status = String(formData.get("status"));
  if (!["NEW", "CONTACTED", "CLOSED"].includes(status)) return;
  await prisma.enquiry.updateMany({ where: { id: enquiryId, ownerId: user.id }, data: { status } });
  revalidatePath("/owner", "layout");
  revalidatePath("/renter", "layout");
}

export async function withdrawEnquiry(enquiryId: string) {
  const user = await requireUser(["RENTER"]);
  await prisma.enquiry.deleteMany({ where: { id: enquiryId, renterId: user.id } });
  revalidatePath("/renter", "layout");
  revalidatePath("/owner", "layout");
}
