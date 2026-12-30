import type { MetadataRoute } from "next";

import { getSiteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();

  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // "/quiz?" is the creation form with a topic filled in: every category
      // page links to many of them, and each crawl is a server render. The
      // bare /quiz and the category pages stay open.
      disallow: ["/api/", "/account", "/dashboard", "/history", "/quiz/mistakes", "/quiz?"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
