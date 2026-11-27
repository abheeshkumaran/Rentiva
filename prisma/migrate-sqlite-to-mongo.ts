/**
 * One-off: copy all data from the old SQLite database into MongoDB.
 *   npm run db:migrate-from-sqlite
 * Safe to re-run: every row is upserted by its original id.
 */
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const SQLITE_FILE = process.env.SQLITE_FILE ?? path.join("prisma", "sqlite-backup", "dev.db");

type Row = Record<string, unknown>;
const prisma = new PrismaClient();
const db = new DatabaseSync(SQLITE_FILE, { readOnly: true });
const all = (table: string) => db.prepare(`SELECT * FROM "${table}"`).all() as Row[];

const date = (v: unknown) => (v === null || v === undefined ? null : new Date(typeof v === "string" && /^\d+$/.test(v) ? Number(v) : (v as string | number)));
const bool = (v: unknown) => v === 1 || v === true || v === "1" || v === "true";
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const str = (v: unknown) => (v === null || v === undefined ? null : String(v));

async function main() {
  console.log(`Reading ${SQLITE_FILE}`);

  const users = all("User");
  for (const u of users) {
    const data = {
      memberId: String(u.memberId),
      role: String(u.role),
      status: String(u.status),
      name: String(u.name),
      email: String(u.email),
      mobile: String(u.mobile),
      passwordHash: String(u.passwordHash),
      whatsapp: str(u.whatsapp),
      address: str(u.address),
      place: str(u.place),
      city: str(u.city),
      state: str(u.state),
      pincode: str(u.pincode),
      bio: str(u.bio),
      profileComplete: bool(u.profileComplete),
      createdAt: date(u.createdAt)!,
      updatedAt: date(u.updatedAt)!,
    };
    await prisma.user.upsert({ where: { id: String(u.id) }, update: data, create: { id: String(u.id), ...data } });
  }
  console.log(`✔ users: ${users.length}`);

  const listings = all("Listing");
  for (const l of listings) {
    const data = {
      code: String(l.code),
      ownerId: String(l.ownerId),
      purpose: String(l.purpose ?? "RENT"),
      category: String(l.category),
      title: String(l.title),
      vehicleNumber: String(l.vehicleNumber),
      price: Number(l.price),
      rentalType: str(l.rentalType),
      cautionDeposit: Number(l.cautionDeposit ?? 0),
      negotiable: bool(l.negotiable),
      city: String(l.city),
      place: String(l.place),
      description: str(l.description),
      images: String(l.images ?? "[]"),
      brand: str(l.brand),
      model: str(l.model),
      year: num(l.year),
      fuelType: str(l.fuelType),
      transmission: str(l.transmission),
      seats: num(l.seats),
      kmDriven: num(l.kmDriven),
      ownerCount: num(l.ownerCount),
      areaSqft: num(l.areaSqft),
      plotUse: str(l.plotUse),
      status: String(l.status),
      featured: bool(l.featured),
      views: Number(l.views ?? 0),
      createdAt: date(l.createdAt)!,
      updatedAt: date(l.updatedAt)!,
    };
    await prisma.listing.upsert({ where: { id: String(l.id) }, update: data, create: { id: String(l.id), ...data } });
  }
  console.log(`✔ listings: ${listings.length}`);

  const enquiries = all("Enquiry");
  for (const e of enquiries) {
    const data = {
      listingId: String(e.listingId),
      renterId: String(e.renterId),
      ownerId: String(e.ownerId),
      message: str(e.message),
      startDate: date(e.startDate),
      status: String(e.status),
      createdAt: date(e.createdAt)!,
      updatedAt: date(e.updatedAt)!,
    };
    await prisma.enquiry.upsert({ where: { id: String(e.id) }, update: data, create: { id: String(e.id), ...data } });
  }
  console.log(`✔ enquiries: ${enquiries.length}`);

  const settings = all("SiteSetting");
  for (const s of settings) {
    const data = {
      phone: String(s.phone ?? ""),
      whatsapp: String(s.whatsapp ?? ""),
      email: String(s.email ?? ""),
      address: String(s.address ?? ""),
      facebook: String(s.facebook ?? ""),
      instagram: String(s.instagram ?? ""),
      twitter: String(s.twitter ?? ""),
      youtube: String(s.youtube ?? ""),
      linkedin: String(s.linkedin ?? ""),
    };
    await prisma.siteSetting.upsert({ where: { id: Number(s.id) }, update: data, create: { id: Number(s.id), ...data } });
  }
  console.log(`✔ site settings: ${settings.length}`);

  console.log("\nIn MongoDB now:", {
    users: await prisma.user.count(),
    listings: await prisma.listing.count(),
    enquiries: await prisma.enquiry.count(),
    siteSettings: await prisma.siteSetting.count(),
  });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    db.close();
    await prisma.$disconnect();
  });
