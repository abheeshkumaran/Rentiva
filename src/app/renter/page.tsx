import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { renterRequests } from "@/lib/queries";
import { ListingCard } from "@/components/ListingCard";
import { RequestList } from "@/components/panel/RequestList";
import { EmptyState, PageHeader, StatCard } from "@/components/panel/PanelShell";

export const metadata = { title: "My dashboard" };

export default async function RenterHome() {
  const user = await requireUser(["RENTER"]);
  const [requests, total, contacted, nearby] = await Promise.all([
    renterRequests(user.id, 3),
    prisma.enquiry.count({ where: { renterId: user.id } }),
    prisma.enquiry.count({ where: { renterId: user.id, status: "CONTACTED" } }),
    prisma.listing.findMany({
      where: { status: "PUBLISHED", owner: { status: "ACTIVE" }, ...(user.city ? { city: { contains: user.city, mode: "insensitive" } } : {}) },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
  ]);

  return (
    <>
      <PageHeader
        eyebrow={`Customer · ${user.memberId}`}
        title={`Hello, ${user.name.split(" ")[0]}`}
        desc="Rent or buy your next vehicle or plot, direct from owners."
        action={<Link href="/explore" className="btn-gold"><Search className="size-4" /> Rent or buy</Link>}
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard dark label="Member ID" value={<span className="font-mono text-3xl">{user.memberId}</span>} hint={user.profileComplete ? "Owner details unlocked" : "Complete profile to unlock owner details"} />
        <StatCard label="Requests sent" value={total} />
        <StatCard label="Owners responded" value={contacted} />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="font-display text-2xl font-semibold">Recent requests</h2>
        <Link href="/renter/requests" className="flex items-center gap-1 text-sm font-semibold text-gold-dark">View all <ArrowRight className="size-4" /></Link>
      </div>
      <div className="mt-4">
        {requests.length ? (
          <RequestList requests={requests} />
        ) : (
          <EmptyState title="No requests yet" desc="Open any listing and send a rental request or purchase enquiry. The owner will get your contact details." action={<Link href="/explore" className="btn-dark">Explore listings</Link>} />
        )}
      </div>

      {nearby.length > 0 && (
        <>
          <h2 className="mt-12 font-display text-2xl font-semibold">{user.city ? `Available in ${user.city}` : "Recommended for you"}</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        </>
      )}
    </>
  );
}
