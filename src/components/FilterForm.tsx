"use client";

import { useRouter } from "next/navigation";

/** GET form that navigates without empty fields, e.g. /explore?purpose=SALE&category=CAR */
export function FilterForm({ action, className, children }: { action: string; className?: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <form
      action={action}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        for (const [k, v] of new FormData(e.currentTarget)) {
          if (typeof v === "string" && v.trim() && !(k === "sort" && v === "newest")) params.set(k, v.trim());
        }
        router.push(params.size ? `${action}?${params}` : action);
      }}
    >
      {children}
    </form>
  );
}
