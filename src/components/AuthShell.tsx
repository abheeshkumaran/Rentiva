import { CheckCircle2 } from "lucide-react";
import { Logo } from "./Logo";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-ink bg-grain p-12 text-cream lg:flex">
        <Logo light />
        <div>
          <h2 className="max-w-md font-display text-5xl leading-tight font-semibold">
            The premium way to <span className="text-gold-gradient italic">rent, buy & sell</span>.
          </h2>
          <ul className="mt-10 space-y-4 text-cream/70">
            {[
              "Unique member ID for every account",
              "Rent or sell directly, 0% commission",
              "Private details shared only with registered members",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <CheckCircle2 className="size-5 text-gold" /> {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-cream/40">Cars · Bikes · Plots — for rent & sale</p>
      </div>
      <div className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="font-display text-4xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
