// Content layer. Everything the site shows comes from Sanity when
// SANITY_PROJECT_ID is set: settings, header, footer, homepage, pages,
// departments and announcements. Anything not yet created in Sanity falls
// back to the bundled sample content, so the site always builds.
import { createClient, type SanityClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";
import type { PortableTextBlock } from "@portabletext/react";
import sample from "@/content/sample.json";

// ---- Shapes the components receive --------------------------------------
export type Img = { url: string; alt: string; width: number; height: number };
export type Action = { label: string; href: string; external: boolean };
export type NavItem = { key: string; action: Action; children: Action[] };
export type SiteSettings = {
  title: string;
  shortTitle: string;
  tagline: string;
  logo: Img | null;
  address: string;
  phone: string;
  email: string;
  banner: { text: string; action: Action | null } | null;
};
export type Header = { menu: NavItem[]; button: Action | null };
export type Footer = {
  logo: Img | null;
  about?: string;
  columns: { key: string; heading: string; links: Action[] }[];
  badges: { key: string; image: Img; url?: string }[];
  social: { key: string; platform: string; url: string }[];
  copyright?: string;
  legalLinks: Action[];
};
export type Department = { name: string; shortName?: string; slug: string; programme: string[]; description?: string; image: Img | null };
export type Announcement = { key: string; title: string; date: string; summary?: string; image: Img | null; action: Action | null };
export type Highlight = { _key: string; value: string; label: string };

type Base = { _key: string };
export type HeroSection = Base & { _type: "heroSection"; kicker?: string; heading: string; intro?: string; image: Img | null; primaryAction: Action | null; secondaryAction: Action | null };
export type StatsSection = Base & { _type: "statsSection"; heading?: string; image: Img | null; items: Highlight[] };
export type DepartmentsSection = Base & { _type: "departmentsSection"; heading: string; intro?: string; linkLabel?: string; departments: Department[]; total: number };
export type AnnouncementsSection = Base & { _type: "announcementsSection"; heading: string; items: Announcement[] };
export type TextSection = Base & { _type: "textSection"; heading: string; body: PortableTextBlock[]; image: Img | null; imagePosition: "left" | "right"; action: Action | null };
export type StepsSection = Base & { _type: "stepsSection"; heading: string; steps: { _key: string; title: string; text?: string }[]; noteHeading?: string; note: PortableTextBlock[]; image: Img | null; action: Action | null };
export type ContactSection = Base & { _type: "contactSection"; heading?: string; mapUrl?: string; image: Img | null; noteHeading?: string; note: PortableTextBlock[] };
export type CtaSection = Base & { _type: "ctaSection"; heading: string; text?: string; image: Img | null; action: Action | null };
export type Section = HeroSection | StatsSection | DepartmentsSection | AnnouncementsSection | TextSection | StepsSection | ContactSection | CtaSection;
export type PageHeader = { kicker?: string; heading: string; intro?: string; image: Img | null };
export type Page = { slug: string; title: string; header: PageHeader | null; sections: Section[]; seoTitle?: string; seoDescription?: string };

// ---- Sanity client -----------------------------------------------------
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

async function fetchOrNull<T>(query: string, params: Record<string, unknown> = {}): Promise<T | null> {
  if (!client) return null;
  return client.fetch<T>(query, params);
}

// ---- GROQ fragments ----------------------------------------------------
const IMG = `{"ref": asset._ref, alt, hotspot, crop}`;
const LINK = `{label, linkType, url, "to": internalPage->{_type, "slug": slug.current}}`;
const DEPT = `name, shortName, "slug": slug.current, "programme": coalesce(programme, []), description, image${IMG}`;
const SECTIONS = `sections[]{
  ...,
  image${IMG},
  primaryAction${LINK}, secondaryAction${LINK}, action${LINK},
  _type == "departmentsSection" => { "chosen": departments[]->{${DEPT}} }
}`;

// ---- Converters --------------------------------------------------------
type RawImg = { ref?: string; alt?: string; hotspot?: object; crop?: object } | null | undefined;
type RawLink = { label?: string; linkType?: string; url?: string; page?: string; to?: { _type: string; slug?: string } | null } | null | undefined;
type Raw = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

// Image URLs come from Sanity's CDN, cropped to the size each slot needs.
function toImg(raw: RawImg, width: number, height?: number): Img | null {
  if (!raw?.ref || !imageBuilder) return null;
  const [, , dims] = raw.ref.split("-"); // image-<id>-<w>x<h>-<ext>
  const [w, h] = (dims ?? "1x1").split("x").map(Number);
  const outH = height ?? Math.round((width * h) / w);
  let b = imageBuilder.image({ asset: { _ref: raw.ref }, hotspot: raw.hotspot, crop: raw.crop } as never).width(width).auto("format");
  if (height) b = b.height(height).fit("crop");
  return { url: b.url(), alt: raw.alt ?? "", width, height: outH };
}

export function toAction(a: RawLink): Action | null {
  if (!a?.label) return null;
  if (a.linkType === "external") return a.url ? { label: a.label, href: a.url, external: true } : null;
  const slug = a.to ? (a.to._type === "homePage" ? "" : a.to.slug) : a.page === "home" ? "" : a.page;
  if (slug === undefined || slug === null) return null;
  return { label: a.label, href: slug ? `/${slug}/` : "/", external: false };
}
const actions = (list?: RawLink[]) => (list ?? []).map(toAction).filter(Boolean) as Action[];

export function toBlocks(value: unknown): PortableTextBlock[] {
  if (!Array.isArray(value)) return [];
  if (value.length && typeof value[0] !== "string") return value as PortableTextBlock[];
  return (value as string[]).map((text, i) => ({
    _type: "block",
    _key: `p${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `s${i}`, text, marks: [] }],
  }));
}

// ---- Settings, header, footer -----------------------------------------
export async function getSettings(): Promise<SiteSettings> {
  const s =
    (await fetchOrNull<Raw>(`*[_id == "siteSettings"][0]{title, shortTitle, tagline, logo${IMG}, address, phone, email, bannerText, bannerLink${LINK}}`)) ??
    sample.siteSettings;
  return {
    title: s.title,
    shortTitle: s.shortTitle,
    tagline: s.tagline ?? "",
    logo: toImg(s.logo, 240),
    address: s.address ?? "",
    phone: s.phone ?? "",
    email: s.email ?? "",
    banner: s.bannerText ? { text: s.bannerText, action: toAction(s.bannerLink) } : null,
  };
}

export async function getHeader(): Promise<Header> {
  const h =
    (await fetchOrNull<Raw>(`*[_id == "header"][0]{menu[]{_key, link${LINK}, children[]${LINK}}, button${LINK}}`)) ?? sample.header;
  return {
    menu: ((h.menu ?? []) as Raw[])
      .map((m) => ({ key: m._key, action: toAction(m.link), children: actions(m.children) }))
      .filter((m): m is NavItem => Boolean(m.action)),
    button: toAction(h.button),
  };
}

export async function getFooter(): Promise<Footer> {
  const f =
    (await fetchOrNull<Raw>(`*[_id == "footer"][0]{
      logo${IMG}, about, columns[]{_key, heading, links[]${LINK}},
      badges[]{_key, image${IMG}, url}, social[]{_key, platform, url}, copyright, legalLinks[]${LINK}
    }`)) ?? sample.footer;
  return {
    logo: toImg(f.logo, 240),
    about: f.about,
    columns: ((f.columns ?? []) as Raw[]).map((c) => ({ key: c._key, heading: c.heading, links: actions(c.links) })),
    badges: ((f.badges ?? []) as Raw[]).flatMap((b) => {
      const image = toImg(b.image, 240);
      return image ? [{ key: b._key as string, image, url: (b.url as string) || undefined }] : [];
    }),
    social: ((f.social ?? []) as Raw[]).filter((s) => s?.url).map((s) => ({ key: s._key, platform: s.platform, url: s.url })),
    copyright: f.copyright,
    legalLinks: actions(f.legalLinks),
  };
}

// ---- Departments and announcements ------------------------------------
function toDepartment(d: Raw): Department {
  return {
    name: d.name,
    shortName: d.shortName,
    slug: d.slug,
    programme: d.programme ?? [],
    description: d.description ?? undefined,
    image: toImg(d.image, 720, 420),
  };
}

export async function getDepartments(): Promise<Department[]> {
  const d = await fetchOrNull<Raw[]>(`*[_type == "department"] | order(coalesce(sortOrder, 999) asc, name asc){${DEPT}}`);
  if (d?.length) return d.map(toDepartment);
  return [...sample.departments].sort((a, b) => a.sortOrder - b.sortOrder).map(toDepartment);
}

export async function getAnnouncements(limit = 3): Promise<Announcement[]> {
  const a = await fetchOrNull<Raw[]>(
    `*[_type == "announcement"] | order(date desc)[0...$limit]{_id, title, date, summary, image${IMG}, link${LINK}}`,
    { limit }
  );
  const list: Raw[] = a?.length ? a : [...sample.announcements].sort((x, y) => y.date.localeCompare(x.date)).slice(0, limit);
  return list.map((n, i) => ({
    key: n._id ?? `a${i}`,
    title: n.title,
    date: n.date,
    summary: n.summary,
    image: toImg(n.image, 240, 180),
    action: toAction(n.link),
  }));
}

// ---- Sections ----------------------------------------------------------
async function resolveSections(raw: Raw[] | undefined): Promise<Section[]> {
  const out: Section[] = [];
  let allDepartments: Department[] | null = null;
  for (const s of raw ?? []) {
    if (!s || s.display === "hide") continue;
    const base = { _key: s._key };
    switch (s._type) {
      case "heroSection":
        out.push({ ...base, _type: s._type, kicker: s.kicker, heading: s.heading ?? "", intro: s.intro, image: toImg(s.image, 1400, 1020), primaryAction: toAction(s.primaryAction), secondaryAction: toAction(s.secondaryAction) });
        break;
      case "statsSection":
        out.push({ ...base, _type: s._type, heading: s.heading, image: toImg(s.image, 900, 640), items: (s.items ?? []).filter((i: Raw) => i?.value) });
        break;
      case "departmentsSection": {
        allDepartments ??= await getDepartments();
        const chosen = ((s.chosen ?? []) as Raw[]).filter(Boolean).map(toDepartment);
        const list =
          s.selection === "chosen" ? chosen : s.selection === "all" ? allDepartments : allDepartments.slice(0, s.limit || 6);
        out.push({ ...base, _type: s._type, heading: s.heading || "Departments", intro: s.intro, linkLabel: s.linkLabel || undefined, departments: list, total: allDepartments.length });
        break;
      }
      case "announcementsSection":
        out.push({ ...base, _type: s._type, heading: s.heading || "Announcements", items: await getAnnouncements(s.count || 3) });
        break;
      case "textSection":
        out.push({ ...base, _type: s._type, heading: s.heading ?? "", body: toBlocks(s.body), image: toImg(s.image, 900), imagePosition: s.imagePosition === "left" ? "left" : "right", action: toAction(s.action) });
        break;
      case "stepsSection":
        out.push({ ...base, _type: s._type, heading: s.heading ?? "", steps: s.steps ?? [], noteHeading: s.noteHeading, note: toBlocks(s.note), image: toImg(s.image, 720, 420), action: toAction(s.action) });
        break;
      case "contactSection":
        out.push({ ...base, _type: s._type, heading: s.heading, mapUrl: s.mapUrl, image: toImg(s.image, 720, 420), noteHeading: s.noteHeading, note: toBlocks(s.note) });
        break;
      case "ctaSection":
        out.push({ ...base, _type: s._type, heading: s.heading ?? "", text: s.text, image: toImg(s.image, 1600, 600), action: toAction(s.action) });
        break;
    }
  }
  return out;
}

// ---- Homepage and pages -----------------------------------------------
export async function getHomePage(): Promise<Page> {
  let raw = await fetchOrNull<Raw>(`*[_id == "homePage"][0]{seoTitle, seoDescription, ${SECTIONS}}`);
  if (!raw?.sections?.length) raw = sample.homePage;
  return { slug: "", title: "Home", header: null, sections: await resolveSections(raw!.sections), seoTitle: raw!.seoTitle || undefined, seoDescription: raw!.seoDescription };
}

// Pages come from Sanity once any page exists there, otherwise from the sample.
async function rawPages(): Promise<Raw[]> {
  const p = await fetchOrNull<Raw[]>(
    `*[_type == "page" && defined(slug.current)]{"slug": slug.current, title, header{kicker, heading, intro, image${IMG}}, seoTitle, seoDescription, ${SECTIONS}}`
  );
  return p?.length ? p : (sample.pages as Raw[]);
}

export async function getPageSlugs(): Promise<string[]> {
  return (await rawPages()).map((p) => p.slug);
}

export async function getPage(slug: string): Promise<Page | null> {
  const p = (await rawPages()).find((x) => x.slug === slug);
  if (!p) return null;
  return {
    slug: p.slug,
    title: p.title,
    header: p.header?.heading ? { kicker: p.header.kicker, heading: p.header.heading, intro: p.header.intro, image: toImg(p.header.image, 900, 640) } : null,
    sections: await resolveSections(p.sections),
    seoTitle: p.seoTitle || undefined,
    seoDescription: p.seoDescription,
  };
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
