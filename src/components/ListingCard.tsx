import Link from "next/link";
import { MapPin, Sparkles } from "lucide-react";
import { categoryLabel, formatINR, parseImages, perLabel, purposeLabel } from "@/lib/format";
import { ListingImage } from "./ListingImage";
import { CategoryIcon } from "./CategoryIcon";

export type CardListing = {
  id: string;
  title: string;
  purpose: string;
  category: string;
  rentalType: string | null;
  price: number;
  negotiable: boolean;
  cautionDeposit: number;
  city: string;
  images: string;
  featured: boolean;
};

/** Public card: intentionally shows NO owner details and NO vehicle number. */
export function ListingCard({ listing }: { listing: CardListing }) {
  const images = parseImages(listing.images);
  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group card block overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_-30px_rgba(12,12,16,0.45)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <ListingImage
          file={images[0]}
          category={listing.category}
          alt={listing.title}
          className="transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-wrap gap-1.5">
            <span className="badge bg-white/90 text-ink backdrop-blur">
              <CategoryIcon category={listing.category} className="size-3.5" />
              {categoryLabel(listing.category)}
            </span>
            <span className={`badge backdrop-blur ${listing.purpose === "SALE" ? "bg-gold text-ink" : "bg-ink/85 text-cream"}`}>
              {purposeLabel(listing.purpose)}
            </span>
          </div>
          {listing.featured && (
            <span className="badge bg-ink/85 text-gold-light backdrop-blur">
              <Sparkles className="size-3" /> Featured
            </span>
          )}
        </div>
        {images.length > 1 && (
          <span className="absolute right-3 bottom-3 rounded-full bg-ink/70 px-2 py-0.5 text-[11px] font-semibold text-cream">
            {images.length} photos
          </span>
        )}
      </div>
      <div className="space-y-3 p-5">
        <div>
          <h3 className="line-clamp-1 font-display text-lg font-semibold">{listing.title}</h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-muted">
            <MapPin className="size-3.5" /> {listing.city}
          </p>
        </div>
        <div className="flex items-end justify-between border-t border-line pt-3">
          <p>
            <span className="text-xl font-bold">{formatINR(listing.price)}</span>
            {listing.purpose === "RENT" && <span className="text-sm text-muted"> / {perLabel(listing.rentalType)}</span>}
          </p>
          {listing.purpose === "RENT" ? (
            <p className="text-right text-xs text-muted">
              Deposit
              <br />
              <span className="font-semibold text-ink">{formatINR(listing.cautionDeposit)}</span>
            </p>
          ) : (
            listing.negotiable && <p className="text-right text-xs font-semibold text-gold-dark">Negotiable</p>
          )}
        </div>
      </div>
    </Link>
  );
}
