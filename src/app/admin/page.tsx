import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CATEGORIES, ROLE_LABEL, type Role } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { PageHeader, StatCard, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Super admin" };

export default async function AdminHome() {
  await requireUser(["SUPER_ADMIN"]);
  const [owners, renters, suspended, byStatus, byCategory, enquiries, recentUsers, recentListings] = await Promise.all([
    prisma.user.count({ where: { role: "OWNER" } }),
    prisma.user.count({ where: { role: "RENTER" } }),
    prisma.user.count({ where: { status: "SUSPENDED" } }),
    prisma.listing.groupBy({ by: ["status"], _count: true }),
    prisma.listing.groupBy({ by: ["category"], where: { status: "PUBLISHED" }, _count: true }),
    prisma.enquiry.count(),
    prisma.user.findMany({ where: { role: { not: "SUPER_ADMIN" } }, orderBy: { createdAt: "desc" }, take: 6 }),
    prisma.listing.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { owner: { select: { name: true } } } }),
  ]);
  const st = (s: string) => byStatus.find((x) => x.status === s)?._count ?? 0;
  const cat = (c: string) => byCategory.find((x) => x.category === c)?._count ?? 0;

  return (
    <>
      <PageHeader eyebrow="Super admin" title="Platform overview" desc="Everything happening on Rentiva at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard dark label="Live listings" value={st("PUBLISHED")} hint={`${st("DRAFT")} drafts · ${st("BLOCKED")} blocked`} />
        <StatCard label="Owners" value={owners} />
        <StatCard label="Customers" value={renters} hint={suspended ? `${suspended} suspended accounts` : undefined} />
        <StatCard label="Enquiries" value={enquiries} />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {CATEGORIES.map((c) => (
          <div key={c.value} className="card flex items-center justify-between p-5">
            <span className="text-sm font-semibold text-muted">Live {c.plural.toLowerCase()}</span>
            <span className="font-display text-2xl font-semibold">{cat(c.value)}</span>
          </div>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Panel title="New members" href="/admin/users">
          {recentUsers.map((u) => (
            <div key={u.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate font-semibold">{u.name}</p>
                <p className="text-xs text-muted">{u.memberId} · {ROLE_LABEL[u.role as Role]} · {formatDate(u.createdAt)}</p>
              </div>
              <StatusBadge status={u.status} />
            </div>
          ))}
        </Panel>
        <Panel title="New listings" href="/admin/listings">
          {recentListings.map((l) => (
            <div key={l.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="min-w-0">
                <Link href={`/listings/${l.id}`} className="block truncate font-semibold hover:underline">{l.title}</Link>
                <p className="text-xs text-muted">{l.code} · by {l.owner.name}</p>
              </div>
              <StatusBadge status={l.status} />
            </div>
          ))}
        </Panel>
      </div>
    </>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <Link href={href} className="flex items-center gap-1 text-sm font-semibold text-gold-dark">Manage <ArrowRight className="size-4" /></Link>
      </div>
      <div className="divide-y divide-line">{children}</div>
    </div>
  );
}
