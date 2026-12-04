import { defineArrayMember, defineField, defineType } from "sanity";
import { HomeIcon } from "@sanity/icons/Home";

// Singleton (document id "homePage"): the whole homepage, built from
// sections that editors add, reorder, hide or remove.
export const homePage = defineType({
  name: "homePage",
  title: "Homepage",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
  ],
  fields: [
    defineField({
      name: "sections",
      type: "array",
      group: "content",
      description: "Drag to reorder. Set a section to Hide to take it off the site without losing its content.",
      of: [
        defineArrayMember({ type: "heroSection" }),
        defineArrayMember({ type: "statsSection" }),
        defineArrayMember({ type: "departmentsSection" }),
        defineArrayMember({ type: "announcementsSection" }),
        defineArrayMember({ type: "textSection" }),
        defineArrayMember({ type: "ctaSection" }),
      ],
      options: { insertMenu: { views: [{ name: "list" }] } },
      validation: (r) =>
        r.custom((sections: { _type: string }[] | undefined) => {
          const heroes = (sections ?? []).filter((s) => s._type === "heroSection").length;
          if (heroes === 0) return "Add a Hero section";
          if (heroes > 1) return "Use only one Hero section";
          return true;
        }),
    }),
    defineField({
      name: "seoTitle",
      title: "SEO title",
      type: "string",
      group: "seo",
      description: "Leave empty to use the college name.",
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
  ],
  preview: { prepare: () => ({ title: "Homepage" }) },
});
