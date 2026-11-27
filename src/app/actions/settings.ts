"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import type { FormState } from "./auth";

const url = z
  .string()
  .trim()
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Social links must start with http:// or https://");

const schema = z.object({
  phone: z.string().trim().refine((v) => v === "" || /^\d{10}$/.test(v), "Phone must be a 10-digit number."),
  whatsapp: z.string().trim().refine((v) => v === "" || /^\d{10,13}$/.test(v), "WhatsApp must be 10–13 digits."),
  email: z.string().trim().refine((v) => v === "" || z.email().safeParse(v).success, "Enter a valid email."),
  address: z.string().trim().max(500),
  facebook: url,
  instagram: url,
  twitter: url,
  youtube: url,
  linkedin: url,
});

export async function updateSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireUser(["SUPER_ADMIN"]);
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  await prisma.siteSetting.upsert({ where: { id: 1 }, update: parsed.data, create: { id: 1, ...parsed.data } });
  revalidatePath("/", "layout");
  return { success: "Contact details updated. They now appear across the site." };
}
