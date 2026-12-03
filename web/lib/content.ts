// Content layer: reads from Sanity when SANITY_PROJECT_ID is set,
// otherwise (or while the Sanity dataset is still empty) falls back to
// the bundled sample content so the site always builds. Both sources
// return the same shapes.
import { createClient, type SanityClient } from "@sanity/client";
import type { PortableTextBlock } from "@portabletext/react";
import sample from "@/content/sample.json";

export type Highlight = { value: string; label: string };
export type Step = { title: string; text: string };
export type SiteSettings = {
  title: string;
  shortTitle: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  admissionsBanner?: string;
};
export type Page = {
  slug: string;
  title: string;
  kicker?: string;
  heading: string;
  intro?: string;
  body: PortableTextBlock[];
  highlights: Highlight[];
  steps: Step[];
  seoDescription?: string;
};
export type Department = {
  name: string;
  slug: string;
  programme: string[];
  description: string;
};
export type Announcement = { title: string; date: string; summary: string };

const projectId = process.env.SANITY_PROJECT_ID;
const dataset = process.env.SANITY_DATASET || "production";

export const contentSource: "sanity" | "sample" = projectId ? "sanity" : "sample";

const client: SanityClient | null = projectId
  ? createClient({
      projectId,
      dataset,
      apiVersion: "2026-12-01",
      useCdn: false, // build-time fetch: always the latest published content
      token: process.env.SANITY_READ_TOKEN, // only needed for a private dataset
      perspective: "published",
    })
  : null;

// Turn plain paragraphs from the sample file into Portable Text blocks,
// the same format Sanity's rich-text field returns.
export function toBlocks(paragraphs: string[] = []): PortableTextBlock[] {
  return paragraphs.map((text, i) => ({
    _type: "block",
    _key: `p${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `s${i}`, text, marks: [] }],
  }));
}

export async function getSettings(): Promise<SiteSettings> {
  if (client) {
    const s = await client.fetch<SiteSettings | null>(
      `*[_type == "siteSettings"][0]{title, shortTitle, tagline, address, phone, email, admissionsBanner}`
    );
    if (s) return s;
  }
  return sample.siteSettings;
}

export async function getPage(slug: string): Promise<Page> {
  if (client) {
    const p = await client.fetch<Page | null>(
      `*[_type == "page" && slug.current == $slug][0]{
        "slug": slug.current, title, kicker, heading, intro,
        "body": coalesce(body, []), "highlights": coalesce(highlights, []),
        "steps": coalesce(steps, []), seoDescription
      }`,
      { slug }
    );
    if (p) return p;
  }
  const p = sample.pages.find((x) => x.slug === slug);
  if (!p) throw new Error(`No page with slug "${slug}"`);
  return { ...p, body: toBlocks(p.body), steps: (p as { steps?: Step[] }).steps ?? [] };
}

export async function getDepartments(): Promise<Department[]> {
  if (client) {
    const d = await client.fetch<Department[]>(
      `*[_type == "department"] | order(order asc){name, "slug": slug.current, "programme": coalesce(programme, []), description}`
    );
    if (d.length) return d;
  }
  return [...sample.departments].sort((a, b) => a.order - b.order);
}

export async function getAnnouncements(limit = 3): Promise<Announcement[]> {
  if (client) {
    const a = await client.fetch<Announcement[]>(
      `*[_type == "announcement"] | order(date desc)[0...$limit]{title, date, summary}`,
      { limit }
    );
    if (a.length) return a;
  }
  return [...sample.announcements].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
