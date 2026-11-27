import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Enquiries" };

export default async function AdminEnquiries() {
  await requireUser(["SUPER_ADMIN"]);
  const enquiries = await prisma.enquiry.findMany({
    orderBy: { createdAt: "desc" },
    take: 300,
    include: {
      renter: { select: { name: true, memberId: true } },
      owner: { select: { name: true, memberId: true } },
      listing: { select: { id: true, title: true, code: true } },
    },
  });

  return (
    <>
      <PageHeader eyebrow="Activity" title="All enquiries" desc="Every connection between renters and owners." />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-line text-xs tracking-wider text-muted uppercase">
            <tr>
              <th className="px-5 py-3.5">Date</th>
              <th className="px-5 py-3.5">Listing</th>
              <th className="px-5 py-3.5">Renter</th>
              <th className="px-5 py-3.5">Owner</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {enquiries.map((e) => (
              <tr key={e.id}>
                <td className="px-5 py-4 text-muted">{formatDate(e.createdAt)}</td>
                <td className="px-5 py-4">
                  <Link href={`/listings/${e.listing.id}`} className="font-semibold hover:underline">{e.listing.title}</Link>
                  <p className="text-xs text-muted">{e.listing.code}</p>
                </td>
                <td className="px-5 py-4">{e.renter.name}<p className="text-xs text-muted">{e.renter.memberId}</p></td>
                <td className="px-5 py-4">{e.owner.name}<p className="text-xs text-muted">{e.owner.memberId}</p></td>
                <td className="px-5 py-4"><StatusBadge status={e.status} /></td>
              </tr>
            ))}
            {!enquiries.length && (
              <tr><td colSpan={5} className="px-5 py-10 text-center text-muted">No enquiries yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
