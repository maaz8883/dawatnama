import { Cormorant_Garamond, Great_Vibes, Inter, Noto_Nastaliq_Urdu, Playfair_Display } from "next/font/google";

const serif = Playfair_Display({ subsets: ["latin"], variable: "--font-serif" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const script = Great_Vibes({ subsets: ["latin"], weight: "400", variable: "--font-script" });
// Large (230 KB) and only for Urdu text: not preloaded; the browser fetches it when Urdu is on the page.
const urdu = Noto_Nastaliq_Urdu({ subsets: ["arabic"], weight: ["400", "600"], variable: "--font-urdu", preload: false });

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-display" });

/** Class names that define the site's font CSS variables; put them on <html>. */
export const fontVars = `${serif.variable} ${sans.variable} ${script.variable} ${urdu.variable} ${display.variable}`;
