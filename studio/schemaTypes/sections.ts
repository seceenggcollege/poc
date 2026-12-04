// Page sections. Every page (and the homepage) is a list of these, in the
// order editors arrange them. To add a type: define it here, add it to
// pageSections below, and add its component on the website.
import { defineArrayMember, defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";
import { BarChartIcon } from "@sanity/icons/BarChart";
import { StackIcon } from "@sanity/icons/Stack";
import { BellIcon } from "@sanity/icons/Bell";
import { BlockContentIcon } from "@sanity/icons/BlockContent";
import { LaunchIcon } from "@sanity/icons/Launch";
import { OlistIcon } from "@sanity/icons/Olist";
import { EnvelopeIcon } from "@sanity/icons/Envelope";
import { displayField, hiddenNote } from "./objects";

const richText = (name = "body") =>
  defineField({
    name,
    type: "array",
    of: [
      defineArrayMember({
        type: "block",
        styles: [
          { title: "Normal", value: "normal" },
          { title: "Heading", value: "h3" },
        ],
        lists: [
          { title: "Bullet", value: "bullet" },
          { title: "Numbered", value: "number" },
        ],
      }),
    ],
  });

const preview = (label: string, icon: React.ComponentType, titleField = "heading") => ({
  select: { title: titleField, display: "display", media: "image" },
  prepare: ({ title, display, media }: { title?: string; display?: string; media?: unknown }) => ({
    title: title || label,
    subtitle: `${label}${hiddenNote(display)}`,
    media: media ?? icon,
  }),
});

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
      type: "imageWithAlt",
      description: "Campus photo, at least 1600 px wide. Leave empty to show the campus illustration.",
    }),
    defineField({ name: "primaryAction", title: "Main button", type: "link" }),
    defineField({ name: "secondaryAction", title: "Second button", type: "link" }),
  ],
  preview: preview("Hero", HomeIcon),
});

export const statsSection = defineType({
  name: "statsSection",
  title: "Key figures",
  type: "object",
  icon: BarChartIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", description: "Optional." }),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional. Shown beside the figures." }),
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
  preview: preview("Key figures", BarChartIcon),
});

export const departmentsSection = defineType({
  name: "departmentsSection",
  title: "Departments",
  type: "object",
  icon: StackIcon,
  description: "Cards use each department's own image and description.",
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
          { title: "All of them", value: "all" },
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
      hidden: ({ parent }) => parent?.selection !== "first",
      validation: (r) => r.min(1).max(24).integer(),
    }),
    defineField({
      name: "departments",
      type: "array",
      of: [defineArrayMember({ type: "reference", to: [{ type: "department" }] })],
      hidden: ({ parent }) => parent?.selection !== "chosen",
      validation: (r) => r.unique(),
    }),
    defineField({
      name: "linkLabel",
      title: "Link to the departments page",
      type: "string",
      description: "Leave empty for no link.",
    }),
  ],
  preview: preview("Departments", StackIcon),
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
    defineField({ name: "count", title: "How many", type: "number", initialValue: 3, validation: (r) => r.min(1).max(12).integer() }),
  ],
  preview: preview("Announcements", BellIcon),
});

export const textSection = defineType({
  name: "textSection",
  title: "Text and image",
  type: "object",
  icon: BlockContentIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", validation: (r) => r.required() }),
    richText(),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional." }),
    defineField({
      name: "imagePosition",
      type: "string",
      initialValue: "right",
      options: { list: ["left", "right"], layout: "radio", direction: "horizontal" },
      hidden: ({ parent }) => !parent?.image?.asset,
    }),
    defineField({ name: "action", title: "Link", type: "link" }),
  ],
  preview: preview("Text and image", BlockContentIcon),
});

export const stepsSection = defineType({
  name: "stepsSection",
  title: "Steps",
  type: "object",
  icon: OlistIcon,
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "steps",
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
      validation: (r) => r.min(1).max(10),
    }),
    defineField({ name: "noteHeading", title: "Side panel heading", type: "string" }),
    richText("note"),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional. Shown at the top of the side panel." }),
    defineField({ name: "action", title: "Side panel button", type: "link" }),
  ],
  preview: preview("Steps", OlistIcon),
});

export const contactSection = defineType({
  name: "contactSection",
  title: "Contact details",
  type: "object",
  icon: EnvelopeIcon,
  description: "Address, phone and email come from Site settings.",
  fields: [
    displayField,
    defineField({ name: "heading", type: "string", initialValue: "Contact details" }),
    defineField({ name: "mapUrl", title: "Google Maps link", type: "url", validation: (r) => r.uri({ scheme: ["https"] }) }),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional, e.g. a campus or map image." }),
    defineField({ name: "noteHeading", title: "Side panel heading", type: "string" }),
    richText("note"),
  ],
  preview: preview("Contact details", EnvelopeIcon),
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
    defineField({ name: "image", title: "Background image", type: "imageWithAlt", description: "Optional. Darkened behind the text." }),
    defineField({ name: "action", title: "Button", type: "link", validation: (r) => r.required() }),
  ],
  preview: preview("Call to action", LaunchIcon),
});

export const sectionTypes = [
  heroSection,
  statsSection,
  departmentsSection,
  announcementsSection,
  textSection,
  stepsSection,
  contactSection,
  ctaSection,
];

// The list of sections a page is built from.
export const pageSections = defineType({
  name: "pageSections",
  title: "Sections",
  type: "array",
  of: sectionTypes.map((t) => defineArrayMember({ type: t.name })),
  options: { insertMenu: { views: [{ name: "list" }] } },
});
