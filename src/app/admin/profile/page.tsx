import { requireUser } from "@/lib/auth";
import { ProfilePage } from "@/components/panel/ProfilePage";

export const metadata = { title: "Profile" };

export default async function AdminProfile() {
  const user = await requireUser(["SUPER_ADMIN"]);
  return <ProfilePage user={user} welcome={false} />;
}
