import Link from "next/link";
import { Eye, EyeOff, Inbox, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { deleteListing, setListingPublished } from "@/app/actions/listings";
import { formatINR, parseImages, priceText, purposeLabel } from "@/lib/format";
import { ListingImage } from "@/components/ListingImage";
import { ConfirmButton } from "@/components/ConfirmButton";
import { EmptyState, PageHeader, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "My listings" };

export default async function OwnerListings({ searchParams }: PageProps<"/owner/listings">) {
  const user = await requireUser(["OWNER"]);
  const { saved } = await searchParams;
  const listings = await prisma.listing.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { enquiries: true } } },
  });

  return (
    <>
      <PageHeader
        eyebrow="Inventory"
        title="My listings"
        action={
          <Link href="/owner/listings/new" className="btn-gold">
            <PlusCircle className="size-4" /> Add listing
          </Link>
        }
      />
      {saved && (
        <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm text-emerald-800">
          {saved === "published" ? "Your listing is live and visible to everyone." : saved === "blocked" ? "Saved. This listing is blocked by the admin." : "Saved as draft."}
        </div>
      )}
      {listings.length ? (
        <div className="space-y-4">
          {listings.map((l) => {
            const img = parseImages(l.images)[0];
            return (
              <div key={l.id} className="card flex flex-col gap-5 p-4 sm:flex-row sm:items-center">
                <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-2xl sm:w-40">
                  <ListingImage file={img} category={l.category} alt={l.title} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={l.status} />
                    <span className={`badge ${l.purpose === "SALE" ? "bg-ink text-gold-light" : "bg-sand text-ink"}`}>{purposeLabel(l.purpose)}</span>
                    <span className="text-xs text-muted">{l.code} · {l.vehicleNumber}</span>
                  </div>
                  <Link href={`/listings/${l.id}`} className="mt-1.5 block truncate font-display text-xl font-semibold hover:underline">
                    {l.title}
                  </Link>
                  <p className="text-sm text-muted">
                    {priceText(l)}{l.purpose === "RENT" ? ` · Deposit ${formatINR(l.cautionDeposit)}` : l.negotiable ? " · Negotiable" : ""} · {l.city}
                  </p>
                  <p className="mt-2 flex gap-4 text-xs text-muted">
                    <span className="flex items-center gap-1"><Eye className="size-3.5" /> {l.views} views</span>
                    <span className="flex items-center gap-1"><Inbox className="size-3.5" /> {l._count.enquiries} enquiries</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {l.status !== "BLOCKED" && (
                    <form action={setListingPublished.bind(null, l.id, l.status !== "PUBLISHED")}>
                      <button className={l.status === "PUBLISHED" ? "btn-outline btn-sm" : "btn-gold btn-sm"}>
                        {l.status === "PUBLISHED" ? <><EyeOff className="size-3.5" /> Unpublish</> : <><Eye className="size-3.5" /> Publish</>}
                      </button>
                    </form>
                  )}
                  <Link href={`/owner/listings/${l.id}/edit`} className="btn-outline btn-sm">
                    <Pencil className="size-3.5" /> Edit
                  </Link>
                  <ConfirmButton action={deleteListing.bind(null, l.id)} message="Delete this listing permanently?" className="btn-danger btn-sm">
                    <Trash2 className="size-3.5" /> Delete
                  </ConfirmButton>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          title="No listings yet"
          desc="Rent out or sell your car, bike or plot. Add photos, vehicle number and your price."
          action={<Link href="/owner/listings/new" className="btn-gold">Add your first listing</Link>}
        />
      )}
    </>
  );
}
