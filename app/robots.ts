import type { MetadataRoute } from "next";

/** Search engines may list the public site, never families' invitations or customers' and admins' pages. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/i/", "/photo/", "/dashboard", "/login", "/admin", "/admin-preview/", "/buy/", "/try/"] }],
  };
}
