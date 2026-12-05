import type { Metadata } from "next";
import { ClockIcon, MailIcon, PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";
import { PageHeader } from "@/components/page-header";
import { getSettings } from "@/lib/data";
import { mailLink, telLink, whatsappLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact QST Training Center, Gahana Pokhari, Naxal, Kathmandu. Call, WhatsApp, email or send an enquiry about any course.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const settings = await getSettings();
  const tel = telLink(settings);
  const wa = whatsappLink(settings);
  const mail = mailLink(settings);

  const items = [
    settings.address && {
      icon: <PinIcon />,
      label: "Visit",
      value: settings.address,
      href: settings.map_url,
      action: "Get directions",
    },
    tel && { icon: <PhoneIcon />, label: "Call", value: settings.phone, href: tel, action: "Call now" },
    wa && {
      icon: <WhatsAppIcon />,
      label: "WhatsApp",
      value: settings.whatsapp || settings.phone,
      href: wa,
      action: "Start a chat",
    },
    mail && {
      icon: <MailIcon />,
      label: "Email",
      value: settings.email,
      href: mail,
      action: "Send an email",
    },
    settings.hours && { icon: <ClockIcon />, label: "Hours", value: settings.hours },
  ].filter((item) => !!item);

  return (
    <>
      <PageHeader
        crumbs={[{ label: "Contact" }]}
        eyebrow="Contact"
        title="Get in touch"
        intro="Reach us whichever way suits you, or use the enquiry form below."
      />
      <section className="container-page py-14 sm:py-20">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.label} className="card flex flex-col p-6">
              <span className="text-crimson">{item.icon}</span>
              <h2 className="eyebrow mt-4">{item.label}</h2>
              <p className="mt-2 text-sm leading-6 font-medium">{item.value}</p>
              {"href" in item && item.href && (
                <a
                  href={item.href}
                  {...(item.href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})}
                  className="mt-auto pt-4 text-sm font-semibold text-brand"
                >
                  {item.action}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
