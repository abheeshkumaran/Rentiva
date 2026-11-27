import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { parseImages } from "@/lib/format";
import { ListingForm } from "@/components/ListingForm";
import { PageHeader, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Edit listing" };

export default async function EditListing({ params }: PageProps<"/owner/listings/[id]/edit">) {
  const user = await requireUser(["OWNER"]);
  const { id } = await params;
  const l = await prisma.listing.findFirst({ where: { id, ownerId: user.id } });
  if (!l) notFound();

  return (
    <>
      <PageHeader eyebrow={l.code} title="Edit listing" action={<StatusBadge status={l.status} />} />
      {l.status === "BLOCKED" && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-3 text-sm text-red-700">
          This listing was blocked by the administrator and is hidden from the public.
        </div>
      )}
      <ListingForm
        listing={{
          id: l.id,
          purpose: l.purpose,
          category: l.category,
          title: l.title,
          vehicleNumber: l.vehicleNumber,
          rentalType: l.rentalType,
          price: l.price,
          cautionDeposit: l.cautionDeposit,
          negotiable: l.negotiable,
          kmDriven: l.kmDriven,
          ownerCount: l.ownerCount,
          city: l.city,
          place: l.place,
          description: l.description,
          brand: l.brand,
          model: l.model,
          year: l.year,
          fuelType: l.fuelType,
          transmission: l.transmission,
          seats: l.seats,
          areaSqft: l.areaSqft,
          plotUse: l.plotUse,
          images: parseImages(l.images),
          status: l.status,
        }}
      />
    </>
  );
}
