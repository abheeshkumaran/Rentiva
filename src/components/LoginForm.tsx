"use client";

import { useFormAction } from "./useFormAction";
import { login } from "@/app/actions/auth";
import { FormMessage } from "./FormMessage";
import { SubmitButton } from "./SubmitButton";

export function LoginForm({ next }: { next?: string }) {
  const { state, pending, onSubmit } = useFormAction(login);
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {next && <input type="hidden" name="next" value={next} />}
      <div>
        <label className="label" htmlFor="identifier">Email, mobile or member ID</label>
        <input id="identifier" name="identifier" required autoComplete="username" className="input" placeholder="you@example.com" />
      </div>
      <div>
        <label className="label" htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" placeholder="••••••••" />
      </div>
      <FormMessage state={state} />
      <SubmitButton pending={pending} className="btn-gold w-full py-3" pendingText="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
