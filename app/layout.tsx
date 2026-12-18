import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, EB_Garamond, Great_Vibes, Libre_Caslon_Text } from "next/font/google";
import { Effects } from "@/components/Effects";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Sprite } from "@/components/Sprite";
import { site } from "@/lib/site";
import "./globals.css";

const caslon = Libre_Caslon_Text({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-caslon", display: "swap" });
const garamond = EB_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-garamond", display: "swap" });
const vibes = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-vibes", display: "swap" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: "700", variable: "--font-cormorant", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  authors: [{ name: site.name }],
  keywords: ["Dr. Palema Cook", "As a Man Thinketh", "Think Big and Live Abundantly", "author", "inspirational speaker"],
  icons: { icon: "/images/favicon.png", apple: "/images/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [{ url: site.logo, alt: site.name }],
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description, images: [site.logo] },
};

export const viewport: Viewport = {
  themeColor: "#1E4433",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${caslon.variable} ${garamond.variable} ${vibes.variable} ${cormorant.variable}`}>
      <body>
        <Sprite />
        <SiteHeader />
        <main>{children}</main>
        <SiteFooter />
        <Effects />
      </body>
    </html>
  );
}
