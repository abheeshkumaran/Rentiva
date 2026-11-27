import type { Prisma } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { setUserStatus } from "@/app/actions/admin";
import { ROLE_LABEL, type Role } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { PageHeader, StatusBadge } from "@/components/panel/PanelShell";

export const metadata = { title: "Users" };

export default async function AdminUsers({ searchParams }: PageProps<"/admin/users">) {
  const admin = await requireUser(["SUPER_ADMIN"]);
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const role = typeof sp.role === "string" ? sp.role : "";

  const where: Prisma.UserWhereInput = {};
  if (role === "OWNER" || role === "RENTER" || role === "SUPER_ADMIN") where.role = role;
  if (q) where.OR = [{ name: { contains: q, mode: "insensitive" } }, { email: { contains: q, mode: "insensitive" } }, { mobile: { contains: q, mode: "insensitive" } }, { memberId: { contains: q.toUpperCase(), mode: "insensitive" } }, { city: { contains: q, mode: "insensitive" } }];

  const users = await prisma.user.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: 200,
    include: { _count: { select: { listings: true, enquiriesSent: true } } },
  });

  return (
    <>
      <PageHeader eyebrow="Members" title="Users" desc={`${users.length} shown`} />
      <form className="card mb-6 flex flex-wrap gap-3 p-4">
        <input name="q" defaultValue={q} placeholder="Search name, email, mobile, ID, city…" className="input min-w-60 flex-1" />
        <select name="role" defaultValue={role} className="input w-auto">
          <option value="">All roles</option>
          <option value="OWNER">Owners</option>
          <option value="RENTER">Renters</option>
          <option value="SUPER_ADMIN">Admins</option>
        </select>
        <button className="btn-dark">Filter</button>
      </form>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-line text-xs tracking-wider text-muted uppercase">
            <tr>
              <th className="px-5 py-3.5">Member</th>
              <th className="px-5 py-3.5">Contact</th>
              <th className="px-5 py-3.5">Location</th>
              <th className="px-5 py-3.5">Activity</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-cream/60">
                <td className="px-5 py-4">
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-xs text-muted">{u.memberId} · {ROLE_LABEL[u.role as Role]}</p>
                </td>
                <td className="px-5 py-4">
                  <p>{u.email}</p>
                  <p className="text-xs text-muted">+91 {u.mobile}</p>
                </td>
                <td className="px-5 py-4 text-muted">{[u.place, u.city, u.state].filter(Boolean).join(", ") || "—"}</td>
                <td className="px-5 py-4 text-xs text-muted">
                  {u.role === "OWNER" ? `${u._count.listings} listings` : u.role === "RENTER" ? `${u._count.enquiriesSent} requests` : "—"}
                  <br />Joined {formatDate(u.createdAt)}
                  {!u.profileComplete && u.role !== "SUPER_ADMIN" && <><br /><span className="text-amber-700">Profile incomplete</span></>}
                </td>
                <td className="px-5 py-4"><StatusBadge status={u.status} /></td>
                <td className="px-5 py-4 text-right">
                  {u.role !== "SUPER_ADMIN" && u.id !== admin.id && (
                    <form action={setUserStatus.bind(null, u.id, u.status === "ACTIVE" ? "SUSPENDED" : "ACTIVE")}>
                      <button className={u.status === "ACTIVE" ? "btn-danger btn-sm" : "btn-outline btn-sm"}>
                        {u.status === "ACTIVE" ? "Suspend" : "Reactivate"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
