import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import { fontVars } from "@/lib/fonts";
import "./globals.css";
import "./home.css";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** 404 for URLs that match no page at all (the app has several root layouts, so this one brings its own). */
export default function GlobalNotFound() {
  return (
    <html lang="en" className={fontVars}>
      <body>
        <Header />
        <main>
          <section className="section">
            <div className="container narrow center">
              <h1>Page not found</h1>
              <p className="lead">This page doesn&apos;t exist, or the link has changed.</p>
              <a className="btn" href="/designs">Browse designs</a>
            </div>
          </section>
        </main>
        <Footer />
      </body>
    </html>
  );
}
