import Link from "next/link";
import { Mail, MapPin, Phone, Trash2 } from "lucide-react";
import { withdrawEnquiry } from "@/app/actions/enquiries";
import { formatDate, parseImages, priceText, purposeLabel } from "@/lib/format";
import { APP_NAME } from "@/lib/constants";
import { ListingImage } from "../ListingImage";
import { ContactButtons } from "../ContactButtons";
import { ConfirmButton } from "../ConfirmButton";
import { StatusBadge } from "./PanelShell";

export type RenterRequest = {
  id: string;
  status: string;
  createdAt: Date;
  listing: {
    id: string;
    title: string;
    code: string;
    category: string;
    images: string;
    purpose: string;
    price: number;
    rentalType: string | null;
    vehicleNumber: string;
  };
  owner: { name: string; memberId: string; mobile: string; whatsapp: string | null; email: string; place: string | null; city: string | null };
};

export function RequestList({ requests }: { requests: RenterRequest[] }) {
  return (
    <div className="space-y-4">
      {requests.map((r) => (
        <div key={r.id} className="card grid gap-5 p-4 md:grid-cols-[160px_1fr_auto] md:items-center">
          <Link href={`/listings/${r.listing.id}`} className="aspect-[4/3] overflow-hidden rounded-2xl">
            <ListingImage file={parseImages(r.listing.images)[0]} category={r.listing.category} alt={r.listing.title} />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={r.status} />
              <span className="text-xs text-muted">{r.listing.code} · {r.listing.vehicleNumber} · sent {formatDate(r.createdAt)}</span>
            </div>
            <Link href={`/listings/${r.listing.id}`} className="mt-1 block truncate font-display text-xl font-semibold hover:underline">{r.listing.title}</Link>
            <p className="text-sm text-muted">{purposeLabel(r.listing.purpose)} · {priceText(r.listing)}</p>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              <span className="font-semibold">{r.owner.name} <span className="font-normal text-muted">({r.owner.memberId})</span></span>
              <span className="flex items-center gap-1.5"><Phone className="size-3.5 text-gold-dark" /> +91 {r.owner.mobile}</span>
              <span className="flex items-center gap-1.5"><Mail className="size-3.5 text-gold-dark" /> {r.owner.email}</span>
              {r.owner.city && <span className="flex items-center gap-1.5"><MapPin className="size-3.5 text-gold-dark" /> {[r.owner.place, r.owner.city].filter(Boolean).join(", ")}</span>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 md:flex-col md:items-end">
            <ContactButtons mobile={r.owner.mobile} whatsapp={r.owner.whatsapp} email={r.owner.email} text={`Hi ${r.owner.name}, about your listing "${r.listing.title}" (${r.listing.code}) on ${APP_NAME}.`} />
            <ConfirmButton action={withdrawEnquiry.bind(null, r.id)} message="Withdraw this request?" className="text-xs font-semibold text-muted hover:text-red-600">
              <span className="inline-flex items-center gap-1"><Trash2 className="size-3" /> Withdraw</span>
            </ConfirmButton>
          </div>
        </div>
      ))}
    </div>
  );
}
