// Homepage sections. Each is an object (unique to the homepage), shown in
// the order editors arrange them. Add a section here, add it to the
// `sections` array in homePage.ts, and add its component on the website.
import { defineArrayMember, defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";
import { BarChartIcon } from "@sanity/icons/BarChart";
import { StackIcon } from "@sanity/icons/Stack";
import { BellIcon } from "@sanity/icons/Bell";
import { BlockContentIcon } from "@sanity/icons/BlockContent";
import { LaunchIcon } from "@sanity/icons/Launch";
import { displayField, hiddenNote } from "./shared";

export const heroSection = defineType({
  name: "heroSection",
  title: "Hero",
  type: "object",
  icon: HomeIcon,
  fields: [
    displayField,
    defineField({ name: "kicker", title: "Small label above the heading", type: "string", validation: (r) => r.max(60) }),
    defineField({ name: "heading", type: "string", validation: (r) => r.required().max(90) }),
    defineField({ name: "intro", type: "text", rows: 3, validation: (r) => r.max(280) }),
    defineField({
      name: "image",
      type: "image",
      description: "Campus photo, at least 1600 px wide. Leave empty to show the campus illustration.",
      options: { hotspot: true },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          description: "Describe the photo for screen readers and search engines.",
          validation: (r) =>
            r.custom((alt, ctx) => {
              const img = ctx.parent as { asset?: unknown } | undefined;
              return img?.asset && !alt ? "Add alternative text for the photo" : true;
            }),
        }),
      ],
    }),
    defineField({ name: "primaryAction", title: "Main button", type: "callToAction" }),
    defineField({ name: "secondaryAction", title: "Second button", type: "callToAction" }),
  ],
  preview: {
    select: { title: "heading", display: "display", media: "image" },
    prepare: ({ title, display, media }) => ({
      title: title || "Hero",
      subtitle: `Hero${hiddenNote(display)}`,
      media: media ?? HomeIcon,
    }),
  },
});

export const statsSection = defineType({
  name: "statsSection",
  title: "Key figures",
  type: "object",
  icon: BarChartIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", description: "Optional. Leave empty for a plain band of figures." }),
    defineField({
      name: "items",
      title: "Figures",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "statItem",
          fields: [
            defineField({ name: "value", type: "string", description: "e.g. 55% or ₹1 Cr+", validation: (r) => r.required().max(12) }),
            defineField({ name: "label", type: "string", validation: (r) => r.required().max(40) }),
          ],
          preview: { select: { title: "value", subtitle: "label" } },
        }),
      ],
      validation: (r) => r.min(1).max(6),
    }),
  ],
  preview: {
    select: { items: "items", display: "display" },
    prepare: ({ items, display }) => ({
      title: `${items?.length ?? 0} figures`,
      subtitle: `Key figures${hiddenNote(display)}`,
    }),
  },
});

export const departmentsSection = defineType({
  name: "departmentsSection",
  title: "Departments",
  type: "object",
  icon: StackIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", initialValue: "Departments", validation: (r) => r.required() }),
    defineField({ name: "intro", type: "text", rows: 2 }),
    defineField({
      name: "selection",
      title: "Which departments",
      type: "string",
      initialValue: "first",
      options: {
        list: [
          { title: "First ones in display order", value: "first" },
          { title: "Choose them myself", value: "chosen" },
        ],
        layout: "radio",
      },
    }),
    defineField({
      name: "limit",
      title: "How many",
      type: "number",
      initialValue: 6,
      hidden: ({ parent }) => parent?.selection === "chosen",
      validation: (r) => r.min(1).max(12).integer(),
    }),
    defineField({
      name: "departments",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "department" }] })],
      hidden: ({ parent }) => parent?.selection !== "chosen",
      validation: (r) => r.unique().max(12),
    }),
    defineField({ name: "linkLabel", title: "Link to all departments", type: "string", initialValue: "All departments" }),
  ],
  preview: {
    select: { title: "heading", selection: "selection", display: "display" },
    prepare: ({ title, selection, display }) => ({
      title: title || "Departments",
      subtitle: `Departments · ${selection === "chosen" ? "hand-picked" : "first in order"}${hiddenNote(display)}`,
    }),
  },
});

export const announcementsSection = defineType({
  name: "announcementsSection",
  title: "Announcements",
  type: "object",
  icon: BellIcon,
  description: "Shows the newest Announcement documents.",
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", initialValue: "Announcements", validation: (r) => r.required() }),
    defineField({ name: "count", title: "How many", type: "number", initialValue: 3, validation: (r) => r.min(1).max(6).integer() }),
  ],
  preview: {
    select: { title: "heading", count: "count", display: "display" },
    prepare: ({ title, count, display }) => ({
      title: title || "Announcements",
      subtitle: `Announcements · newest ${count ?? 3}${hiddenNote(display)}`,
    }),
  },
});

export const textSection = defineType({
  name: "textSection",
  title: "Text panel",
  type: "object",
  icon: BlockContentIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "body",
      type: "array",
      of: [defineArrayMember({ type: "block", styles: [{ title: "Normal", value: "normal" }], lists: [{ title: "Bullet", value: "bullet" }] })],
    }),
    defineField({ name: "action", title: "Link", type: "callToAction" }),
  ],
  preview: {
    select: { title: "heading", display: "display" },
    prepare: ({ title, display }) => ({ title: title || "Text panel", subtitle: `Text panel${hiddenNote(display)}` }),
  },
});

export const ctaSection = defineType({
  name: "ctaSection",
  title: "Call to action",
  type: "object",
  icon: LaunchIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", validation: (r) => r.required().max(80) }),
    defineField({ name: "text", type: "string", validation: (r) => r.max(160) }),
    defineField({ name: "action", title: "Button", type: "callToAction", validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: "heading", display: "display" },
    prepare: ({ title, display }) => ({ title: title || "Call to action", subtitle: `Call to action${hiddenNote(display)}` }),
  },
});

export const homeSectionTypes = [
  heroSection,
  statsSection,
  departmentsSection,
  announcementsSection,
  textSection,
  ctaSection,
];
