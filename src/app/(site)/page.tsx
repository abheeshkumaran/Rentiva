import Link from "next/link";
import { ArrowRight, BadgeCheck, Eye, KeyRound, LockKeyhole, PhoneCall, ShieldCheck, Upload, UserPlus } from "lucide-react";
import { prisma } from "@/lib/db";
import { APP_NAME, CATEGORIES } from "@/lib/constants";
import { Navbar } from "@/components/Navbar";
import { SearchBar } from "@/components/SearchBar";
import { ListingCard, type CardListing } from "@/components/ListingCard";
import { CategoryIcon } from "@/components/CategoryIcon";

export const dynamic = "force-dynamic";

const publicListing = { status: "PUBLISHED", owner: { status: "ACTIVE" } };

export default async function HomePage() {
  const latest = (purpose: string) =>
    prisma.listing.findMany({
      where: { ...publicListing, purpose },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 4,
    });
  const [forRent, forSale, counts, byPurpose] = await Promise.all([
    latest("RENT"),
    latest("SALE"),
    prisma.listing.groupBy({ by: ["category"], where: publicListing, _count: true }),
    prisma.listing.groupBy({ by: ["purpose"], where: publicListing, _count: true }),
  ]);
  const countFor = (c: string) => counts.find((x) => x.category === c)?._count ?? 0;
  const purposeCount = (p: string) => byPurpose.find((x) => x.purpose === p)?._count ?? 0;

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-ink bg-grain text-cream">
        <Navbar dark />
        <div className="container-x relative pt-36 pb-24 sm:pt-44 sm:pb-32">
          <p className="eyebrow">Cars · Bikes · Plots — rent or buy</p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[1.05] font-semibold tracking-tight sm:text-7xl">
            Rent it or own it. <span className="text-gold-gradient italic">Direct from owners.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-cream/65">
            Rent cars, bikes and plots daily, weekly or monthly, or buy one outright. Register once and deal with
            owners directly, with no middlemen.
          </p>
          <div className="mt-10 max-w-5xl">
            <SearchBar />
          </div>
          <dl className="mt-14 grid max-w-xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
            {[
              [purposeCount("RENT"), "For rent"],
              [purposeCount("SALE"), "For sale"],
              ["0%", "Commission"],
            ].map(([v, l]) => (
              <div key={String(l)}>
                <dt className="text-xs tracking-widest text-cream/45 uppercase">{l}</dt>
                <dd className="mt-1 font-display text-3xl font-semibold text-gold-light">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="container-x -mt-10 relative z-10 grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.value}
            href={`/explore?category=${c.value}`}
            className="group card flex items-center gap-5 p-6 transition hover:-translate-y-1"
          >
            <span className="grid size-14 place-items-center rounded-2xl bg-ink text-gold transition group-hover:bg-gold group-hover:text-ink">
              <CategoryIcon category={c.value} className="size-7" strokeWidth={1.5} />
            </span>
            <div className="flex-1">
              <p className="font-display text-xl font-semibold">{c.plural}</p>
              <p className="text-sm text-muted">{countFor(c.value)} available</p>
            </div>
            <ArrowRight className="size-5 text-muted transition group-hover:translate-x-1 group-hover:text-ink" />
          </Link>
        ))}
      </section>

      <Showcase eyebrow="Rentals" title="Fresh for rent" href="/explore?purpose=RENT" listings={forRent} empty="No rentals listed yet." />
      <div className="container-x"><div className="border-t border-line" /></div>
      <Showcase eyebrow="Marketplace" title={`For sale on ${APP_NAME}`} href="/explore?purpose=SALE" listings={forSale} empty="Nothing for sale yet." />

      {/* HOW IT WORKS */}
      <section className="bg-white py-24">
        <div className="container-x">
          <p className="eyebrow text-center">How it works</p>
          <h2 className="mx-auto mt-3 max-w-2xl text-center font-display text-4xl font-semibold tracking-tight">
            Two sides, one seamless flow
          </h2>
          <div className="mt-14 grid gap-8 lg:grid-cols-2">
            <Flow
              title="To rent or buy"
              steps={[
                [Eye, "Browse freely", "Filter by rent or sale and see photos and prices for every listing."],
                [UserPlus, "Register & complete profile", "Get your unique member ID in seconds."],
                [PhoneCall, "Unlock & connect", "Owner name, mobile and vehicle number are revealed. Call, WhatsApp or send an enquiry."],
              ]}
            />
            <Flow
              dark
              title="To rent out or sell"
              steps={[
                [KeyRound, "Register as owner", "Receive your owner ID and set up your profile."],
                [Upload, "Choose rent or sale", "Add photos and vehicle number, then set a rent and deposit, or an asking price."],
                [BadgeCheck, "Publish & receive leads", "Interested customers' contact details reach you directly in your panel."],
              ]}
            />
          </div>
        </div>
      </section>

      {/* PRIVACY */}
      <section className="container-x py-24">
        <div className="card grid items-center gap-10 overflow-hidden p-10 lg:grid-cols-2 lg:p-14">
          <div>
            <p className="eyebrow">Privacy by design</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">Contact details stay private until you join.</h2>
            <p className="mt-4 text-muted">
              Visitors see photos and pricing only. Owner names, phone numbers, addresses and vehicle numbers are
              shown only to registered members with a completed profile, so every enquiry comes from a real,
              identifiable person.
            </p>
            <Link href="/register" className="btn-dark mt-8">
              Create free account <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="relative rounded-3xl bg-ink p-8 text-cream">
            <div className="space-y-4 blur-[5px] select-none" aria-hidden>
              <p className="text-sm text-cream/50">Owner</p>
              <p className="font-display text-2xl">Arjun Menon</p>
              <p className="text-lg">+91 98XXX XXXXX</p>
              <p className="text-lg">KL 07 AB 1234</p>
            </div>
            <div className="absolute inset-0 grid place-items-center">
              <div className="flex flex-col items-center gap-3 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-gold text-ink">
                  <LockKeyhole className="size-6" />
                </span>
                <p className="font-semibold">Unlocks after registration</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* OWNER CTA */}
      <section className="container-x pb-24">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink bg-grain p-10 text-cream sm:p-16">
          <ShieldCheck className="absolute -right-10 -bottom-10 size-64 text-white/5" />
          <p className="eyebrow">For owners</p>
          <h2 className="mt-3 max-w-2xl font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Rent it out or sell it. Your car, bike or plot, your price.
          </h2>
          <p className="mt-4 max-w-xl text-cream/60">List in minutes. Choose rental or sale, set your own price and terms.</p>
          <Link href="/register?role=OWNER" className="btn-gold mt-8">
            Start listing <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </>
  );
}

