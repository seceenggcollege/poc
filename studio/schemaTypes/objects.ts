// Reusable building blocks: links, images, menu items, page headers.
import { defineArrayMember, defineField, defineType } from "sanity";
import { LinkIcon } from "@sanity/icons/Link";
import { ImageIcon } from "@sanity/icons/Image";
import { MenuIcon } from "@sanity/icons/Menu";

// A link or button: a page made in this Studio, or another website.
export const link = defineType({
  name: "link",
  type: "object",
  icon: LinkIcon,
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required().max(40) }),
    defineField({
      name: "linkType",
      title: "Links to",
      type: "string",
      initialValue: "internal",
      options: {
        list: [
          { title: "A page on this site", value: "internal" },
          { title: "Another website", value: "external" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
    }),
    defineField({
      name: "internalPage",
      title: "Page",
      type: "reference",
      to: [{ type: "homePage" }, { type: "page" }],
      hidden: ({ parent }) => parent?.linkType === "external",
      validation: (r) =>
        r.custom((value, ctx) =>
          (ctx.parent as { linkType?: string })?.linkType !== "external" && !value ? "Choose a page" : true
        ),
    }),
    defineField({
      name: "url",
      title: "Web address",
      type: "url",
      hidden: ({ parent }) => parent?.linkType !== "external",
      validation: (r) =>
        r.uri({ scheme: ["https", "mailto", "tel"] }).custom((value, ctx) =>
          (ctx.parent as { linkType?: string })?.linkType === "external" && !value ? "Enter a web address" : true
        ),
    }),
  ],
  preview: {
    select: { title: "label", page: "internalPage.title", url: "url" },
    prepare: ({ title, page, url }) => ({ title: title || "Link", subtitle: url || page || "Homepage" }),
  },
});

// An image with alternative text, which is required once a file is chosen.
export const imageWithAlt = defineType({
  name: "imageWithAlt",
  title: "Image",
  type: "image",
  icon: ImageIcon,
  options: { hotspot: true, accept: "image/jpeg,image/png,image/webp,image/svg+xml" },
  fields: [
    defineField({
      name: "alt",
      title: "Alternative text",
      type: "string",
      description: "Describe the image for screen readers and search engines.",
      validation: (r) =>
        r.custom((alt, ctx) => ((ctx.parent as { asset?: unknown })?.asset && !alt ? "Add alternative text" : true)),
    }),
  ],
});

// A header menu item, with an optional dropdown of links.
export const navItem = defineType({
  name: "navItem",
  title: "Menu item",
  type: "object",
  icon: MenuIcon,
  fields: [
    defineField({ name: "link", type: "link", validation: (r) => r.required() }),
    defineField({
      name: "children",
      title: "Dropdown links",
      type: "array",
      of: [defineArrayMember({ type: "link" })],
      description: "Optional. Shown in a dropdown under this item.",
      validation: (r) => r.max(10),
    }),
  ],
  preview: {
    select: { title: "link.label", children: "children" },
    prepare: ({ title, children }) => ({
      title: title || "Menu item",
      subtitle: children?.length ? `${children.length} dropdown links` : undefined,
    }),
  },
});

// The coloured band at the top of an inner page.
export const pageHeader = defineType({
  name: "pageHeader",
  type: "object",
  fields: [
    defineField({ name: "kicker", title: "Small label above the heading", type: "string", validation: (r) => r.max(60) }),
    defineField({ name: "heading", type: "string", validation: (r) => r.required().max(90) }),
    defineField({ name: "intro", type: "text", rows: 3, validation: (r) => r.max(280) }),
    defineField({ name: "image", type: "imageWithAlt", description: "Optional. Shown beside the heading." }),
  ],
});

// Show or hide any section without losing its content.
export const displayField = defineField({
  name: "display",
  title: "Show on the site",
  type: "string",
  initialValue: "show",
  options: {
    list: [
      { title: "Show", value: "show" },
      { title: "Hide", value: "hide" },
    ],
    layout: "radio",
    direction: "horizontal",
  },
});

export const hiddenNote = (display?: string) => (display === "hide" ? " · hidden" : "");
