import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Inter_Tight,
  Noto_Serif_Tamil,
  Noto_Serif_Malayalam,
  Noto_Serif_Telugu,
  Noto_Serif_Kannada,
  Noto_Serif_Devanagari,
  Noto_Serif_Bengali,
} from "next/font/google";
import { Analytics } from "@/components/Analytics";
import { CookieConsentProvider } from "@/components/consent/CookieConsent";
import { MotionProvider } from "@/components/ui/MotionProvider";
import { SITE, isProductionSite } from "@/lib/site";
import "./globals.css";
import "@/styles/phone.css";
import "@/styles/hero.css";
import "@/styles/demo.css";
import "@/styles/how.css";
import "@/styles/features.css";
import "@/styles/dashboard.css";
import "@/styles/early-access.css";
import "@/styles/art.css";
import "@/styles/legal.css";

/* Latin: a warm editorial serif for display, a clean humanist sans for text */
const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});
const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight", display: "swap" });

/* Native scripts — each language renders in a typeface designed for it,
   matched to Fraunces' serif voice. Applied automatically via :lang(). */
const ta = Noto_Serif_Tamil({ subsets: ["tamil"], variable: "--font-ta", display: "swap" });
// Only Tamil is preloaded (the headline uses அம்மா). The other scripts load on
// first use — they never compete with the hero for bandwidth on mobile.
const ml = Noto_Serif_Malayalam({ subsets: ["malayalam"], variable: "--font-ml", display: "swap", preload: false });
const te = Noto_Serif_Telugu({ subsets: ["telugu"], variable: "--font-te", display: "swap", preload: false });
const kn = Noto_Serif_Kannada({ subsets: ["kannada"], variable: "--font-kn", display: "swap", preload: false });
const hi = Noto_Serif_Devanagari({ subsets: ["devanagari"], variable: "--font-hi", display: "swap", preload: false });
const bn = Noto_Serif_Bengali({ subsets: ["bengali"], variable: "--font-bn", display: "swap", preload: false }); // the demo's Bengali call

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: SITE.title,
  description: SITE.description,
  keywords: [...SITE.keywords],
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  // previews and local builds are never indexed; only the real domain is
  robots: isProductionSite ? { index: true, follow: true } : { index: false, follow: false },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE.name,
    locale: SITE.locale,
    title: "Thunai — A little care can mean everything to Amma",
    description: SITE.description,
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Thunai — a little care can mean everything to அம்மா. Daily check-ins and gentle medicine reminders in your parents' language." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Thunai — A little care can mean everything to Amma",
    description: SITE.description,
    images: ["/og.jpg"],
  },
  // icons: app/favicon.ico, app/icon.png and app/apple-icon.png (the Thunai logo), plus app/manifest.ts
  category: "health & family care",
};

export const viewport: Viewport = {
  themeColor: "#F8F5EF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [fraunces, interTight, ta, ml, te, kn, hi, bn].map(f => f.variable).join(" ");
  return (
    <html lang="en-IN" className={fonts}>
      <body>
        <CookieConsentProvider>
          <MotionProvider>{children}</MotionProvider>
          <Analytics />
        </CookieConsentProvider>
      </body>
    </html>
  );
}
