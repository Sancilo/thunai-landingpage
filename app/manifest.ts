import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

/** Name, colours and icons for "Add to Home screen" on Android (and Chrome's tab/app icons). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: SITE.name,
    description: SITE.description,
    start_url: "/",
    display: "browser", // a website, not an installable app
    background_color: "#F8F5EF",
    theme_color: "#F8F5EF",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
