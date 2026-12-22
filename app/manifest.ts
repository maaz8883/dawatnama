import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

/** Lets phones add the site to the home screen with the DawatBhejo icon. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: "Animated digital invitations for weddings and birthdays.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6ec",
    theme_color: "#7a0f1f",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
