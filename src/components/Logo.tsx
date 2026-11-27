import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export function Logo({ light = false, href = "/" }: { light?: boolean; href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-gold-light to-gold-dark font-display text-lg font-bold text-ink shadow-lg shadow-gold/20">
        R
      </span>
      <span className={`font-display text-xl font-semibold tracking-tight ${light ? "text-cream" : "text-ink"}`}>
        {APP_NAME}
      </span>
    </Link>
  );
}
