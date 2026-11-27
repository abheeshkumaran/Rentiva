import { prisma } from "./db";

export function renterRequests(renterId: string, take?: number) {
  return prisma.enquiry.findMany({
    where: { renterId },
    orderBy: { createdAt: "desc" },
    take,
    select: {
      id: true,
      status: true,
      createdAt: true,
      listing: {
        select: { id: true, title: true, code: true, category: true, images: true, purpose: true, price: true, rentalType: true, vehicleNumber: true },
      },
      owner: { select: { name: true, memberId: true, mobile: true, whatsapp: true, email: true, place: true, city: true } },
    },
  });
}
