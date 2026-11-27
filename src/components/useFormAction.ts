"use client";

import { startTransition, useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

/**
 * Like useActionState, but submits via onSubmit so React does not reset the
 * form after the action — users keep what they typed when validation fails.
 */
export function useFormAction(fn: (prev: FormState, formData: FormData) => Promise<FormState>) {
  const [state, action, pending] = useActionState(fn, undefined);
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLElement | null;
    const fd = new FormData(e.currentTarget, submitter);
    startTransition(() => action(fd));
  };
  return { state, pending, onSubmit };
}
