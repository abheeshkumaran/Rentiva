import { requireUser } from "@/lib/auth";
import { ProfilePage } from "@/components/panel/ProfilePage";

export const metadata = { title: "Profile" };

export default async function OwnerProfile({ searchParams }: PageProps<"/owner/profile">) {
  const user = await requireUser(["OWNER"]);
  const { welcome } = await searchParams;
  return <ProfilePage user={user} welcome={welcome === "1"} />;
}
