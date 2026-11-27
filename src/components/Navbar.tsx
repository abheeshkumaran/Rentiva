import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPath } from "@/lib/constants";
import { initials } from "@/lib/format";
import { Logo } from "./Logo";

export async function Navbar({ dark = false }: { dark?: boolean }) {
  const user = await getCurrentUser();
  const link = `text-sm font-medium transition ${dark ? "text-cream/70 hover:text-cream" : "text-ink/70 hover:text-ink"}`;

  return (
    <header className={`${dark ? "absolute inset-x-0 top-0 z-30" : "sticky top-0 z-30 border-b border-line bg-cream/85 backdrop-blur-xl"}`}>
      <nav className="container-x flex h-18 items-center justify-between py-4">
        <Logo light={dark} />
        <div className="hidden items-center gap-8 md:flex">
          <Link href="/" className={link}>Home</Link>
          <Link href="/explore?purpose=RENT" className={link}>Rent</Link>
          <Link href="/explore?purpose=SALE" className={link}>Buy</Link>
          <span className={`h-4 w-px ${dark ? "bg-white/15" : "bg-line"}`} />
          <Link href="/explore?category=CAR" className={link}>Cars</Link>
          <Link href="/explore?category=BIKE" className={link}>Bikes</Link>
          <Link href="/explore?category=PLOT" className={link}>Plots</Link>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <Link href={dashboardPath(user.role)} className={dark ? "btn-ghost-light" : "btn-outline"}>
              <span className="grid size-6 place-items-center rounded-full bg-gold text-[10px] font-bold text-ink">
                {initials(user.name)}
              </span>
              <span className="hidden sm:inline">Dashboard</span>
              <LayoutDashboard className="size-4 sm:hidden" />
            </Link>
          ) : (
            <>
              <Link href="/login" className={`${link} hidden px-3 sm:inline`}>Sign in</Link>
              <Link href="/register?role=OWNER" className="btn-gold">Rent out / Sell</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
