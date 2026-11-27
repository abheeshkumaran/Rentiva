import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { dashboardPath } from "@/lib/constants";
import { AuthShell } from "@/components/AuthShell";
import { RegisterForm } from "@/components/RegisterForm";

export const metadata = { title: "Create account" };

export default async function RegisterPage({ searchParams }: PageProps<"/register">) {
  const user = await getCurrentUser();
  if (user) redirect(dashboardPath(user.role));
  const { role } = await searchParams;

  return (
    <AuthShell title="Create your account" subtitle="You’ll receive a unique member ID right after registering.">
      <RegisterForm defaultRole={role === "OWNER" ? "OWNER" : "RENTER"} />
      <p className="mt-8 text-center text-sm text-muted">
        Already a member?{" "}
        <Link href="/login" className="font-semibold text-gold-dark hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}
