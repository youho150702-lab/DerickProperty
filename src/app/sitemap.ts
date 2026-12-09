import type { MetadataRoute } from "next";
import { allArticles } from "@/data/articles";
import { allListings, listingPath } from "@/data";
import { CATEGORY_LIST } from "@/lib/categories";
import { SITE_URL } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    ...CATEGORY_LIST.map((c) => ({
      url: `${SITE_URL}/${c.slug}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...allListings().map((l) => ({
      url: `${SITE_URL}${listingPath(l)}`,
      lastModified: new Date(l.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    })),
     { url: `${SITE_URL}/articles`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.7 },
    ...allArticles().map((a) => ({
      url: `${SITE_URL}/articles/${a.slug}`,
      lastModified: new Date(a.updatedAt ?? a.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
       })),
   { url: `${SITE_URL}/loan-calculator`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.6 },
  ];
}
