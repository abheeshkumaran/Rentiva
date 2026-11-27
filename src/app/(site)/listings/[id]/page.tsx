import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import {
  ArrowLeft, BadgeCheck, Calendar, Fuel, Gauge, Hash, LockKeyhole, Mail, MapPin, MessageCircle, Phone,
  Milestone, Ruler, ShieldCheck, Tag, Users, Wallet,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { APP_NAME, dashboardPath } from "@/lib/constants";
import { categoryLabel, formatDate, formatINR, initials, numberLabel, parseImages, perLabel, purposeLabel, rentalTypeLabel, waNumber } from "@/lib/format";
import { Navbar } from "@/components/Navbar";
import { Gallery } from "@/components/Gallery";
import { EnquiryForm } from "@/components/EnquiryForm";
import { CategoryIcon } from "@/components/CategoryIcon";

export default async function ListingPage({ params }: PageProps<"/listings/[id]">) {
  const { id } = await params;
  const [listing, viewer] = await Promise.all([
    prisma.listing.findUnique({ where: { id }, include: { owner: true } }),
    getCurrentUser(),
  ]);
  if (!listing) notFound();

  const isOwner = viewer?.id === listing.ownerId;
  const isAdmin = viewer?.role === "SUPER_ADMIN";
  const isPublic = listing.status === "PUBLISHED" && listing.owner.status === "ACTIVE";
  if (!isPublic && !isOwner && !isAdmin) notFound();

  // Owner details and vehicle number are only rendered — never sent — when unlocked.
  const unlocked = isOwner || isAdmin || !!viewer?.profileComplete;

  const enquiry =
    viewer?.role === "RENTER"
      ? await prisma.enquiry.findUnique({ where: { listingId_renterId: { listingId: id, renterId: viewer.id } } })
      : null;

  if (isPublic && !isOwner) {
    after(() => prisma.listing.update({ where: { id }, data: { views: { increment: 1 } } }).catch(() => {}));
  }

  const isSale = listing.purpose === "SALE";
  const images = parseImages(listing.images);
  const owner = listing.owner;
  const specs: [React.ComponentType<{ className?: string }>, string, string | null][] =
    listing.category === "PLOT"
      ? [
          [Ruler, "Area", listing.areaSqft ? `${listing.areaSqft.toLocaleString("en-IN")} sq.ft` : null],
          [BadgeCheck, "Suitable for", listing.plotUse],
        ]
      : [
          [BadgeCheck, "Brand", listing.brand],
          [Gauge, "Model", listing.model],
          [Calendar, "Year", listing.year ? String(listing.year) : null],
          [Fuel, "Fuel", listing.fuelType],
          [Gauge, "Transmission", listing.transmission],
          [Users, "Seats", listing.seats ? String(listing.seats) : null],
          [Milestone, "Kilometres driven", listing.kmDriven != null ? `${listing.kmDriven.toLocaleString("en-IN")} km` : null],
          [Users, "Previous owners", listing.ownerCount != null ? String(listing.ownerCount) : null],
        ];

  return (
    <>
      <Navbar />
      {!isPublic && (
        <div className="bg-amber-100 py-2 text-center text-sm font-semibold text-amber-900">
          Preview: this listing is {listing.status.toLowerCase()} and not visible to the public.
        </div>
      )}
      <div className="container-x py-8">
        <Link href={`/explore?purpose=${listing.purpose}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
          <ArrowLeft className="size-4" /> Back to explore
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1fr_400px]">
          {/* LEFT */}
          <div className="min-w-0 space-y-8">
            <Gallery images={images} title={listing.title} category={listing.category} />

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge bg-ink text-gold-light">
                  <CategoryIcon category={listing.category} className="size-3.5" /> {categoryLabel(listing.category)}
                </span>
                <span className={`badge ${isSale ? "bg-gold text-ink" : "bg-sand text-ink"}`}>
                  {isSale ? purposeLabel(listing.purpose) : `${rentalTypeLabel(listing.rentalType)} rental`}
                </span>
                <span className="badge bg-sand text-muted">{listing.code}</span>
              </div>
              <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight">{listing.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-muted">
                <MapPin className="size-4" /> {unlocked ? `${listing.place}, ${listing.city}` : listing.city}
              </p>
            </div>

            <div className="card p-6 sm:p-8">
              <h2 className="font-display text-xl font-semibold">Details</h2>
              <dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                <Spec icon={Hash} label={numberLabel(listing.category)}>
                  {unlocked ? (
                    <span className="font-mono tracking-wider">{listing.vehicleNumber}</span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-muted">
                      <LockKeyhole className="size-3.5" /> Members only
                    </span>
                  )}
                </Spec>
                {specs
                  .filter(([, , v]) => v)
                  .map(([icon, label, v]) => (
                    <Spec key={label} icon={icon} label={label}>{v}</Spec>
                  ))}
                <Spec icon={Calendar} label="Listed on">{formatDate(listing.createdAt)}</Spec>
              </dl>
              {listing.description && (
                <div className="mt-8 border-t border-line pt-6">
                  <h3 className="label">About this listing</h3>
                  <p className="leading-relaxed whitespace-pre-line text-ink/80">{listing.description}</p>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {isSale ? (
              <div className="card p-6">
                <p className="text-sm text-muted">Asking price</p>
                <p className="mt-1 font-display text-4xl font-semibold">{formatINR(listing.price)}</p>
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-muted">
                    <Tag className="size-4 text-gold" /> Price
                  </span>
                  <span className="font-bold">{listing.negotiable ? "Negotiable" : "Fixed"}</span>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                  <ShieldCheck className="size-3.5" /> Inspect the {listing.category === "PLOT" ? "plot and its documents" : "vehicle and its papers"} before paying.
                </p>
              </div>
            ) : (
            <div className="card p-6">
              <p className="text-sm text-muted">Rent</p>
              <p className="mt-1">
                <span className="font-display text-4xl font-semibold">{formatINR(listing.price)}</span>
                <span className="text-muted"> / {perLabel(listing.rentalType)}</span>
              </p>
              <div className="mt-5 flex items-center justify-between rounded-2xl bg-cream px-4 py-3">
                <span className="flex items-center gap-2 text-sm text-muted">
                  <Wallet className="size-4 text-gold" /> Caution deposit
                </span>
                <span className="font-bold">{formatINR(listing.cautionDeposit)}</span>
              </div>
              <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                <ShieldCheck className="size-3.5" /> Deposit is refundable as per owner’s terms.
              </p>
            </div>
            )}

            {unlocked ? (
              <div className="card overflow-hidden">
                <div className="bg-ink p-6 text-cream">
                  <p className="eyebrow">{isSale ? "Seller" : "Owner"}</p>
                  <div className="mt-4 flex items-center gap-4">
                    <span className="grid size-14 place-items-center rounded-2xl bg-gold font-display text-xl font-bold text-ink">
                      {initials(owner.name)}
                    </span>
                    <div>
                      <p className="font-display text-xl font-semibold">{owner.name}</p>
                      <p className="text-xs text-cream/50">Member ID · {owner.memberId}</p>
                    </div>
                  </div>
                </div>
                <div className="space-y-3 p-6 text-sm">
                  <Row icon={Phone}>+91 {owner.mobile}</Row>
                  <Row icon={Mail}>{owner.email}</Row>
                  {(owner.place || owner.city) && (
                    <Row icon={MapPin}>{[owner.place, owner.city, owner.state].filter(Boolean).join(", ")}</Row>
                  )}
                  {!isOwner && (
                    <div className="grid grid-cols-2 gap-2 pt-3">
                      <a href={`tel:+91${owner.mobile}`} className="btn-dark">
                        <Phone className="size-4" /> Call
                      </a>
                      <a
                        href={`https://wa.me/${waNumber(owner.whatsapp || owner.mobile)}?text=${encodeURIComponent(`Hi, I found your listing "${listing.title}" (${listing.code}) on ${APP_NAME}. Is it available?`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn border border-emerald-600 bg-emerald-600 text-white hover:bg-emerald-700"
                      >
                        <MessageCircle className="size-4" /> WhatsApp
                      </a>
                    </div>
                  )}
                </div>
                {viewer?.role === "RENTER" && (
                  <div className="border-t border-line p-6">
                    <p className="mb-4 text-sm font-semibold">
                      {enquiry ? `Request sent · ${enquiry.status.toLowerCase()}` : isSale ? "Or send a purchase enquiry" : "Or send a rental request"}
                    </p>
                    <EnquiryForm listingId={listing.id} alreadySent={!!enquiry} isSale={isSale} />
                  </div>
                )}
                {isOwner && (
                  <div className="border-t border-line p-6">
                    <Link href={`/owner/listings/${listing.id}/edit`} className="btn-outline w-full">Edit this listing</Link>
                  </div>
                )}
              </div>
            ) : (
              <div className="card relative overflow-hidden p-6">
                <div className="space-y-3 blur-[6px] select-none" aria-hidden>
                  <div className="flex items-center gap-4">
                    <span className="size-14 rounded-2xl bg-sand" />
                    <div className="space-y-2">
                      <p className="h-4 w-36 rounded bg-sand" />
                      <p className="h-3 w-24 rounded bg-sand" />
                    </div>
                  </div>
                  <p className="h-4 w-48 rounded bg-sand" />
                  <p className="h-4 w-40 rounded bg-sand" />
                  <p className="h-10 w-full rounded-full bg-sand" />
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 p-6 text-center backdrop-blur-[2px]">
                  <span className="grid size-12 place-items-center rounded-full bg-ink text-gold">
                    <LockKeyhole className="size-5" />
                  </span>
                  {viewer ? (
                    <>
                      <p className="mt-3 font-semibold">Complete your profile to unlock</p>
                      <p className="mt-1 text-xs text-muted">Owner name, mobile and vehicle number are revealed once your profile is complete.</p>
                      <Link href={`${dashboardPath(viewer.role)}/profile`} className="btn-gold btn-sm mt-4">Complete profile</Link>
                    </>
                  ) : (
                    <>
                      <p className="mt-3 font-semibold">Register to view {isSale ? "seller" : "owner"} details</p>
                      <p className="mt-1 text-xs text-muted">Name, mobile number, place and vehicle number unlock after free registration.</p>
                      <div className="mt-4 flex gap-2">
                        <Link href="/register?role=RENTER" className="btn-gold btn-sm">Register free</Link>
                        <Link href={`/login?next=/listings/${listing.id}`} className="btn-outline btn-sm">Sign in</Link>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}

function Spec({ icon: Icon, label, children }: { icon: React.ComponentType<{ className?: string }>; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-gold-dark">
        <Icon className="size-4" />
      </span>
      <div>
        <dt className="text-xs text-muted">{label}</dt>
        <dd className="text-sm font-semibold">{children}</dd>
      </div>
    </div>
  );
}

function Row({ icon: Icon, children }: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-3">
      <Icon className="size-4 shrink-0 text-gold-dark" />
      <span className="break-all">{children}</span>
    </p>
  );
}
