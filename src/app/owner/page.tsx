import Link from "next/link";
import { ArrowRight, PlusCircle } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { EmptyState, PageHeader, StatCard, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Owner dashboard" };

export default async function OwnerHome() {
  const user = await requireUser(["OWNER"]);
  const [listings, enquiries] = await Promise.all([
    prisma.listing.findMany({ where: { ownerId: user.id }, select: { status: true, views: true, purpose: true } }),
    prisma.enquiry.findMany({
      where: { ownerId: user.id },
      orderBy: { createdAt: "desc" },
      take: 5,
      include: { renter: { select: { name: true, memberId: true, city: true } }, listing: { select: { title: true } } },
    }),
  ]);
  const live = listings.filter((l) => l.status === "PUBLISHED").length;
  const views = listings.reduce((s, l) => s + l.views, 0);
  const totalEnq = await prisma.enquiry.count({ where: { ownerId: user.id } });

  return (
    <>
      <PageHeader
        eyebrow={`Owner · ${user.memberId}`}
        title={`Hello, ${user.name.split(" ")[0]}`}
        desc="Here’s how your listings are performing."
        action={
          <Link href="/owner/listings/new" className="btn-gold">
            <PlusCircle className="size-4" /> Add listing
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard dark label="Live listings" value={live} hint={`${listings.filter((l) => l.purpose === "RENT").length} for rent · ${listings.filter((l) => l.purpose === "SALE").length} for sale`} />
        <StatCard label="Total views" value={views.toLocaleString("en-IN")} />
        <StatCard label="Enquiries" value={totalEnq} />
        <StatCard label="Drafts" value={listings.filter((l) => l.status === "DRAFT").length} />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold">Latest enquiries</h2>
        <Link href="/owner/enquiries" className="flex items-center gap-1 text-sm font-semibold text-gold-dark">
          View all <ArrowRight className="size-4" />
        </Link>
      </div>
      <div className="mt-4">
        {enquiries.length ? (
          <div className="card divide-y divide-line">
            {enquiries.map((e) => (
              <div key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="font-semibold">{e.renter.name} <span className="text-xs font-normal text-muted">· {e.renter.memberId}</span></p>
                  <p className="text-sm text-muted">Interested in {e.listing.title} · {formatDate(e.createdAt)}</p>
                </div>
                <StatusBadge status={e.status} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No enquiries yet"
            desc="When registered customers send a rental request or purchase enquiry, they’ll appear here with their contact details."
          />
        )}
      </div>
    </>
  );
}
