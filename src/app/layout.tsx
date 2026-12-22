import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Inter, Nunito } from "next/font/google";
import { AccessTools } from "@/components/AccessTools";
import { Cookies } from "@/components/Cookies";
import { Feedback } from "@/components/Feedback";
import { GlossaryTips } from "@/components/GlossaryTips";
import { LiveChat } from "@/components/LiveChat";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ACCESS_BOOT, LOGIN_BOOT } from "@/lib/access";
import { EMERGENCY_BOOT } from "@/lib/emergency";
import { SITE_LIVE } from "@/lib/review";
import "@/styles/site.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--inter" });
const nunito = Nunito({ subsets: ["latin"], weight: "700", variable: "--nunito" });
/** for visitors who switch on easier letters; fetched only then */
const easy = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], variable: "--easy", preload: false });

export const metadata: Metadata = {
  title: { default: "IBD Foundation", template: "%s | IBD Foundation" },
  description: "Free, independent education for people living with Crohn's disease, ulcerative colitis and microscopic colitis, and the people who care for them.",
  robots: { index: SITE_LIVE },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" dir="ltr" className={`${inter.variable} ${nunito.variable} ${easy.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EMERGENCY_BOOT + ";" + ACCESS_BOOT + ";" + LOGIN_BOOT }} />
      </head>
      <body>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <GlossaryTips />
        <Feedback />
        <LiveChat />
        <AccessTools />
        <Cookies />
      </body>
    </html>
  );
}
