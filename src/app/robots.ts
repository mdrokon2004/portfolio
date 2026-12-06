import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/data/portfolio";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = SITE_CONFIG.isProductionConfigured
    ? SITE_CONFIG.productionUrl
    : SITE_CONFIG.proposedUrl;

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
