import type { Metadata } from "next";
import { SkipToContent } from "@/components/SkipToContent";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getSchoolSettings } from "@/lib/school";
import "./globals.css";
import "./fonts.css";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSchoolSettings();
  return {
    metadataBase: new URL(settings.siteUrl),
    title: { default: settings.title, template: `%s | ${settings.title}` },
    description: settings.description,
    ...(settings.favicon?.asset?.url
      ? { icons: { icon: settings.favicon.asset.url } }
      : {}),
    openGraph: { type: "website", locale: "en_CA", siteName: settings.title },
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await getSchoolSettings();
  const organization = {
    "@context": "https://schema.org",
    "@type": "School",
    name: settings.title,
    url: settings.siteUrl,
    telephone: settings.phone,
    email: settings.email,
    address: settings.address,
    ...(settings.logo?.asset?.url ? { logo: settings.logo.asset.url } : {}),
  };
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://cdn.sanity.io" />
        <link rel="preconnect" href="https://form.jotform.com" />
      </head>
      <body id="top">
        <SkipToContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
          }}
        />
        <Header siteSettings={settings} />
        <div id="main-content" tabIndex={-1}>{children}</div>
        <Footer siteSettings={settings} />
      </body>
    </html>
  );
}
