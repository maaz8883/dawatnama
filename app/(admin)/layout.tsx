import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "@tabler/core/dist/css/tabler.min.css";
import "./admin.css";

const inter = Inter({ subsets: ["latin"], variable: "--admin-font" });

export const metadata: Metadata = {
  title: { default: "Admin | DawatBhejo", template: "%s | DawatBhejo Admin" },
  robots: { index: false, follow: false },
};

// Applies the saved light/dark choice before the page paints, so it never flashes.
const themeScript = `try{var t=localStorage.getItem("dawat-admin-theme");if(t==="dark"||t==="light")document.documentElement.setAttribute("data-bs-theme",t)}catch(e){}`;

/** Root layout of the admin panel: its own theme (Tabler, built on Bootstrap 5), nothing from the public site. */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable} data-bs-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
