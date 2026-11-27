"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { parseImages } from "@/lib/format";
import { deleteImages } from "@/lib/uploads";

export async function setUserStatus(userId: string, status: "ACTIVE" | "SUSPENDED") {
  const admin = await requireUser(["SUPER_ADMIN"]);
  if (userId === admin.id) return;
  await prisma.user.updateMany({ where: { id: userId, role: { not: "SUPER_ADMIN" } }, data: { status } });
  revalidatePath("/", "layout");
}

export async function setListingStatus(listingId: string, status: "PUBLISHED" | "DRAFT" | "BLOCKED") {
  await requireUser(["SUPER_ADMIN"]);
  await prisma.listing.update({ where: { id: listingId }, data: { status } });
  revalidatePath("/", "layout");
}

export async function toggleFeatured(listingId: string) {
  await requireUser(["SUPER_ADMIN"]);
  const l = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!l) return;
  await prisma.listing.update({ where: { id: listingId }, data: { featured: !l.featured } });
  revalidatePath("/", "layout");
}

export async function adminDeleteListing(listingId: string) {
  await requireUser(["SUPER_ADMIN"]);
  const l = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!l) return;
  await prisma.listing.delete({ where: { id: listingId } });
  await deleteImages(parseImages(l.images));
  revalidatePath("/", "layout");
}
