import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { PanelShell } from "@/components/panel/PanelShell";

export default async function OwnerLayout({ children }: LayoutProps<"/owner">) {
  const user = await requireUser(["OWNER"]);
  const newEnquiries = await prisma.enquiry.count({ where: { ownerId: user.id, status: "NEW" } });
  return (
    <PanelShell
      user={user}
      items={[
        { href: "/owner", label: "Overview", icon: "dashboard", exact: true },
        { href: "/owner/listings", label: "My listings", icon: "listings" },
        { href: "/owner/listings/new", label: "Add listing", icon: "add", exact: true },
        { href: "/owner/enquiries", label: "Enquiries", icon: "inbox", badge: newEnquiries },
        { href: "/owner/profile", label: "Profile", icon: "profile" },
      ]}
    >
      {children}
    </PanelShell>
  );
}
