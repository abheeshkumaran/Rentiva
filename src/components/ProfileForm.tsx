"use client";

import { changePassword, updateProfile } from "@/app/actions/profile";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";
import { useFormAction } from "./useFormAction";

type ProfileUser = {
  name: string;
  email: string;
  mobile: string;
  whatsapp: string | null;
  address: string | null;
  place: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  bio: string | null;
};

export function ProfileForm({ user }: { user: ProfileUser }) {
  const { state, pending, onSubmit } = useFormAction(updateProfile);
  return (
    <form onSubmit={onSubmit} className="card space-y-8 p-6 sm:p-8">
      <section>
        <h2 className="font-display text-xl font-semibold">Personal details</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Profile name" name="name" defaultValue={user.name} required autoComplete="name" />
          <Field label="Email" name="email" type="email" defaultValue={user.email} required autoComplete="email" />
          <Field label="Mobile number" name="mobile" defaultValue={user.mobile} required inputMode="numeric" maxLength={10} pattern="[6-9][0-9]{9}" />
          <Field label="WhatsApp number (optional)" name="whatsapp" defaultValue={user.whatsapp ?? ""} inputMode="numeric" maxLength={10} />
        </div>
      </section>
      <section>
        <h2 className="font-display text-xl font-semibold">Address</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Full address" name="address" defaultValue={user.address ?? ""} required placeholder="House / building, street" autoComplete="street-address" />
          </div>
          <Field label="Place / locality" name="place" defaultValue={user.place ?? ""} required />
          <Field label="City" name="city" defaultValue={user.city ?? ""} required autoComplete="address-level2" />
          <Field label="State" name="state" defaultValue={user.state ?? ""} required autoComplete="address-level1" />
          <Field label="PIN code" name="pincode" defaultValue={user.pincode ?? ""} required inputMode="numeric" maxLength={6} pattern="[0-9]{6}" autoComplete="postal-code" />
        </div>
      </section>
      <section>
        <label className="label" htmlFor="bio">About you (optional)</label>
        <textarea id="bio" name="bio" rows={3} defaultValue={user.bio ?? ""} className="input resize-none" placeholder="A short introduction renters or owners will see." />
      </section>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <SubmitButton pending={pending} pendingText="Saving…">Save profile</SubmitButton>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { state, pending, onSubmit } = useFormAction(changePassword);
  return (
    <form onSubmit={onSubmit} className="card space-y-5 p-6 sm:p-8">
      <h2 className="font-display text-xl font-semibold">Change password</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Current password" name="current" type="password" required autoComplete="current-password" />
        <Field label="New password" name="next" type="password" required minLength={8} autoComplete="new-password" />
      </div>
      <FormMessage state={state} />
      <div className="flex justify-end">
        <SubmitButton pending={pending} className="btn-dark" pendingText="Updating…">Update password</SubmitButton>
      </div>
    </form>
  );
}

function Field({ label, name, ...props }: { label: string; name: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" {...props} />
    </div>
  );
}
