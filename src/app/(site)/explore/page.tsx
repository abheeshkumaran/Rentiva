import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { SlidersHorizontal, X } from "lucide-react";
import { prisma } from "@/lib/db";
import { CATEGORIES, PURPOSES, RENTAL_TYPES } from "@/lib/constants";
import { Navbar } from "@/components/Navbar";
import { ListingCard } from "@/components/ListingCard";

export const metadata = { title: "Explore — rent or buy" };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const purpose = one(sp.purpose);
  const category = one(sp.category);
  const rentalType = one(sp.rentalType);
  const city = one(sp.city).trim();
  const maxPrice = Number.parseInt(one(sp.maxPrice), 10);
  const sort = one(sp.sort) || "newest";

  const where: Prisma.ListingWhereInput = { status: "PUBLISHED", owner: { status: "ACTIVE" } };
  if (PURPOSES.some((p) => p.value === purpose)) where.purpose = purpose;
  if (CATEGORIES.some((c) => c.value === category)) where.category = category;
  if (purpose !== "SALE" && RENTAL_TYPES.some((r) => r.value === rentalType)) where.rentalType = rentalType;
  if (city) where.city = { contains: city, mode: "insensitive" };
  if (Number.isFinite(maxPrice) && maxPrice > 0) where.price = { lte: maxPrice };
  if (q) where.OR = [{ title: { contains: q, mode: "insensitive" } }, { brand: { contains: q, mode: "insensitive" } }, { model: { contains: q, mode: "insensitive" } }, { place: { contains: q, mode: "insensitive" } }];

  const orderBy: Prisma.ListingOrderByWithRelationInput[] =
    sort === "price_asc" ? [{ price: "asc" }] : sort === "price_desc" ? [{ price: "desc" }] : [{ featured: "desc" }, { createdAt: "desc" }];

  const listings = await prisma.listing.findMany({ where, orderBy, take: 60 });
  const activeCat = CATEGORIES.find((c) => c.value === category);
  const hasFilters = !!(q || purpose || category || rentalType || city || maxPrice);
  const what = activeCat ? activeCat.plural : "Cars, bikes & plots";
  const heading = purpose === "SALE" ? `${what} for sale` : purpose === "RENT" ? `${what} for rent` : activeCat ? `${what} for rent & sale` : "Everything for rent & sale";

  return (
    <>
      <Navbar />
      <section className="border-b border-line bg-white">
        <div className="container-x py-10">
          <p className="eyebrow">Explore</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight">{heading}</h1>
          <div className="mt-6 inline-flex rounded-full border border-line bg-cream p-1">
            <PurposeTab label="All" href={{ ...sp, purpose: undefined }} active={!purpose} />
            {PURPOSES.map((p) => (
              <PurposeTab key={p.value} label={p.label} href={{ ...sp, purpose: p.value, ...(p.value === "SALE" ? { rentalType: undefined } : {}) }} active={purpose === p.value} />
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <CategoryChip label="All" href={{ ...sp, category: undefined }} active={!category} />
            {CATEGORIES.map((c) => (
              <CategoryChip key={c.value} label={c.plural} href={{ ...sp, category: c.value }} active={category === c.value} />
            ))}
          </div>
        </div>
      </section>

      <section className="container-x grid gap-8 py-10 lg:grid-cols-[280px_1fr]">
        <aside>
          <form className="card sticky top-24 space-y-5 p-6">
            <p className="flex items-center gap-2 font-semibold">
              <SlidersHorizontal className="size-4 text-gold" /> Filters
            </p>
            {category && <input type="hidden" name="category" value={category} />}
            <div>
              <label className="label" htmlFor="purpose">Looking to</label>
              <select id="purpose" name="purpose" defaultValue={purpose} className="input">
                <option value="">Rent or buy</option>
                <option value="RENT">Rent</option>
                <option value="SALE">Buy</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="q">Search</label>
              <input id="q" name="q" defaultValue={q} placeholder="Brand, model, area…" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="city">City</label>
              <input id="city" name="city" defaultValue={city} placeholder="Any city" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="rentalType">Rental type <span className="normal-case tracking-normal">(rent only)</span></label>
              <select id="rentalType" name="rentalType" defaultValue={rentalType} className="input">
                <option value="">Any</option>
                {RENTAL_TYPES.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="maxPrice">{purpose === "SALE" ? "Max price (₹)" : purpose === "RENT" ? "Max rent (₹)" : "Max price / rent (₹)"}</label>
              <input id="maxPrice" name="maxPrice" type="number" min={0} defaultValue={Number.isFinite(maxPrice) ? maxPrice : ""} placeholder="No limit" className="input" />
            </div>
            <div>
              <label className="label" htmlFor="sort">Sort by</label>
              <select id="sort" name="sort" defaultValue={sort} className="input">
                <option value="newest">Featured & newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
              </select>
            </div>
            <button className="btn-dark w-full">Apply filters</button>
            {hasFilters && (
              <Link href="/explore" className="flex items-center justify-center gap-1 text-xs font-semibold text-muted hover:text-ink">
                <X className="size-3.5" /> Clear all
              </Link>
            )}
          </form>
        </aside>

        <div>
          <p className="mb-5 text-sm text-muted">
            {listings.length} {listings.length === 1 ? "listing" : "listings"} found
          </p>
          {listings.length ? (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          ) : (
            <div className="card p-14 text-center">
              <p className="font-display text-2xl font-semibold">Nothing matches yet</p>
              <p className="mt-2 text-sm text-muted">Try a different city or remove a filter.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function toHref(href: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(href)) if (typeof v === "string" && v) params.set(k, v);
  return `/explore${params.size ? `?${params}` : ""}`;
}

function PurposeTab({ label, href, active }: { label: string; href: Record<string, string | string[] | undefined>; active: boolean }) {
  return (
    <Link
      href={toHref(href)}
      className={`rounded-full px-5 py-2 text-sm font-bold transition ${active ? "bg-gold text-ink shadow" : "text-ink/60 hover:text-ink"}`}
    >
      {label}
    </Link>
  );
}

function CategoryChip({ label, href, active }: { label: string; href: Record<string, string | string[] | undefined>; active: boolean }) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(href)) if (typeof v === "string" && v) params.set(k, v);
  return (
    <Link
      href={`/explore${params.size ? `?${params}` : ""}`}
      className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
        active ? "border-ink bg-ink text-cream" : "border-line bg-cream text-ink/70 hover:border-ink/30 hover:text-ink"
      }`}
    >
      {label}
    </Link>
  );
}
