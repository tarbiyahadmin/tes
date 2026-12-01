import type { Metadata } from "next";
import { Amiri, Noto_Naskh_Arabic, Poppins } from "next/font/google";
import { SkipToContent } from "@/components/SkipToContent";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { GlobalGrain } from "@/components/layout/GlobalGrain";
import { SiteAtmosphere } from "@/components/layout/SiteAtmosphere";
import { JsonLdOrganization } from "@/components/JsonLdOrganization";
import { MetaPixel } from "@/components/MetaPixel";
import { getSiteSettings } from "@/lib/sanityQueries";
import { DEFAULT_META_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/brand";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-poppins",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-amiri",
  display: "swap",
});

const notoNaskh = Noto_Naskh_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-naskh",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | Islamic Weekend School in Milton`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_META_DESCRIPTION,
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "en_CA",
    siteName: SITE_NAME,
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const siteSettings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${poppins.variable} ${amiri.variable} ${notoNaskh.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://form.jotform.com" />
        <link rel="preconnect" href="https://cdn.jotfor.ms" crossOrigin="" />
        <link rel="preconnect" href="https://cdn.sanity.io" crossOrigin="" />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <MetaPixel />
        <SkipToContent />
        <JsonLdOrganization siteSettings={siteSettings} />
        <div className="relative flex min-h-screen flex-1 flex-col">
          <SiteAtmosphere />
          <GlobalGrain />
          <Header siteSettings={{ navLinks: siteSettings?.navLinks }} />
          <div id="main-content" className="relative z-10 flex-1" tabIndex={-1}>
            {children}
          </div>
          <Footer siteSettings={siteSettings} />
        </div>
      </body>
    </html>
  );
}
