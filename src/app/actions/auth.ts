"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { createSession, destroySession } from "@/lib/auth";
import { generateMemberId } from "@/lib/ids";
import { dashboardPath } from "@/lib/constants";

export type FormState = { error?: string; success?: string } | undefined;

const registerSchema = z.object({
  role: z.enum(["OWNER", "RENTER"], { message: "Choose how you want to use Rentiva." }),
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.email("Enter a valid email address.").transform((e) => e.toLowerCase()),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number."),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function register(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const { role, name, email, mobile, password } = parsed.data;

  const existing = await prisma.user.findFirst({ where: { OR: [{ email }, { mobile }] } });
  if (existing) {
    return { error: existing.email === email ? "This email is already registered." : "This mobile number is already registered." };
  }

  const user = await prisma.user.create({
    data: {
      role,
      name,
      email,
      mobile,
      whatsapp: mobile,
      memberId: await generateMemberId(role),
      passwordHash: await bcrypt.hash(password, 10),
    },
  });

  await createSession(user.id, user.role);
  redirect(`${dashboardPath(user.role)}/profile?welcome=1`);
}

const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email, mobile or member ID."),
  password: z.string().min(1, "Enter your password."),
});

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]!.message };
  const { identifier, password } = parsed.data;

  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: identifier.toLowerCase() }, { mobile: identifier }, { memberId: identifier.toUpperCase() }],
    },
  });

  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return { error: "Incorrect login details. Please try again." };
  }
  if (user.status !== "ACTIVE") {
    return { error: "Your account has been suspended. Please contact support." };
  }

  await createSession(user.id, user.role);
  const next = formData.get("next");
  redirect(typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : dashboardPath(user.role));
}

export async function logout() {
  await destroySession();
  redirect("/");
}
