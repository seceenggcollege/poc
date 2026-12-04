import type { MetadataRoute } from "next";
import { getPageSlugs } from "@/lib/content";

export const dynamic = "force-static";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sece.ac.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = await getPageSlugs();
  return ["/", ...slugs.map((s) => `/${s}/`)].map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
