"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CarFront, Globe, Inbox, LayoutDashboard, ListChecks, PlusCircle, Search, Settings, UserRound, Users,
} from "lucide-react";

const ICONS = {
  dashboard: LayoutDashboard,
  listings: ListChecks,
  add: PlusCircle,
  inbox: Inbox,
  profile: UserRound,
  users: Users,
  explore: Search,
  vehicles: CarFront,
  site: Globe,
  settings: Settings,
};

export type NavItem = { href: string; label: string; icon: keyof typeof ICONS; badge?: number; exact?: boolean };

export function SidebarNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  const matches = (it: NavItem) => (it.exact ? path === it.href : path === it.href || path.startsWith(`${it.href}/`));
  // Highlight only the most specific match (e.g. "Add listing" rather than "My listings").
  const activeHref = items.filter(matches).sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
      {items.map((it) => {
        const Icon = ICONS[it.icon];
        const active = it.href === activeHref;
        return (
          <Link
            key={it.href}
            href={it.href}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              active ? "bg-gold text-ink shadow-lg shadow-gold/20" : "text-cream/60 hover:bg-white/5 hover:text-cream"
            }`}
          >
            <Icon className="size-4.5" />
            <span>{it.label}</span>
            {!!it.badge && (
              <span className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${active ? "bg-ink text-gold-light" : "bg-gold text-ink"}`}>
                {it.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
