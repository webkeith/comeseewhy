import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { site } from "@/content/site";
import "./globals.css";
import { allowIndexing } from "@/lib/indexing";

const fraunces = localFont({
  src: [
    { path: "../fonts/fraunces-latin-opsz-normal.woff2", style: "normal", weight: "100 900" },
    { path: "../fonts/fraunces-latin-opsz-italic.woff2", style: "italic", weight: "100 900" },
  ],
  variable: "--font-fraunces",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const workSans = localFont({
  src: [{ path: "../fonts/work-sans-latin-wght-normal.woff2", style: "normal", weight: "100 900" }],
  variable: "--font-work-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.comeseewhy.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  robots: allowIndexing ? { index: true, follow: true } : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
  title: { default: site.title, template: "%s | Come See Why" },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  icons: { icon: site.logo.light.src, apple: site.logo.light.src },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#f7f2e8",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${workSans.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
