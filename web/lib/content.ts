// Content layer: reads from Sanity when SANITY_PROJECT_ID is set,
// otherwise (or while a document is still missing in Sanity) falls back
// to the bundled sample content so the site always builds. Both sources
// return the same shapes.
import { createClient, type SanityClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";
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
  shortName?: string;
  slug: string;
  programme: string[];
  description?: string;
};
export type Announcement = { title: string; date: string; summary: string };

// ---- Homepage sections -------------------------------------------------
export type Action = { label: string; href: string; external: boolean };
type SectionBase = { _key: string };
export type HeroSection = SectionBase & {
  _type: "heroSection";
  kicker?: string;
  heading: string;
  intro?: string;
  image?: { url: string; alt: string } | null;
  primaryAction?: Action | null;
  secondaryAction?: Action | null;
};
export type StatsSection = SectionBase & { _type: "statsSection"; heading?: string; items: (Highlight & { _key: string })[] };
export type DepartmentsSection = SectionBase & {
  _type: "departmentsSection";
  heading: string;
  intro?: string;
  linkLabel?: string;
  departments: Department[];
  total: number;
};
export type AnnouncementsSection = SectionBase & { _type: "announcementsSection"; heading: string; items: Announcement[] };
export type TextSection = SectionBase & { _type: "textSection"; heading: string; body: PortableTextBlock[]; action?: Action | null };
export type CtaSection = SectionBase & { _type: "ctaSection"; heading: string; text?: string; action?: Action | null };
export type HomeSection = HeroSection | StatsSection | DepartmentsSection | AnnouncementsSection | TextSection | CtaSection;
export type HomePage = { seoTitle?: string; seoDescription?: string; sections: HomeSection[] };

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

const imageBuilder = projectId ? createImageUrlBuilder({ projectId, dataset }) : null;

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

const DEPARTMENT_FIELDS = `name, shortName, "slug": slug.current, "programme": coalesce(programme, []), description`;

export async function getDepartments(): Promise<Department[]> {
  if (client) {
    const d = await client.fetch<Department[]>(
      `*[_type == "department"] | order(coalesce(sortOrder, order, 999) asc, name asc){${DEPARTMENT_FIELDS}}`
    );
    if (d.length) return d;
  }
  return [...sample.departments].sort((a, b) => a.sortOrder - b.sortOrder);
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

// ---- Homepage ----------------------------------------------------------
type RawAction = { label?: string; linkType?: string; page?: string; url?: string } | null | undefined;
type RawSection = Record<string, unknown> & { _key: string; _type: string; display?: string };

function toAction(a: RawAction): Action | null {
  if (!a?.label) return null;
  const external = a.linkType === "external";
  const href = external ? a.url : a.page;
  return href ? { label: a.label, href, external } : null;
}

const HOME_QUERY = `*[_type == "homePage" && _id == "homePage"][0]{
  seoTitle, seoDescription,
  sections[]{
    ...,
    _type == "heroSection" => {
      "image": select(defined(image.asset) => {"ref": image.asset._ref, "alt": coalesce(image.alt, ""), "hotspot": image.hotspot, "crop": image.crop})
    },
    _type == "departmentsSection" => {
      "chosen": departments[]->{${DEPARTMENT_FIELDS}}
    }
  }
}`;

// Resolves each section into exactly what its component renders: buttons
// become hrefs, the departments and announcements sections get their lists.
export async function getHomePage(): Promise<HomePage> {
  let raw: { seoTitle?: string; seoDescription?: string; sections?: RawSection[] } | null = null;
  if (client) raw = await client.fetch(HOME_QUERY);
  if (!raw?.sections?.length) raw = sample.homePage as unknown as typeof raw;

  const allDepartments = await getDepartments();
  const sections: HomeSection[] = [];
  for (const s of raw!.sections ?? []) {
    if (s.display === "hide") continue;
    switch (s._type) {
      case "heroSection": {
        const img = s.image as { ref: string; alt: string; hotspot?: object; crop?: object } | null | undefined;
        sections.push({
          _key: s._key,
          _type: "heroSection",
          kicker: s.kicker as string | undefined,
          heading: (s.heading as string) ?? "",
          intro: s.intro as string | undefined,
          image:
            img && imageBuilder
              ? { url: imageBuilder.image({ asset: { _ref: img.ref }, ...img }).width(1400).height(1020).fit("crop").auto("format").url(), alt: img.alt }
              : null,
          primaryAction: toAction(s.primaryAction as RawAction),
          secondaryAction: toAction(s.secondaryAction as RawAction),
        });
        break;
      }
      case "statsSection":
        sections.push({
          _key: s._key,
          _type: "statsSection",
          heading: s.heading as string | undefined,
          items: ((s.items as (Highlight & { _key: string })[]) ?? []).filter((i) => i?.value),
        });
        break;
      case "departmentsSection": {
        const chosen = ((s.chosen as (Department | null)[]) ?? []).filter(Boolean) as Department[];
        const list = s.selection === "chosen" ? chosen : allDepartments.slice(0, (s.limit as number) || 6);
        sections.push({
          _key: s._key,
          _type: "departmentsSection",
          heading: (s.heading as string) || "Departments",
          intro: s.intro as string | undefined,
          linkLabel: s.linkLabel as string | undefined,
          departments: list,
          total: allDepartments.length,
        });
        break;
      }
      case "announcementsSection":
        sections.push({
          _key: s._key,
          _type: "announcementsSection",
          heading: (s.heading as string) || "Announcements",
          items: await getAnnouncements((s.count as number) || 3),
        });
        break;
      case "textSection": {
        const body = s.body as (PortableTextBlock | string)[] | undefined;
        sections.push({
          _key: s._key,
          _type: "textSection",
          heading: (s.heading as string) ?? "",
          body: body?.length && typeof body[0] === "string" ? toBlocks(body as string[]) : ((body as PortableTextBlock[]) ?? []),
          action: toAction(s.action as RawAction),
        });
        break;
      }
      case "ctaSection":
        sections.push({
          _key: s._key,
          _type: "ctaSection",
          heading: (s.heading as string) ?? "",
          text: s.text as string | undefined,
          action: toAction(s.action as RawAction),
        });
        break;
    }
  }
  return { seoTitle: raw!.seoTitle || undefined, seoDescription: raw!.seoDescription, sections };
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
