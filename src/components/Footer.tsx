import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { waNumber } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { Logo } from "./Logo";
import { SOCIALS, SocialIcon } from "./SocialIcons";

export async function Footer() {
  const s = await getSettings();
  const socials = SOCIALS.filter((x) => s[x.key]);

  return (
    <footer className="mt-auto bg-ink text-cream/70">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Logo light className="h-11" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            A premium marketplace to rent or buy cars, bikes and plots directly from their owners. No middlemen,
            no hidden commissions.
          </p>
          {socials.length > 0 && (
            <div className="mt-6 flex gap-2">
              {socials.map((x) => (
                <a
                  key={x.key}
                  href={s[x.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={x.label}
                  className="grid size-10 place-items-center rounded-full bg-white/5 text-cream/70 transition hover:bg-gold hover:text-ink"
                >
                  <SocialIcon name={x.key} />
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="mb-3 text-xs font-bold tracking-widest text-gold uppercase">Explore</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/explore?purpose=RENT" className="hover:text-cream">For rent</Link></li>
            <li><Link href="/explore?purpose=SALE" className="hover:text-cream">For sale</Link></li>
            <li><Link href="/explore?category=CAR" className="hover:text-cream">Cars</Link></li>
            <li><Link href="/explore?category=BIKE" className="hover:text-cream">Bikes</Link></li>
            <li><Link href="/explore?category=PLOT" className="hover:text-cream">Plots</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold tracking-widest text-gold uppercase">Account</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/register?role=RENTER" className="hover:text-cream">Join to rent or buy</Link></li>
            <li><Link href="/register?role=OWNER" className="hover:text-cream">Join to rent out or sell</Link></li>
            <li><Link href="/login" className="hover:text-cream">Sign in</Link></li>
          </ul>
        </div>
        <div>
          <p className="mb-3 text-xs font-bold tracking-widest text-gold uppercase">Contact us</p>
          <ul className="space-y-3 text-sm">
            {s.phone && (
              <li>
                <a href={`tel:+91${s.phone}`} className="flex items-center gap-2 hover:text-cream">
                  <Phone className="size-4 text-gold" /> +91 {s.phone}
                </a>
              </li>
            )}
            {s.whatsapp && (
              <li>
                <a href={`https://wa.me/${waNumber(s.whatsapp)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-cream">
                  <MessageCircle className="size-4 text-gold" /> WhatsApp
                </a>
              </li>
            )}
            {s.email && (
              <li>
                <a href={`mailto:${s.email}`} className="flex items-center gap-2 break-all hover:text-cream">
                  <Mail className="size-4 shrink-0 text-gold" /> {s.email}
                </a>
              </li>
            )}
            {s.address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span className="whitespace-pre-line">{s.address}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-5 text-xs text-cream/40">
          <p>© {new Date().getFullYear()} {APP_NAME}. All rights reserved.</p>
          <Link href="/terms" className="font-semibold text-cream/60 hover:text-cream">Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  );
}
