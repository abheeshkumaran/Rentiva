import Link from "next/link";
import { AlertTriangle, LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";
import type { CurrentUser } from "@/lib/auth";
import { ROLE_LABEL, dashboardPath, type Role } from "@/lib/constants";
import { initials } from "@/lib/format";
import { Logo } from "../Logo";
import { SidebarNav, type NavItem } from "./SidebarNav";

export function PanelShell({ user, items, children }: { user: CurrentUser; items: NavItem[]; children: React.ReactNode }) {
  const base = dashboardPath(user.role);
  return (
    <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="bg-ink text-cream lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
        <div className="flex items-center justify-between p-5 lg:p-6">
          <Logo light />
          <form action={logout} className="lg:hidden">
            <button className="grid size-9 place-items-center rounded-full bg-white/5 text-cream/70" aria-label="Sign out">
              <LogOut className="size-4" />
            </button>
          </form>
        </div>
        <div className="px-4 pb-4 lg:flex-1 lg:px-4">
          <SidebarNav items={[...items, { href: "/explore", label: "Browse site", icon: "site" }]} />
        </div>
        <div className="hidden border-t border-white/10 p-4 lg:block">
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
            <span className="grid size-10 place-items-center rounded-xl bg-gold font-bold text-ink">{initials(user.name)}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-[11px] text-cream/50">
                {ROLE_LABEL[user.role as Role]} · {user.memberId}
              </p>
            </div>
            <form action={logout}>
              <button className="grid size-8 place-items-center rounded-lg text-cream/60 hover:bg-white/10 hover:text-cream" aria-label="Sign out" title="Sign out">
                <LogOut className="size-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="min-w-0">
        {!user.profileComplete && user.role !== "SUPER_ADMIN" && (
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-100 px-4 py-2.5 text-sm text-amber-900">
            <AlertTriangle className="size-4" />
            <span>
              {user.role === "OWNER"
                ? "Complete your profile to publish listings."
                : "Complete your profile to unlock owner contact details."}
            </span>
            <Link href={`${base}/profile`} className="font-bold underline">Complete now</Link>
          </div>
        )}
        <main className="mx-auto max-w-6xl p-5 sm:p-8 lg:p-10">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, desc, action }: { eyebrow?: string; title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {desc && <p className="mt-2 text-muted">{desc}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, hint, dark = false }: { label: string; value: React.ReactNode; hint?: string; dark?: boolean }) {
  return (
    <div className={`rounded-3xl p-6 ${dark ? "bg-ink bg-grain text-cream" : "card"}`}>
      <p className={`text-xs font-semibold tracking-widest uppercase ${dark ? "text-cream/50" : "text-muted"}`}>{label}</p>
      <p className={`mt-3 font-display text-4xl font-semibold ${dark ? "text-gold-light" : ""}`}>{value}</p>
      {hint && <p className={`mt-1 text-xs ${dark ? "text-cream/50" : "text-muted"}`}>{hint}</p>}
    </div>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PUBLISHED: "bg-emerald-100 text-emerald-800",
    ACTIVE: "bg-emerald-100 text-emerald-800",
    DRAFT: "bg-sand text-ink/70",
    BLOCKED: "bg-red-100 text-red-700",
    SUSPENDED: "bg-red-100 text-red-700",
    NEW: "bg-gold/20 text-gold-dark",
    CONTACTED: "bg-sky-100 text-sky-800",
    CLOSED: "bg-sand text-ink/60",
  };
  return <span className={`badge ${styles[status] ?? "bg-sand text-ink"}`}>{status.toLowerCase()}</span>;
}

export function EmptyState({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="card p-12 text-center">
      <p className="font-display text-2xl font-semibold">{title}</p>
      {desc && <p className="mx-auto mt-2 max-w-md text-sm text-muted">{desc}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
