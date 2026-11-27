/**
 * Creates the super admin account (from ADMIN_EMAIL / ADMIN_PASSWORD in .env).
 * Run with `--demo` to also add a demo owner, a demo renter and sample listings.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "admin@rendino.local").toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "Admin@12345";

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      memberId: "ADM-000001",
      role: "SUPER_ADMIN",
      name: "Super Admin",
      email,
      mobile: "9000000000",
      passwordHash: await bcrypt.hash(password, 10),
      address: "Head office",
      place: "HQ",
      city: "Kochi",
      state: "Kerala",
      pincode: "682001",
      profileComplete: true,
    },
  });
  console.log(`✔ Super admin ready: ${email}`);

  await prisma.siteSetting.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, phone: "8590689002", whatsapp: "8590689002", email: "rendino@gmail.com" },
  });
  console.log("✔ Site contact settings ready");

  if (!process.argv.includes("--demo")) return;

  const demoPass = await bcrypt.hash("Demo@12345", 10);
  const owner = await prisma.user.upsert({
    where: { email: "owner@demo.local" },
    update: {},
    create: {
      memberId: "OWN-100001",
      role: "OWNER",
      name: "Demo Owner",
      email: "owner@demo.local",
      mobile: "9800000001",
      whatsapp: "9800000001",
      passwordHash: demoPass,
      address: "12 Marine Drive",
      place: "Ernakulam",
      city: "Kochi",
      state: "Kerala",
      pincode: "682011",
      profileComplete: true,
    },
  });
  await prisma.user.upsert({
    where: { email: "renter@demo.local" },
    update: {},
    create: {
      memberId: "RNT-100001",
      role: "RENTER",
      name: "Demo Renter",
      email: "renter@demo.local",
      mobile: "9800000002",
      passwordHash: demoPass,
      address: "45 MG Road",
      place: "Kakkanad",
      city: "Kochi",
      state: "Kerala",
      pincode: "682030",
      profileComplete: true,
    },
  });

  const samples = [
    { code: "LST-10001", category: "CAR", title: "Hyundai Creta SX Automatic", vehicleNumber: "KL 07 CD 4521", purpose: "RENT", rentalType: "DAILY", price: 2800, cautionDeposit: 10000, brand: "Hyundai", model: "Creta SX", year: 2023, fuelType: "Petrol", transmission: "Automatic", seats: 5, featured: true },
    { code: "LST-10002", category: "CAR", title: "Maruti Swift VXI", vehicleNumber: "KL 39 AB 1180", purpose: "RENT", rentalType: "WEEKLY", price: 11000, cautionDeposit: 8000, brand: "Maruti Suzuki", model: "Swift VXI", year: 2022, fuelType: "Petrol", transmission: "Manual", seats: 5 },
    { code: "LST-10003", category: "BIKE", title: "Royal Enfield Classic 350", vehicleNumber: "KL 07 BX 9923", purpose: "RENT", rentalType: "DAILY", price: 900, cautionDeposit: 3000, brand: "Royal Enfield", model: "Classic 350", year: 2023, fuelType: "Petrol", featured: true },
    { code: "LST-10004", category: "BIKE", title: "Honda Activa 6G", vehicleNumber: "KL 41 F 2290", purpose: "RENT", rentalType: "MONTHLY", price: 4500, cautionDeposit: 2000, brand: "Honda", model: "Activa 6G", year: 2022, fuelType: "Petrol" },
    { code: "LST-10005", category: "PLOT", title: "15 cent commercial plot near NH bypass", vehicleNumber: "SY-142/3", purpose: "RENT", rentalType: "MONTHLY", price: 25000, cautionDeposit: 50000, areaSqft: 6534, plotUse: "Commercial" },
    { code: "LST-10006", category: "PLOT", title: "Open ground for events & parking", vehicleNumber: "SY-88/1A", purpose: "RENT", rentalType: "DAILY", price: 7000, cautionDeposit: 15000, areaSqft: 20000, plotUse: "Events" },
    { code: "LST-10007", category: "CAR", title: "Toyota Innova Crysta 2.4 VX", vehicleNumber: "KL 07 CM 3344", purpose: "SALE", price: 1850000, negotiable: true, brand: "Toyota", model: "Innova Crysta VX", year: 2021, fuelType: "Diesel", transmission: "Manual", seats: 7, kmDriven: 48000, ownerCount: 1, featured: true },
    { code: "LST-10008", category: "BIKE", title: "Yamaha R15 V4 — single owner", vehicleNumber: "KL 43 K 5512", purpose: "SALE", price: 155000, negotiable: true, brand: "Yamaha", model: "R15 V4", year: 2022, fuelType: "Petrol", kmDriven: 12500, ownerCount: 1 },
    { code: "LST-10009", category: "PLOT", title: "8 cent residential plot, road frontage", vehicleNumber: "SY-210/4B", purpose: "SALE", price: 3200000, negotiable: false, areaSqft: 3485, plotUse: "Residential" },
  ];
  for (const s of samples) {
    await prisma.listing.upsert({
      where: { code: s.code },
      update: {},
      create: {
        ...s,
        ownerId: owner.id,
        city: "Kochi",
        place: "Ernakulam",
        status: "PUBLISHED",
        description: "Well maintained and ready to go. Original ID proof required at handover. Contact for availability.",
      },
    });
  }
  console.log("✔ Demo data ready: owner@demo.local / renter@demo.local (password Demo@12345)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
