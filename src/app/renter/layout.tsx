import { requireUser } from "@/lib/auth";
import { PanelShell } from "@/components/panel/PanelShell";

export default async function RenterLayout({ children }: LayoutProps<"/renter">) {
  const user = await requireUser(["RENTER"]);
  return (
    <PanelShell
      user={user}
      items={[
        { href: "/renter", label: "Overview", icon: "dashboard", exact: true },
        { href: "/renter/requests", label: "My requests", icon: "inbox" },
        { href: "/renter/profile", label: "Profile", icon: "profile" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
