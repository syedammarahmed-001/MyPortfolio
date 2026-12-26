import type { Metadata, Viewport } from "next";
import { Footer, Header } from "@/components/header";
import { site } from "@/lib/site";
import "./globals.css";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
export const viewport: Viewport = { themeColor: "#0a0b0e", colorScheme: "dark" };
export const metadata: Metadata = {
  metadataBase: new URL(base),
  title: { default: `${site.name} | Digital Transformation, BI and AI Solutions`, template: `%s | ${site.name}` },
  description: site.intro,
  openGraph: { type: "website", siteName: site.name, title: site.name, description: site.tagline, images: ["/line-wide.jpg"] },
  twitter: { card: "summary_large_image" },
};
const person = { "@context": "https://schema.org", "@type": "Person", name: site.name, jobTitle: "Data Management Specialist", worksFor: { "@type": "Organization", name: "Le Chocolat" }, sameAs: [site.linkedin, site.github].filter(Boolean) };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth"><body>
      <div className="curtain" aria-hidden />
      <Header />{children}<Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
    </body></html>
  );
}
