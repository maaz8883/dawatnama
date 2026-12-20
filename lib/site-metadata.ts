import type { Metadata } from "next";
import { site } from "@/lib/site";

export const siteMetadata: Metadata = {
  metadataBase: new URL(`https://${site.domain}`),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description:
    "Beautiful animated digital invitations for Mehndi, Baraat, Walima and birthdays. Personalise online and share on WhatsApp.",
};
