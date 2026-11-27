import Link from "next/link";
import { MapPin, Phone, Mail, Calendar } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { setEnquiryStatus } from "@/app/actions/enquiries";
import { formatDate, initials, purposeLabel } from "@/lib/format";
import { APP_NAME } from "@/lib/constants";
import { ContactButtons } from "@/components/ContactButtons";
import { EmptyState, PageHeader, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Enquiries" };

export default async function OwnerEnquiries() {
  const user = await requireUser(["OWNER"]);
  const enquiries = await prisma.enquiry.findMany({
    where: { ownerId: user.id },
    orderBy: [{ status: "desc" }, { createdAt: "desc" }],
    include: {
      renter: { select: { name: true, memberId: true, mobile: true, whatsapp: true, email: true, place: true, city: true } },
      listing: { select: { id: true, title: true, code: true, purpose: true } },
    },
  });

  return (
    <>
      <PageHeader eyebrow="Leads" title="Enquiries" desc="Registered customers interested in renting or buying your listings. Reach out directly." />
      {enquiries.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {enquiries.map((e) => (
            <div key={e.id} className="card flex flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 place-items-center rounded-2xl bg-ink font-bold text-gold-light">{initials(e.renter.name)}</span>
                  <div>
                    <p className="font-semibold">{e.renter.name}</p>
                    <p className="text-xs text-muted">{e.renter.memberId} · {formatDate(e.createdAt)}</p>
                  </div>
                </div>
                <StatusBadge status={e.status} />
              </div>
              <Link href={`/listings/${e.listing.id}`} className="mt-4 rounded-xl bg-cream px-4 py-2.5 text-sm font-semibold hover:bg-sand">
                {e.listing.title} <span className="font-normal text-muted">· {purposeLabel(e.listing.purpose)} · {e.listing.code}</span>
              </Link>
              <div className="mt-4 space-y-1.5 text-sm">
                <p className="flex items-center gap-2"><Phone className="size-3.5 text-gold-dark" /> +91 {e.renter.mobile}</p>
                <p className="flex items-center gap-2"><Mail className="size-3.5 text-gold-dark" /> {e.renter.email}</p>
                {e.renter.city && <p className="flex items-center gap-2"><MapPin className="size-3.5 text-gold-dark" /> {[e.renter.place, e.renter.city].filter(Boolean).join(", ")}</p>}
                {e.startDate && <p className="flex items-center gap-2"><Calendar className="size-3.5 text-gold-dark" /> {e.listing.purpose === "SALE" ? "Wants to see it on" : "Needed from"} {formatDate(e.startDate)}</p>}
              </div>
              {e.message && <p className="mt-4 rounded-xl border border-line p-3 text-sm text-ink/80 italic">“{e.message}”</p>}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
                <ContactButtons
                  mobile={e.renter.mobile}
                  whatsapp={e.renter.whatsapp}
                  email={e.renter.email}
                  text={`Hi ${e.renter.name}, regarding your request for "${e.listing.title}" on ${APP_NAME}.`}
                />
                <form action={setEnquiryStatus.bind(null, e.id)} className="flex gap-1">
                  {e.status !== "CONTACTED" && <button name="status" value="CONTACTED" className="btn-outline btn-sm">Mark contacted</button>}
                  {e.status !== "CLOSED" && <button name="status" value="CLOSED" className="btn-outline btn-sm">Close</button>}
                </form>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState title="No enquiries yet" desc="Make sure your listings are published with good photos to attract renters." />
      )}
    </>
  );
}
