import { imageUrl } from "@/lib/format";
import { CategoryIcon } from "./CategoryIcon";

/** Photo for a listing, or an elegant placeholder when none exists. */
export function ListingImage({
  file,
  category,
  alt,
  className = "",
}: {
  file?: string;
  category: string;
  alt: string;
  className?: string;
}) {
  if (file) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={imageUrl(file)} alt={alt} className={`size-full object-cover ${className}`} loading="lazy" />;
  }
  return (
    <div className={`grid size-full place-items-center bg-gradient-to-br from-ink-3 via-ink-2 to-ink ${className}`}>
      <CategoryIcon category={category} className="size-14 text-gold/70" strokeWidth={1.2} />
    </div>
  );
}
