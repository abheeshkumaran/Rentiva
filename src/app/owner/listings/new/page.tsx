import { requireUser } from "@/lib/auth";
import { ListingForm } from "@/components/ListingForm";
import { PageHeader } from "@/components/panel/PanelShell";

export const metadata = { title: "Add listing" };

export default async function NewListing() {
  const user = await requireUser(["OWNER"]);
  return (
    <>
      <PageHeader eyebrow="New listing" title="Rent out or sell" desc="Choose rent or sale, then fill in the details. You can save as a draft and publish later." />
      <ListingForm defaultCity={user.city ?? undefined} />
    </>
  );
}
