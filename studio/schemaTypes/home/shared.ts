import { defineField, defineType } from "sanity";
import { LinkIcon } from "@sanity/icons/Link";

// Pages editors can link to without typing a URL.
export const SITE_PAGES = [
  { title: "Home", value: "/" },
  { title: "About", value: "/about/" },
  { title: "Departments", value: "/departments/" },
  { title: "Admissions", value: "/admissions/" },
  { title: "Contact", value: "/contact/" },
];

// A button or link: a page on this site, or an outside web address.
export const callToAction = defineType({
  name: "callToAction",
  title: "Button",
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
      name: "page",
      type: "string",
      options: { list: SITE_PAGES },
      hidden: ({ parent }) => parent?.linkType === "external",
      validation: (r) =>
        r.custom((value, ctx) => {
          const parent = ctx.parent as { linkType?: string } | undefined;
          return parent?.linkType !== "external" && !value ? "Choose a page" : true;
        }),
    }),
    defineField({
      name: "url",
      title: "Web address",
      type: "url",
      hidden: ({ parent }) => parent?.linkType !== "external",
      validation: (r) =>
        r.uri({ scheme: ["https"] }).custom((value, ctx) => {
          const parent = ctx.parent as { linkType?: string } | undefined;
          return parent?.linkType === "external" && !value ? "Enter a web address starting with https://" : true;
        }),
    }),
  ],
  preview: {
    select: { title: "label", page: "page", url: "url" },
    prepare: ({ title, page, url }) => ({ title: title || "Button", subtitle: url || page }),
  },
});

// Every homepage section can be hidden without deleting its content.
export const displayField = defineField({
  name: "display",
  title: "Show on the homepage",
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
