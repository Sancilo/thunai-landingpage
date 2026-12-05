import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date("2026-12-05");
  const legal = ["privacy-policy", "terms-and-conditions", "cookie-policy", "parent-consent", "data-deletion", "contact"];
  return [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...legal.map(p => ({ url: `${SITE.url}/${p}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
