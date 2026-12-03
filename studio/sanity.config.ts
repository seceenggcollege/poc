import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { schemaTypes } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "nh24j5w4";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

export default defineConfig({
  name: "sece",
  title: "SECE website",
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            S.listItem()
              .title("Site settings")
              .id("siteSettings")
              .child(S.document().schemaType("siteSettings").documentId("siteSettings")),
            S.divider(),
            S.documentTypeListItem("page").title("Pages"),
            S.documentTypeListItem("department").title("Departments"),
            S.documentTypeListItem("announcement").title("Announcements"),
          ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    // Site settings is a singleton: hide it from "Create new".
    templates: (templates) => templates.filter((t) => t.schemaType !== "siteSettings"),
  },
  document: {
    // No duplicate or delete on the singleton.
    actions: (actions, { schemaType }) =>
      schemaType === "siteSettings"
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
});
