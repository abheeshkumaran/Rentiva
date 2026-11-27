import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ink bg-grain px-6 text-center text-cream">
      <div>
        <Logo light />
        <p className="mt-10 font-display text-8xl font-semibold text-gold-gradient">404</p>
        <p className="mt-3 text-cream/60">This page isn’t available. It may have been removed or unpublished.</p>
        <Link href="/explore" className="btn-gold mt-8">Browse rentals</Link>
      </div>
    </div>
  );
}
