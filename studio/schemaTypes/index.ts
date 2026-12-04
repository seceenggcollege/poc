import { defineArrayMember, defineField, defineType } from "sanity";

// Site-wide settings: one document only (see the desk structure in sanity.config.ts).
export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "title", title: "College name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "shortTitle", title: "Short name", type: "string", validation: (r) => r.required().max(12) }),
    defineField({ name: "tagline", type: "string", validation: (r) => r.max(160) }),
    defineField({ name: "address", type: "text", rows: 3 }),
    defineField({ name: "phone", type: "string" }),
    defineField({ name: "email", type: "string", validation: (r) => r.email() }),
    defineField({
      name: "admissionsBanner",
      title: "Banner text",
      description: "Shown at the top of every page. Leave empty to hide the banner.",
      type: "string",
      validation: (r) => r.max(140),
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});

export const page = defineType({
  name: "page",
  title: "Page",
  type: "document",
  fields: [
    defineField({ name: "title", title: "Menu title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "slug",
      type: "slug",
      description: "Fixed for the 5 POC pages: home, about, departments, admissions, contact.",
      options: { source: "title" },
      validation: (r) => r.required(),
    }),
    defineField({ name: "kicker", title: "Small label above the heading", type: "string" }),
    defineField({ name: "heading", type: "string", validation: (r) => r.required().max(90) }),
    defineField({ name: "intro", type: "text", rows: 3, validation: (r) => r.max(320) }),
    defineField({
      name: "body",
      type: "array",
      of: [defineArrayMember({ type: "block", styles: [{ title: "Normal", value: "normal" }, { title: "Heading", value: "h2" }] })],
    }),
    defineField({
      name: "highlights",
      title: "Key figures",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "highlight",
          fields: [
            defineField({ name: "value", type: "string", validation: (r) => r.required() }),
            defineField({ name: "label", type: "string", validation: (r) => r.required() }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
      validation: (r) => r.max(4),
    }),
    defineField({
      name: "steps",
      title: "Steps (used on Admissions)",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "step",
          fields: [
            defineField({ name: "title", type: "string", validation: (r) => r.required() }),
            defineField({ name: "text", type: "text", rows: 2 }),
          ],
        }),
      ],
    }),
    defineField({
      name: "seoDescription",
      title: "Search description",
      description: "Shown by Google and AI search. About 150 characters.",
      type: "text",
      rows: 2,
      validation: (r) => r.max(170),
    }),
  ],
  preview: { select: { title: "title", subtitle: "slug.current" } },
});

export const department = defineType({
  name: "department",
  title: "Department",
  type: "document",
  fields: [
    // name, shortName, slug and sortOrder match the department type already
    // deployed in the "SECE content studio" on project nh24j5w4.
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    defineField({ name: "shortName", type: "string", description: "e.g. CSE", validation: (r) => r.max(16) }),
    defineField({ name: "slug", type: "slug", options: { source: "name" }, validation: (r) => r.required() }),
    defineField({
      name: "programme",
      title: "Programmes",
      type: "array",
      of: [{ type: "string" }],
      options: { list: [{ title: "Undergraduate", value: "UG" }, { title: "Postgraduate", value: "PG" }] },
    }),
    defineField({ name: "description", type: "text", rows: 2, validation: (r) => r.max(200) }),
    defineField({ name: "sortOrder", title: "Display order", type: "number", description: "Lower numbers come first." }),
  ],
  orderings: [{ title: "Display order", name: "sortOrderAsc", by: [{ field: "sortOrder", direction: "asc" }] }],
});

export const announcement = defineType({
  name: "announcement",
  title: "Announcement",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "date", type: "date", validation: (r) => r.required() }),
    defineField({ name: "summary", type: "text", rows: 2, validation: (r) => r.max(200) }),
  ],
  orderings: [{ title: "Newest first", name: "dateDesc", by: [{ field: "date", direction: "desc" }] }],
  preview: { select: { title: "title", subtitle: "date" } },
});

import { homePage } from "./home/homePage";
import { homeSectionTypes } from "./home/sections";
import { callToAction } from "./home/shared";

export const schemaTypes = [
  homePage,
  ...homeSectionTypes,
  callToAction,
  siteSettings,
  page,
  department,
  announcement,
];
