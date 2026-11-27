import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Ban, CheckCircle2, Sparkles, Trash2 } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { adminDeleteListing, setListingStatus, toggleFeatured } from "@/app/actions/admin";
import { CATEGORIES } from "@/lib/constants";
import { categoryLabel, parseImages, priceText, purposeLabel } from "@/lib/format";
import { ListingImage } from "@/components/ListingImage";
import { ConfirmButton } from "@/components/ConfirmButton";
import { PageHeader, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Listings" };

export default async function AdminListings({ searchParams }: PageProps<"/admin/listings">) {
  await requireUser(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const status = typeof sp.status === "string" ? sp.status : "";
  const category = typeof sp.category === "string" ? sp.category : "";
  const purpose = typeof sp.purpose === "string" ? sp.purpose : "";

  const where: Prisma.ListingWhereInput = {};
  if (["DRAFT", "PUBLISHED", "BLOCKED"].includes(status)) where.status = status;
  if (CATEGORIES.some((c) => c.value === category)) where.category = category;
  if (purpose === "RENT" || purpose === "SALE") where.purpose = purpose;
  if (q) where.OR = [{ title: { contains: q, mode: "insensitive" } }, { code: { contains: q.toUpperCase(), mode: "insensitive" } }, { vehicleNumber: { contains: q.toUpperCase(), mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }];

  const listings = await prisma.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { owner: { select: { name: true, memberId: true, mobile: true } }, _count: { select: { enquiries: true } } },
  });

  return (
    <>
      <PageHeader eyebrow="Moderation" title="Listings" desc={`${listings.length} shown`} />
      <form className="card mb-6 flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder="Search title, code, vehicle number, city…" className="input min-w-60 flex-1" />
        <select name="category" defaultValue={category} className="input w-auto">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.plural}</option>)}
        </select>
        <select name="purpose" defaultValue={purpose} className="input w-auto">
          <option value="">Rent & sale</option>
          <option value="RENT">For rent</option>
          <option value="SALE">For sale</option>
        </select>
        <select name="status" defaultValue={status} className="input w-auto">
          <option value="">All statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="BLOCKED">Blocked</option>
        </select>
        <button className="btn-dark">Filter</button>
      </form>

      <div className="space-y-3">
        {listings.map((l) => (
          <div key={l.id} className="card flex flex-col gap-4 p-4 md:flex-row md:items-center">
            <div className="aspect-[4/3] w-full shrink-0 overflow-hidden rounded-xl md:w-32">
              <ListingImage file={parseImages(l.images)[0]} category={l.category} alt={l.title} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={l.status} />
                {l.featured && <span className="badge bg-ink text-gold-light"><Sparkles className="size-3" /> Featured</span>}
                <span className="text-xs text-muted">{l.code} · {purposeLabel(l.purpose)} · {categoryLabel(l.category)} · {l.vehicleNumber}</span>
              </div>
              <Link href={`/listings/${l.id}`} className="mt-1 block truncate font-semibold hover:underline">{l.title}</Link>
              <p className="text-xs text-muted">
                {priceText(l)} · {l.city} · {l.views} views · {l._count.enquiries} enquiries
              </p>
              <p className="text-xs text-muted">Owner: {l.owner.name} ({l.owner.memberId}) · +91 {l.owner.mobile}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <form action={toggleFeatured.bind(null, l.id)}>
                <button className="btn-outline btn-sm"><Sparkles className="size-3.5" /> {l.featured ? "Unfeature" : "Feature"}</button>
              </form>
              {l.status === "BLOCKED" ? (
                <form action={setListingStatus.bind(null, l.id, "PUBLISHED")}>
                  <button className="btn-outline btn-sm"><CheckCircle2 className="size-3.5" /> Unblock</button>
                </form>
              ) : (
                <form action={setListingStatus.bind(null, l.id, "BLOCKED")}>
                  <button className="btn-danger btn-sm"><Ban className="size-3.5" /> Block</button>
                </form>
              )}
              <ConfirmButton action={adminDeleteListing.bind(null, l.id)} message="Permanently delete this listing?" className="btn-danger btn-sm">
                <Trash2 className="size-3.5" />
              </ConfirmButton>
            </div>
          </div>
        ))}
        {!listings.length && <p className="card p-10 text-center text-muted">No listings match.</p>}
      </div>
    </>
  );
}