function Showcase({ eyebrow, title, href, listings, empty }: { eyebrow: string; title: string; href: string; listings: CardListing[]; empty: string }) {
  return (
    <section className="container-x py-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">{title}</h2>
        </div>
        <Link href={href} className="btn-outline">
          View all <ArrowRight className="size-4" />
        </Link>
      </div>
      {listings.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {listings.map((l) => (
            <ListingCard key={l.id} listing={l} />
          ))}
        </div>
      ) : (
        <div className="card mt-10 p-12 text-center text-muted">
          {empty} <Link href="/register?role=OWNER" className="font-semibold text-gold-dark underline">List yours first.</Link>
        </div>
      )}
    </section>
  );
}

type Step = [React.ComponentType<{ className?: string }>, string, string];

function Flow({ title, steps, dark = false }: { title: string; steps: Step[]; dark?: boolean }) {
  return (
    <div className={`rounded-3xl p-8 sm:p-10 ${dark ? "bg-ink text-cream" : "border border-line bg-cream"}`}>
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      <ol className="mt-8 space-y-7">
        {steps.map(([Icon, t, d], i) => (
          <li key={t} className="flex gap-5">
            <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${dark ? "bg-white/10 text-gold-light" : "bg-white text-gold-dark shadow-sm"}`}>
              <Icon className="size-5" />
            </span>
            <div>
              <p className="font-semibold">
                <span className="mr-2 text-gold">0{i + 1}</span>
                {t}
              </p>
              <p className={`mt-1 text-sm ${dark ? "text-cream/60" : "text-muted"}`}>{d}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
