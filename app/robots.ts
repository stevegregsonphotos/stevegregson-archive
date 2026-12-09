import type { MetadataRoute } from "next";

// Meta's AI crawlers fetched ~17,000 pages a day (Dec 2026), most of the
// site's Vercel usage, for no benefit. Blocked here and in the Vercel
// Firewall. Meta's link-preview fetcher (facebookexternalhit) is NOT blocked,
// so shared links still show a preview.
const BLOCKED_BOTS = ["meta-webindexer", "meta-externalagent", "meta-externalfetcher"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: BLOCKED_BOTS, disallow: "/" },
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
        ],
      },
    ],
    sitemap: "https://www.stevegregson.com/sitemap.xml",
    host: "https://www.stevegregson.com",
  };
}
