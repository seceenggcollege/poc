import type { MetadataRoute } from "next";

export const dynamic = "force-static";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sece.ac.in";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/about/", "/departments/", "/admissions/", "/contact/"].map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
