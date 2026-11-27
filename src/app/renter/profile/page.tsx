import { requireUser } from "@/lib/auth";
import { ProfilePage } from "@/components/panel/ProfilePage";

export const metadata = { title: "Profile" };

export default async function RenterProfile({ searchParams }: PageProps<"/renter/profile">) {
  const user = await requireUser(["RENTER"]);
  const { welcome } = await searchParams;
  return <ProfilePage user={user} welcome={welcome === "1"} />;
}
