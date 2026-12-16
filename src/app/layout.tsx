import type { Metadata } from "next";
import GlobalCursor from "@/components/GlobalCursor";
import { SiteContentProvider } from "@/components/SiteContentProvider";
import { internationalPhone } from "@/lib/contact";
import { getSiteOverrides } from "@/lib/server/site-content";
import { buildSiteContent } from "@/lib/site-content";
import { defaultDescription, getSiteUrl, ogImagePath, siteName } from "@/lib/site-url";
import "./globals.css";

const siteUrl = getSiteUrl();

/* Saving in the dashboard refreshes every page at once. This is the safety net for a build that could not read the database. */
export const revalidate = 3600;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "LVMR Group | Propreté et interventions techniques en Île-de-France", template: "%s — LVMR Group" },
  description: "LVMR Group accompagne les professionnels en propreté haut de gamme, remise en état et interventions techniques spécialisées en Île-de-France.",
  icons: {
    icon: [{ url: "/favicon.ico", sizes: "any" }],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    siteName,
    title: "LVMR Group | L'excellence en toutes circonstances",
    description: defaultDescription,
    type: "website",
    locale: "fr_FR",
    images: [
      {
        url: ogImagePath,
        width: 1200,
        height: 630,
        alt: "LVMR Group — Propreté & Environnement en Île-de-France",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LVMR Group | L'excellence en toutes circonstances",
    description: defaultDescription,
    images: [ogImagePath],
  },
  robots: { index: true, follow: true },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const overrides = await getSiteOverrides();
  const { contact } = buildSiteContent(overrides);
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl,
    logo: `${siteUrl}/branding/group/png/group-icon.png`,
    description: defaultDescription,
    address: {
      "@type": "PostalAddress",
      streetAddress: contact.street,
      addressLocality: contact.city,
      postalCode: contact.postalCode,
      addressCountry: "FR",
    },
    telephone: internationalPhone(contact.phone),
    areaServed: "Île-de-France",
  };

  return (
    <html lang="fr">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c") }}
        />
        <SiteContentProvider overrides={overrides}>{children}</SiteContentProvider>
        <GlobalCursor />
      </body>
    </html>
  );
}
