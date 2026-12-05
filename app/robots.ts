import type { MetadataRoute } from "next";
import { SITE, isProductionSite } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  // Only the real domain is indexable — previews and local builds stay out of search.
  if (!isProductionSite) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${SITE.url}/sitemap.xml`,
    host: SITE.url,
  };
}
