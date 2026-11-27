import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { renterRequests } from "@/lib/queries";
import { RequestList } from "@/components/panel/RequestList";
import { EmptyState, PageHeader } from "@/components/panel/PanelShell";

export const metadata = { title: "My requests" };

export default async function RenterRequests() {
  const user = await requireUser(["RENTER"]);
  const requests = await renterRequests(user.id);
  return (
    <>
      <PageHeader eyebrow="Requests" title="My requests" desc="Rental requests and purchase enquiries you’ve sent, with owners’ direct contact details." />
      {requests.length ? (
        <RequestList requests={requests} />
      ) : (
        <EmptyState title="No requests yet" action={<Link href="/explore" className="btn-dark">Explore listings</Link>} />
      )}
    </>
  );
}
