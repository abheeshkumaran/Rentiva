import { BadgeCheck, IdCard, PartyPopper } from "lucide-react";
import type { CurrentUser } from "@/lib/auth";
import { ROLE_LABEL, type Role } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { PasswordForm, ProfileForm } from "../ProfileForm";
import { PageHeader } from "./PanelShell";

export function ProfilePage({ user, welcome }: { user: CurrentUser; welcome: boolean }) {
  return (
    <>
      <PageHeader eyebrow="Account" title="My profile" desc="These details are shared with the other party when you connect." />

      {welcome && (
        <div className="mb-6 flex items-start gap-4 rounded-3xl border border-gold/40 bg-gold/10 p-5">
          <PartyPopper className="mt-0.5 size-6 shrink-0 text-gold-dark" />
          <div>
            <p className="font-semibold">Welcome to Rendino! Your member ID is {user.memberId}.</p>
            <p className="text-sm text-muted">Complete your profile below to {user.role === "OWNER" ? "start listing for rent or sale" : "unlock owner contact details"}.</p>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-6">
          {/* Pass only profile fields — never the full user (password hash) — to the client. */}
          <ProfileForm
            user={{
              name: user.name,
              email: user.email,
              mobile: user.mobile,
              whatsapp: user.whatsapp,
              address: user.address,
              place: user.place,
              city: user.city,
              state: user.state,
              pincode: user.pincode,
              bio: user.bio,
            }}
          />
          <PasswordForm />
        </div>
        <aside className="space-y-4">
          <div className="rounded-3xl bg-ink bg-grain p-6 text-cream">
            <IdCard className="size-6 text-gold" />
            <p className="mt-4 text-xs tracking-widest text-cream/50 uppercase">Member ID</p>
            <p className="font-mono text-2xl font-semibold tracking-wider text-gold-light">{user.memberId}</p>
            <div className="mt-5 space-y-1 border-t border-white/10 pt-4 text-sm text-cream/60">
              <p>{ROLE_LABEL[user.role as Role]}</p>
              <p>Joined {formatDate(user.createdAt)}</p>
            </div>
          </div>
          <div className="card p-6">
            <p className="flex items-center gap-2 font-semibold">
              <BadgeCheck className={`size-5 ${user.profileComplete ? "text-emerald-600" : "text-muted"}`} />
              {user.profileComplete ? "Profile complete" : "Profile incomplete"}
            </p>
            <p className="mt-2 text-sm text-muted">
              Name, email, mobile, address, place, city, state and PIN code are required.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
