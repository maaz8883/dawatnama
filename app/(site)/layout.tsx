import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ScrollReveal from "@/components/ScrollReveal";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { fontVars } from "@/lib/fonts";
import { siteMetadata } from "@/lib/site-metadata";
import "../globals.css";
import "../experience.css";
import "../gulzaar.css";
import "../savedate.css";
import "../home.css";
import "../order.css";

export const metadata = siteMetadata;

/** Root layout of the public website (marketing pages, customer login and dashboard). */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <WhatsAppFloat />
        <ScrollReveal />
      </body>
    </html>
  );
}
