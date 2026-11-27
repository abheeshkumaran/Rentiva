import Link from "next/link";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { APP_NAME } from "@/lib/constants";
import { getSettings } from "@/lib/settings";
import { Navbar } from "@/components/Navbar";

export const metadata = { title: "Terms & Conditions" };

const LAST_UPDATED = "27 November 2026";

type Section = { id: string; title: string; body: React.ReactNode };

export default async function TermsPage() {
  const s = await getSettings();

  const sections: Section[] = [
    {
      id: "about",
      title: "1. About the platform",
      body: (
        <>
          <p>
            {APP_NAME} is an online listing platform that connects owners who want to rent out or sell cars, bikes and
            plots (&ldquo;Owners&rdquo;) with people who want to rent or buy them (&ldquo;Customers&rdquo;).
          </p>
          <p>
            {APP_NAME} only provides the listing and contact service.{" "}
            <strong>We are not a party to any rental or sale agreement</strong>, we do not own, inspect, insure or
            guarantee any vehicle or plot listed, and we do not act as an agent, broker or dealer for either side.
          </p>
        </>
      ),
    },
    {
      id: "own-risk",
      title: "2. Rent or buy at your own risk",
      body: (
        <>
          <p>
            Every rental or purchase arranged through {APP_NAME} is a direct agreement between the Owner and the
            Customer. <strong>You enter into it entirely at your own risk.</strong> Before you pay any money or take
            possession, you are responsible for checking:
          </p>
          <ul>
            <li>The physical condition of the vehicle or plot, ideally with a trusted mechanic, surveyor or expert.</li>
            <li>
              Original documents: registration certificate (RC), insurance, pollution certificate (PUC), permits, and
              for plots the title deed, encumbrance certificate, tax receipts and approvals.
            </li>
            <li>That the person you are dealing with is the genuine owner, or is authorised to rent out or sell it.</li>
            <li>That there are no pending loans, hypothecation, legal disputes, traffic fines or challans.</li>
            <li>The agreed price, rental period, caution deposit, fuel and kilometre terms, and refund conditions, in writing.</li>
          </ul>
          <p>
            {APP_NAME} is not responsible for any loss, damage, injury, accident, fraud, dispute, or legal or financial
            consequence arising from any rental or sale.
          </p>
        </>
      ),
    },
    {
      id: "owners",
      title: "3. Owner responsibilities",
      body: (
        <ul>
          <li>You must be the lawful owner of the listed vehicle or plot, or be authorised to rent it out or sell it.</li>
          <li>All listing details, photos, prices and registration / survey numbers must be true, current and not misleading.</li>
          <li>Vehicles offered for rent must be roadworthy and carry valid registration, insurance and any permits required by law.</li>
          <li>You are responsible for collecting and refunding any caution deposit according to the terms you agree with the Customer.</li>
          <li>You must transfer ownership and documents correctly when a sale is completed, as required by law.</li>
          <li>You must remove or unpublish a listing once it is no longer available.</li>
        </ul>
      ),
    },
    {
      id: "customers",
      title: "4. Customer responsibilities",
      body: (
        <ul>
          <li>Hold a valid driving licence for any vehicle you rent or buy, and follow all traffic laws.</li>
          <li>Use rented vehicles or plots carefully, only for lawful purposes, and return them on time in the agreed condition.</li>
          <li>You are responsible for fines, challans, tolls, fuel and damage that occur during your rental period, unless agreed otherwise with the Owner.</li>
          <li>Inspect and verify everything listed in section 2 before paying or signing anything.</li>
        </ul>
      ),
    },
    {
      id: "payments",
      title: "5. Payments and deposits",
      body: (
        <>
          <p>
            {APP_NAME} does not collect, hold or process rent, sale amounts or caution deposits. All payments are made
            directly between Owner and Customer. Never send money before you have seen the vehicle or plot and verified
            its documents in person. Keep receipts and written agreements for every payment.
          </p>
          <p>{APP_NAME} charges no commission on rentals or sales made through the platform.</p>
        </>
      ),
    },
    {
      id: "accounts",
      title: "6. Accounts and contact details",
      body: (
        <ul>
          <li>You must give accurate personal details when you register, and keep your profile up to date.</li>
          <li>
            Your name, mobile number, email and location are shared with other registered members when you list or
            enquire, so that they can contact you. Do not use other members&rsquo; details for spam, marketing or any
            unlawful purpose.
          </li>
          <li>You are responsible for keeping your password secure and for all activity under your account.</li>
        </ul>
      ),
    },
    {
      id: "prohibited",
      title: "7. Prohibited use",
      body: (
        <ul>
          <li>Listing stolen, seized, unregistered or disputed vehicles or property.</li>
          <li>Posting fake listings, fake prices, or another person&rsquo;s photos or documents.</li>
          <li>Asking for advance payments for a vehicle or plot you do not own or cannot deliver.</li>
          <li>Harassing, threatening or misleading other members.</li>
        </ul>
      ),
    },
    {
      id: "moderation",
      title: "8. Moderation and suspension",
      body: (
        <p>
          {APP_NAME} may review, hide, block or remove any listing, and suspend or close any account, at any time and
          without notice, if we believe these terms have been broken or the platform is being misused. Listing on{" "}
          {APP_NAME} does not mean we have verified or endorse the listing or the member.
        </p>
      ),
    },
    {
      id: "liability",
      title: "9. Limitation of liability",
      body: (
        <p>
          The platform is provided &ldquo;as is&rdquo;. To the fullest extent permitted by law, {APP_NAME} is not
          liable for any direct or indirect loss arising from your use of the platform, any listing, or any dealing
          between members. You agree to indemnify {APP_NAME} against claims arising from your listings, rentals or
          sales.
        </p>
      ),
    },
    {
      id: "changes",
      title: "10. Changes and governing law",
      body: (
        <p>
          We may update these terms from time to time; continued use of the platform means you accept the updated
          terms. These terms are governed by the laws of India.
        </p>
      ),
    },
  ];

  return (
    <>
      <Navbar />
      <section className="border-b border-line bg-white">
        <div className="container-x py-12">
          <p className="eyebrow">Legal</p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Terms &amp; Conditions</h1>
          <p className="mt-3 text-muted">Last updated: {LAST_UPDATED}</p>
        </div>
      </section>

      <div className="container-x grid gap-10 py-12 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1 text-sm">
            {sections.map((sec) => (
              <a key={sec.id} href={`#${sec.id}`} className="block rounded-lg px-3 py-1.5 text-muted hover:bg-white hover:text-ink">
                {sec.title}
              </a>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 space-y-6">
          <div className="flex gap-4 rounded-3xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
            <AlertTriangle className="mt-0.5 size-6 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold">Important: check before you rent or buy.</p>
              <p className="mt-1 text-sm">
                {APP_NAME} only connects owners and customers. Inspect the vehicle or plot and verify all documents and
                ownership yourself. Every rental or purchase is at your own risk.
              </p>
            </div>
          </div>

          {sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="card scroll-mt-24 p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold">{sec.title}</h2>
              <div className="mt-4 space-y-3 leading-relaxed text-ink/80 [&_li]:pl-1 [&_strong]:text-ink [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {sec.body}
              </div>
            </section>
          ))}

          <section className="card flex gap-4 p-6 sm:p-8">
            <ShieldCheck className="mt-1 size-6 shrink-0 text-gold" />
            <div>
              <h2 className="font-display text-2xl font-semibold">Contact</h2>
              <p className="mt-2 text-ink/80">
                Questions about these terms, or want to report a listing? Contact us
                {s.email && (
                  <>
                    {" "}at <a href={`mailto:${s.email}`} className="font-semibold text-gold-dark underline">{s.email}</a>
                  </>
                )}
                {s.phone && <> or call <span className="whitespace-nowrap">+91 {s.phone}</span></>}.
              </p>
              <Link href="/explore" className="btn-dark mt-5">Browse listings</Link>
            </div>
          </section>
        </article>
      </div>
    </>
  );
}
