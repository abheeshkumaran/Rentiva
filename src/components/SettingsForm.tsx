"use client";

import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { updateSettings } from "@/app/actions/settings";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";
import { SOCIALS, SocialIcon } from "./SocialIcons";
import { useFormAction } from "./useFormAction";

export type SettingsValues = {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  facebook: string;
  instagram: string;
  twitter: string;
  youtube: string;
  linkedin: string;
};

export function SettingsForm({ values }: { values: SettingsValues }) {
  const { state, pending, onSubmit } = useFormAction(updateSettings);
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">Contact details</h2>
        <p className="mt-1 text-sm text-muted">Shown in the website footer. Leave a field empty to hide it.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field icon={<Phone className="size-4" />} label="Phone number" name="phone" defaultValue={values.phone} inputMode="numeric" maxLength={10} placeholder="10-digit number" />
          <Field icon={<MessageCircle className="size-4" />} label="WhatsApp number" name="whatsapp" defaultValue={values.whatsapp} inputMode="numeric" maxLength={13} placeholder="10-digit number" />
          <div className="sm:col-span-2">
            <Field icon={<Mail className="size-4" />} label="Email" name="email" type="email" defaultValue={values.email} placeholder="hello@example.com" />
          </div>
          <div className="sm:col-span-2">
            <label className="label flex items-center gap-1.5" htmlFor="address"><MapPin className="size-4" /> Office address</label>
            <textarea id="address" name="address" rows={3} defaultValue={values.address} className="input resize-none" placeholder="Building, street, city, state, PIN" />
          </div>
        </div>
      </section>

      <section className="card p-6 sm:p-8">
        <h2 className="font-display text-xl font-semibold">Social media</h2>
        <p className="mt-1 text-sm text-muted">Paste the full link to each profile. Only filled links show as icons in the footer.</p>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {SOCIALS.map((s) => (
            <Field
              key={s.key}
              icon={<SocialIcon name={s.key} />}
              label={s.label}
              name={s.key}
              type="url"
              defaultValue={values[s.key]}
              placeholder={`https://${s.key === "twitter" ? "x" : s.key}.com/yourpage`}
            />
          ))}
        </div>
      </section>

      <div className="sticky bottom-4 card flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="min-w-0 flex-1"><FormMessage state={state} /></div>
        <SubmitButton pending={pending} pendingText="Saving…">Save settings</SubmitButton>
      </div>
    </form>
  );
}

function Field({ icon, label, name, ...props }: { icon: React.ReactNode; label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label flex items-center gap-1.5" htmlFor={name}>{icon} {label}</label>
      <input id={name} name={name} className="input" {...props} />
    </div>
  );
}
