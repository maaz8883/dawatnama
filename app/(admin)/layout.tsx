import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@tabler/core/dist/css/tabler.min.css";
import "./admin.css";

const inter = Inter({ subsets: ["latin"], variable: "--admin-font" });

export const metadata: Metadata = {
  title: { default: "Admin | DawatBhejo", template: "%s | DawatBhejo Admin" },
  robots: { index: false, follow: false },
};

/** Root layout of the admin panel: its own theme (Tabler, built on Bootstrap 5), nothing from the public site. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
