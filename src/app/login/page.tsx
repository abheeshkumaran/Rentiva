import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPath } from "@/lib/constants";
import { AuthShell } from "@/components/AuthShell";
import { LoginForm } from "@/components/LoginForm";

export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  const { next } = await searchParams;

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your Rentiva account.">
      <LoginForm next={typeof next === "string" ? next : undefined} />
      <p className="mt-8 text-center text-sm text-muted">
        New here?{" "}
        <Link href="/register" className="font-semibold text-gold-dark hover:underline">Create an account</Link>
      </p>
    </AuthShell>
  );
}
