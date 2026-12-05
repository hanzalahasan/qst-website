import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How QST Training Center handles the personal details you send us.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHeader crumbs={[{ label: "Privacy" }]} title="Privacy" />
      <section className="container-page py-14 sm:py-20">
        <div className="prose-body max-w-2xl space-y-5">
          <p>
            When you send an enquiry through this website we collect the details you enter: your
            name, phone number, email address if you give one, the course you are interested in
            and your message.
          </p>
          <p>
            We use these details only to reply to your enquiry and to arrange your training. We do
            not sell them or pass them to anyone outside QST Training Center and its sister centre
            in Qatar.
          </p>
          <p>
            If you would like us to correct or delete the details we hold about you, contact us
            using the details at the foot of this page.
          </p>
        </div>
      </section>
    </>
  );
}
