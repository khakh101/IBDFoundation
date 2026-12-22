import type { Metadata } from "next";
import { Inter, Nunito } from "next/font/google";
import { GlossaryTips } from "@/components/GlossaryTips";
import { LiveChat } from "@/components/LiveChat";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { EMERGENCY_BOOT } from "@/lib/emergency";
import { SITE_LIVE } from "@/lib/review";
import "@/styles/site.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--inter" });
const nunito = Nunito({ subsets: ["latin"], weight: "700", variable: "--nunito" });

export const metadata: Metadata = {
  title: { default: "IBD Foundation", template: "%s | IBD Foundation" },
  description: "Free, independent education for people living with Crohn's disease, ulcerative colitis and microscopic colitis, and the people who care for them.",
  robots: { index: SITE_LIVE },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" dir="ltr" className={`${inter.variable} ${nunito.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EMERGENCY_BOOT }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <GlossaryTips />
        <LiveChat />
      </body>
    </html>
  );
}
