"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { isProfileComplete } from "@/lib/ids";
import type { FormState } from "./auth";

const opt = z.string().trim().optional().transform((v) => (v ? v : null));

const profileSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.email("Enter a valid email address.").transform((e) => e.toLowerCase()),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  whatsapp: opt,
  address: z.string().trim().min(5, "Enter your full address."),
  place: z.string().trim().min(2, "Enter your place / locality."),
  city: z.string().trim().min(2, "Enter your city."),
  state: z.string().trim().min(2, "Enter your state."),
  pincode: z.string().trim().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code."),
  bio: opt,
});

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser(["OWNER", "RENTER", "SUPER_ADMIN"]);
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const data = parsed.data;

  const clash = await prisma.user.findFirst({
    where: { id: { not: user.id }, OR: [{ email: data.email }, { mobile: data.mobile }] },
  });
  if (clash) return { error: clash.email === data.email ? "That email is used by another account." : "That mobile number is used by another account." };

  await prisma.user.update({
    where: { id: user.id },
    data: { ...data, profileComplete: isProfileComplete(data) },
  });
  revalidatePath("/", "layout");
  return { success: "Profile saved." };
}

const passwordSchema = z.object({
  current: z.string().min(1, "Enter your current password."),
  next: z.string().min(8, "New password must be at least 8 characters."),
});

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = passwordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  if (!(await bcrypt.compare(parsed.data.current, user.passwordHash))) return { error: "Current password is incorrect." };
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(parsed.data.next, 10) } });
  return { success: "Password updated." };
}
