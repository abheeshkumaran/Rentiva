"use client";

import { useState } from "react";
import { useFormAction } from "./useFormAction";
import { KeyRound, Search } from "lucide-react";
import { register } from "@/app/actions/auth";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";

const ROLES = [
  { value: "RENTER", title: "Rent or buy", desc: "Find a vehicle or plot", icon: Search },
  { value: "OWNER", title: "Rent out or sell", desc: "List my vehicle / plot", icon: KeyRound },
] as const;

export function RegisterForm({ defaultRole }: { defaultRole: "OWNER" | "RENTER" }) {
  const { state, pending, onSubmit } = useFormAction(register);
  const [role, setRole] = useState<string>(defaultRole);

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <fieldset className="grid grid-cols-2 gap-3">
        <legend className="label">Account type</legend>
        {ROLES.map((r) => (
          <label
            key={r.value}
            className={`cursor-pointer rounded-2xl border-2 p-4 transition ${role === r.value ? "border-gold bg-gold/5" : "border-line bg-white hover:border-ink/20"}`}
          >
            <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="sr-only" />
            <r.icon className={`size-5 ${role === r.value ? "text-gold-dark" : "text-muted"}`} />
            <p className="mt-2 text-sm font-bold">{r.title}</p>
            <p className="text-xs text-muted">{r.desc}</p>
          </label>
        ))}
      </fieldset>
      <div>
        <label className="label" htmlFor="name">Full name</label>
        <input id="name" name="name" required autoComplete="name" className="input" placeholder="Your full name" />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="you@example.com" />
        </div>
        <div>
          <label className="label" htmlFor="mobile">Mobile</label>
          <input id="mobile" name="mobile" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} required autoComplete="tel-national" className="input" placeholder="10-digit number" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="input" placeholder="At least 8 characters" />
      </div>
      <p className="text-xs text-muted">
        By creating an account you agree to the{" "}
        <a href="/terms" target="_blank" className="font-semibold text-gold-dark underline">Terms &amp; Conditions</a>, including that
        every rental or purchase is at your own risk.
      </p>
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-gold w-full py-3" pendingText="Creating account…">
        Create account & get my ID
      </SubmitButton>
    </form>
  );
}
