import { randomInt } from "node:crypto";
import { prisma } from "./db";

const PREFIX: Record<string, string> = { SUPER_ADMIN: "ADM", OWNER: "OWN", RENTER: "RNT" };

export async function generateMemberId(role: string) {
  const prefix = PREFIX[role] ?? "USR";
  for (;;) {
    const id = `${prefix}-${randomInt(100000, 999999)}`;
    if (!(await prisma.user.findUnique({ where: { memberId: id } }))) return id;
  }
}

export async function generateListingCode() {
  for (;;) {
    const code = `LST-${randomInt(10000, 99999)}`;
    if (!(await prisma.listing.findUnique({ where: { code } }))) return code;
  }
}

export function isProfileComplete(u: {
  name?: string | null;
  email?: string | null;
  mobile?: string | null;
  address?: string | null;
  place?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
}) {
  return [u.name, u.email, u.mobile, u.address, u.place, u.city, u.state, u.pincode].every(
    (v) => typeof v === "string" && v.trim().length > 0,
  );
}
