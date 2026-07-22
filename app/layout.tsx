import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const manrope = Manrope({ variable: "--font-sans", subsets: ["latin"] });
const cormorant = Cormorant_Garamond({ variable: "--font-serif", subsets: ["latin"], weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://efratah.et"),
  title: { default: "EFRATAH — Ethiopia, through my eyes", template: "%s — EFRATAH" },
  description: "I document Ethiopian culture, places and people through an evolving creative journey.",
  alternates: { canonical: "/" },
  openGraph: { title: "EFRATAH — Ethiopia, through my eyes", description: "Culture, places and people—told through my journey.", url: "https://efratah.et", siteName: "EFRATAH", locale: "en_ET", type: "website" },
  twitter: { card: "summary", title: "EFRATAH", description: "Ethiopia, through my eyes." },
  icons: { icon: "/favicon.png", shortcut: "/favicon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${cormorant.variable}`}>
        <a className="skip-link" href="#main">Skip to content</a>
        <Header />
        {children}
        <Footer />
        <script src="/cms-client.js?v=20260723-1" defer />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Person", name: "Efrata Nabiyu", alternateName: "EFRATAH", url: "https://efratah.et" }) }} />
      </body>
    </html>
  );
}
