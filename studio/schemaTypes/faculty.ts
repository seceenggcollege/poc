// Faculty and achievements, copied field-for-field from the schema already
// deployed in the "SECE content studio" on project nh24j5w4, so this Studio
// keeps editing the existing faculty records unchanged.
import { defineArrayMember, defineField, defineType } from "sanity";
import { UsersIcon } from "@sanity/icons/Users";

const httpsUrl = (name: string, title: string) =>
  defineField({ name, title, type: "url", group: "contact", validation: (r) => r.uri({ scheme: ["https"] }) });

export const achievement = defineType({
  name: "achievement",
  type: "object",
  fields: [
    defineField({
      name: "kind",
      type: "string",
      options: {
        list: [
          { title: "Award", value: "award" },
          { title: "Patent", value: "patent" },
          { title: "Publication", value: "publication" },
          { title: "Funded project", value: "grant" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "year", type: "number", validation: (r) => r.required().integer().min(1970).max(2100) }),
    defineField({ name: "title", type: "string", validation: (r) => r.required().max(200) }),
    defineField({
      name: "detail",
      type: "string",
      description: "Awarding body, journal and indexing, patent number and status, or funding agency and amount.",
      validation: (r) => r.max(240),
    }),
    defineField({ name: "link", type: "url", description: "Optional: DOI, patent record or news story.", validation: (r) => r.uri({ scheme: ["https"] }) }),
  ],
});

export const faculty = defineType({
  name: "faculty",
  title: "Faculty",
  type: "document",
  icon: UsersIcon,
  groups: [
    { name: "profile", title: "Profile", default: true },
    { name: "bio", title: "Biography" },
    { name: "achievements", title: "Achievements" },
    { name: "contact", title: "Contact and links" },
  ],
  fields: [
    defineField({
      name: "headshot",
      type: "image",
      group: "profile",
      description: "JPG or PNG, at least 800 × 1000 px, plain background. Drag the hotspot onto the face so crops keep it centred.",
      options: { hotspot: true, accept: "image/jpeg,image/png,image/webp" },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative text",
          type: "string",
          description: 'Read by screen readers, for example "Portrait of Dr. A. Kumar".',
          validation: (r) => r.required(),
        }),
      ],
    }),
    defineField({ name: "name", title: "Full name", type: "string", group: "profile", description: 'Include the title, for example "Dr. A. Kumar".', validation: (r) => r.required().max(100) }),
    defineField({
      name: "slug",
      title: "Page address",
      type: "slug",
      group: "profile",
      description: "Generated from the name. The profile lives at /faculty/<page address>.",
      options: { source: "name", maxLength: 80 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: "designation",
      type: "string",
      group: "profile",
      options: { list: ["Principal", "Dean", "Professor and Head", "Professor", "Associate Professor", "Assistant Professor"] },
      validation: (r) => r.required(),
    }),
    defineField({ name: "department", type: "reference", to: [{ type: "department" }], group: "profile", validation: (r) => r.required() }),
    defineField({ name: "qualifications", type: "string", group: "profile", description: 'For example "Ph.D. (Anna University), M.E., B.E."', validation: (r) => r.max(160) }),
    defineField({ name: "teachingExperienceYears", title: "Teaching experience (years)", type: "number", group: "profile", validation: (r) => r.integer().min(0).max(60) }),
    defineField({ name: "industryExperienceYears", title: "Industry experience (years)", type: "number", group: "profile", validation: (r) => r.integer().min(0).max(60) }),
    defineField({ name: "researchAreas", type: "array", group: "profile", of: [defineArrayMember({ type: "string" })], options: { layout: "tags" }, validation: (r) => r.max(8) }),
    defineField({ name: "sortOrder", type: "number", group: "profile", initialValue: 100, description: "Lower numbers appear first within the department. Heads usually get 1.", validation: (r) => r.integer().min(0) }),
    defineField({
      name: "bio",
      title: "Biography",
      type: "array",
      group: "bio",
      description: "Third person, 80 to 200 words.",
      of: [
        defineArrayMember({
          type: "block",
          styles: [{ title: "Normal", value: "normal" }],
          lists: [{ title: "Bullet", value: "bullet" }],
          marks: {
            decorators: [
              { title: "Strong", value: "strong" },
              { title: "Emphasis", value: "em" },
            ],
            annotations: [
              defineArrayMember({
                name: "link",
                type: "object",
                fields: [defineField({ name: "href", type: "url", validation: (r) => r.uri({ scheme: ["https", "mailto"] }) })],
              }),
            ],
          },
        }),
      ],
    }),
    defineField({ name: "coursesTaught", type: "array", group: "bio", of: [defineArrayMember({ type: "string" })] }),
    defineField({
      name: "achievements",
      type: "array",
      group: "achievements",
      description: "Each item shows under its tab on the profile page, newest first.",
      of: [defineArrayMember({ type: "achievement" })],
    }),
    defineField({ name: "email", title: "College email", type: "string", group: "contact", validation: (r) => r.email() }),
    httpsUrl("googleScholarUrl", "Google Scholar"),
    httpsUrl("orcidUrl", "ORCID"),
    httpsUrl("scopusUrl", "Scopus"),
  ],
  orderings: [
    { title: "Name", name: "nameAsc", by: [{ field: "name", direction: "asc" }] },
    {
      title: "Department, then sort order",
      name: "deptSort",
      by: [
        { field: "department.sortOrder", direction: "asc" },
        { field: "sortOrder", direction: "asc" },
      ],
    },
  ],
  preview: { select: { title: "name", subtitle: "designation", media: "headshot" } },
});
