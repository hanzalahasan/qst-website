import { EnquirySection } from "@/components/enquiry-section";
import { HideOnPaths } from "@/components/hide-on-paths";
import { Footer, Header, StickyContactBar } from "@/components/site-chrome";
import { getSettings } from "@/lib/data";
import { SITE_NAME, SITE_URL } from "@/lib/format";
import { JsonLd } from "@/components/json-ld";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const settings = await getSettings();

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      {/* The corporate page has the form in its hero instead */}
      <HideOnPaths paths={["/corporate-training"]}>
        <EnquirySection />
      </HideOnPaths>
      <Footer />
      <StickyContactBar />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": ["EducationalOrganization", "LocalBusiness"],
          "@id": `${SITE_URL}/#organization`,
          name: SITE_NAME,
          url: SITE_URL,
          logo: `${SITE_URL}/qst-logo.png`,
          image: `${SITE_URL}/qst-logo.png`,
          telephone: settings.phone || undefined,
          email: settings.email || undefined,
          address: {
            "@type": "PostalAddress",
            streetAddress: "Gahana Pokhari, Naxal",
            addressLocality: "Kathmandu",
            addressCountry: "NP",
          },
          sameAs: [settings.facebook_url, settings.instagram_url, settings.linkedin_url].filter(
            Boolean,
          ),
        }}
      />
    </>
  );
}
