import { requireUser } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/SettingsForm";
import { PageHeader } from "@/components/panel/PanelShell";

export const metadata = { title: "Site settings" };

export default async function AdminSettings() {
  await requireUser(["SUPER_ADMIN"]);
  const s = await getSettings();
  return (
    <>
      <PageHeader eyebrow="Settings" title="Contact & social media" desc="Your public phone, email, address and social links." />
      <SettingsForm
        values={{
          phone: s.phone,
          whatsapp: s.whatsapp,
          email: s.email,
          address: s.address,
          facebook: s.facebook,
          instagram: s.instagram,
          twitter: s.twitter,
          youtube: s.youtube,
          linkedin: s.linkedin,
        }}
      />
    </>
  );
}
