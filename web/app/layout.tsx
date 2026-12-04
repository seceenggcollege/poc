import type { Metadata } from "next";
import "./globals.css";
import { getFooter, getHeader, getSettings } from "@/lib/content";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sece.ac.in";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(siteUrl),
    title: { default: s.title, template: `%s | ${s.shortTitle}` },
    description: s.tagline,
    openGraph: { siteName: s.title, type: "website", locale: "en_IN" },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, header, footer] = await Promise.all([getSettings(), getHeader(), getFooter()]);
  // Structured data so Google and AI search engines know this is a college.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: settings.title,
    alternateName: settings.shortTitle,
    url: siteUrl,
    ...(settings.logo ? { logo: settings.logo.url } : {}),
    email: settings.email,
    telephone: settings.phone,
    address: { "@type": "PostalAddress", streetAddress: settings.address, addressCountry: "IN" },
    sameAs: footer.social.map((s) => s.url),
  };
  return (
    <html lang="en-IN">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Source+Serif+4:opsz,wght@8..60,600&display=swap"
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>
        <SiteHeader settings={settings} header={header} />
        <main id="main">{children}</main>
        <SiteFooter settings={settings} footer={footer} />
      </body>
    </html>
  );
}
