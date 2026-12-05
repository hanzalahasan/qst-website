import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { SITE_NAME, SITE_URL } from "@/lib/format";
import "./globals.css";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Professional Training in Kathmandu, Nepal`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Health and safety, first aid, food safety and ISO training in Kathmandu. Classroom and online courses with certificates, from QST Training Center Nepal.",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_NP",
    images: ["/qst-logo.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#1b2a52",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${montserrat.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>{children}</body>
    </html>
  );
}
