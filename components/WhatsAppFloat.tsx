"use client";

import { usePathname } from "next/navigation";
import { site, whatsappLink } from "@/lib/site";

/** A small "Ask us" WhatsApp button in the corner of every page, except inside the full-screen editor. */
export default function WhatsAppFloat() {
  const path = usePathname() ?? "/";
  if (path.startsWith("/try")) return null;
  const design = path.match(/^\/(?:designs|buy)\/([^/]+)/)?.[1];
  const text = design
    ? `Assalam o Alaikum, I have a question about the ${design.replace(/-/g, " ")} design.`
    : `Assalam o Alaikum! I'd like to know more about ${site.name} invitations.`;
  return (
    <a className="dd-ask" href={whatsappLink(text)} target="_blank" rel="noreferrer" aria-label="Ask us on WhatsApp">
      <span>Ask us</span>
    </a>
  );
}
