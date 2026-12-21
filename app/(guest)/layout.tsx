import { fontVars } from "@/lib/fonts";
import { siteMetadata } from "@/lib/site-metadata";
import "../globals.css";
import "../experience.css";
import "../gulzaar.css";
import "../savedate.css";

export const metadata = siteMetadata;

/** Root layout of the pages guests open (the invitation itself): no site header or footer. */
export default function GuestLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVars}>
      <body>{children}</body>
    </html>
  );
}
