import { requireUser } from "@/lib/auth";
import { PanelShell } from "@/components/panel/PanelShell";

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const user = await requireUser(["SUPER_ADMIN"]);
  return (
    <PanelShell
      user={user}
      items={[
        { href: "/admin", label: "Overview", icon: "dashboard", exact: true },
        { href: "/admin/users", label: "Users", icon: "users" },
        { href: "/admin/listings", label: "Listings", icon: "vehicles" },
        { href: "/admin/enquiries", label: "Enquiries", icon: "inbox" },
        { href: "/admin/settings", label: "Site settings", icon: "settings" },
        { href: "/admin/profile", label: "Profile", icon: "profile" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
