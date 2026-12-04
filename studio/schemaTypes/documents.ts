import { defineArrayMember, defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";
import { DocumentIcon } from "@sanity/icons/Document";
import { CogIcon } from "@sanity/icons/Cog";
import { MenuIcon } from "@sanity/icons/Menu";
import { StackIcon } from "@sanity/icons/Stack";
import { BellIcon } from "@sanity/icons/Bell";
import { InlineIcon } from "@sanity/icons/Inline";

const seoGroup = { name: "seo", title: "SEO" };
const seoFields = [
  defineField({
    name: "seoTitle",
    title: "SEO title",
    type: "string",
    group: "seo",
    description: "Leave empty to use the page heading.",
    validation: (r) => r.max(60).warning("Google shows about 60 characters"),
  }),
  defineField({
    name: "seoDescription",
    title: "SEO description",
    type: "text",
    rows: 2,
    group: "seo",
    description: "Shown by Google and AI search. About 150 characters.",
    validation: (r) => r.max(170),
  }),
];

// ---- Singletons --------------------------------------------------------

export const homePage = defineType({
  name: "homePage",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  groups: [{ name: "content", title: "Content", default: true }, seoGroup],
  fields: [
    defineField({
      name: "sections",
      type: "pageSections",
      group: "content",
      description: "Drag to reorder. Set a section to Hide to take it off the site without losing it.",
    }),
    ...seoFields,
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  icon: CogIcon,
  groups: [
    { name: "identity", title: "College", default: true },
    { name: "contact", title: "Contact" },
    { name: "banner", title: "Top banner" },
  ],
  fields: [
    defineField({ name: "title", title: "College name", type: "string", group: "identity", validation: (r) => r.required() }),
    defineField({ name: "shortTitle", title: "Short name", type: "string", group: "identity", validation: (r) => r.required().max(12) }),
    defineField({ name: "tagline", type: "string", group: "identity", validation: (r) => r.max(160) }),
    defineField({
      name: "logo",
      type: "imageWithAlt",
      group: "identity",
      description: "Shown in the header. SVG or a PNG at least 200 px tall. Leave empty to show the short name.",
    }),
    defineField({ name: "address", type: "text", rows: 3, group: "contact" }),
    defineField({ name: "phone", type: "string", group: "contact" }),
    defineField({ name: "email", type: "string", group: "contact", validation: (r) => r.email() }),
    defineField({
      name: "bannerText",
      title: "Banner text",
      type: "string",
      group: "banner",
      description: "Shown above the header on every page. Leave empty to hide the banner.",
      validation: (r) => r.max(140),
    }),
    defineField({ name: "bannerLink", title: "Banner link", type: "link", group: "banner" }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const header = defineType({
  name: "header",
  title: "Header",
  type: "document",
  icon: MenuIcon,
  fields: [
    defineField({
      name: "menu",
      title: "Menu",
      type: "array",
      of: [defineArrayMember({ type: "navItem" })],
      description: "Drag to reorder. Add dropdown links under any item.",
      validation: (r) => r.max(8).warning("More than 8 items crowds the header"),
    }),
    defineField({ name: "button", title: "Highlighted button", type: "link", description: "Optional, e.g. Apply now." }),
  ],
  preview: { prepare: () => ({ title: "Header" }) },
});

export const footer = defineType({
  name: "footer",
  title: "Footer",
  type: "document",
  icon: InlineIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "images", title: "Logos" },
  ],
  fields: [
    defineField({ name: "logo", type: "imageWithAlt", group: "images", description: "Optional. A light version works best." }),
    defineField({ name: "about", title: "About text", type: "text", rows: 3, group: "content" }),
    defineField({
      name: "columns",
      title: "Link columns",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "footerColumn",
          fields: [
            defineField({ name: "heading", type: "string", validation: (r) => r.required() }),
            defineField({ name: "links", type: "array", of: [defineArrayMember({ type: "link" })] }),
          ],
          preview: {
            select: { title: "heading", links: "links" },
            prepare: ({ title, links }) => ({ title, subtitle: `${links?.length ?? 0} links` }),
          },
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({
      name: "badges",
      title: "Accreditation and partner logos",
      type: "array",
      group: "images",
      of: [
        defineArrayMember({
          type: "object",
          name: "badge",
          fields: [
            defineField({ name: "image", type: "imageWithAlt", validation: (r) => r.required() }),
            defineField({ name: "url", title: "Link", type: "url", validation: (r) => r.uri({ scheme: ["https"] }) }),
          ],
          preview: { select: { title: "image.alt", media: "image" } },
        }),
      ],
      validation: (r) => r.max(12),
    }),
    defineField({
      name: "social",
      title: "Social links",
      type: "array",
      group: "content",
      of: [
        defineArrayMember({
          type: "object",
          name: "socialLink",
          fields: [
            defineField({
              name: "platform",
              type: "string",
              options: { list: ["Facebook", "Instagram", "LinkedIn", "X", "YouTube"] },
              validation: (r) => r.required(),
            }),
            defineField({ name: "url", type: "url", validation: (r) => r.required().uri({ scheme: ["https"] }) }),
          ],
          preview: { select: { title: "platform", subtitle: "url" } },
        }),
      ],
    }),
    defineField({ name: "copyright", type: "string", group: "content", description: "e.g. © 2026 Sri Eshwar College of Engineering" }),
    defineField({ name: "legalLinks", title: "Bottom links", type: "array", group: "content", of: [defineArrayMember({ type: "link" })] }),
  ],
  preview: { prepare: () => ({ title: "Footer" }) },
});

// ---- Pages -------------------------------------------------------------

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  icon: DocumentIcon,
  groups: [{ name: "content", title: "Content", default: true }, seoGroup],
  fields: [
    defineField({ name: "title", description: "Used in menus and the browser tab.", type: "string", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "content",
      description: "The page lives at /<page address>/",
      options: { source: "title", maxLength: 60 },
      validation: (r) =>
        r.required().custom((slug) =>
          slug?.current && !/^[a-z0-9-]+$/.test(slug.current) ? "Use lowercase letters, numbers and hyphens" : true
        ),
    }),
    defineField({ name: "header", title: "Page header", type: "pageHeader", group: "content" }),
    defineField({ name: "sections", type: "pageSections", group: "content" }),
    ...seoFields,
  ],
  preview: { select: { title: "title", slug: "slug.current", media: "header.image" }, prepare: ({ title, slug, media }) => ({ title, subtitle: slug ? `/${slug}/` : "", media }) },
});

// ---- Content -----------------------------------------------------------

export const department = defineType({
  name: "department",
  title: "Department",
  type: "document",
  icon: StackIcon,
  fields: [
    // name, shortName, slug and sortOrder match the live SECE content studio.
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "shortName", type: "string", description: "e.g. CSE", validation: (r) => r.max(16) }),
    defineField({ name: "slug", type: "slug", options: { source: "name" }, validation: (r) => r.required() }),
    defineField({ name: "image", type: "imageWithAlt", description: "Shown on department cards. Landscape, at least 800 px wide." }),
    defineField({ name: "description", type: "text", rows: 2, validation: (r) => r.max(200) }),
    defineField({
      name: "programme",
      title: "Programmes",
      type: "array",
      of: [defineArrayMember({ type: "string" })],
      options: { list: [{ title: "Undergraduate", value: "UG" }, { title: "Postgraduate", value: "PG" }] },
    }),
    defineField({ name: "sortOrder", title: "Display order", type: "number", description: "Lower numbers come first." }),
  ],
  orderings: [{ title: "Display order", name: "sortOrderAsc", by: [{ field: "sortOrder", direction: "asc" }] }],
  preview: { select: { title: "name", subtitle: "shortName", media: "image" } },
});

export const announcement = defineType({
  name: "announcement",
  title: "Announcement",
  type: "document",
  icon: BellIcon,
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 2, validation: (r) => r.max(200) }),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional thumbnail." }),
    defineField({ name: "link", type: "link", description: "Optional, e.g. a circular or registration page." }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date", media: "image" } },
});
