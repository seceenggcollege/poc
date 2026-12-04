import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { HomeIcon } from "@sanity/icons/Home";
import { CogIcon } from "@sanity/icons/Cog";
import { schemaTypes } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "nh24j5w4";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

// One-of-a-kind documents: opened directly, never created or deleted.
const SINGLETONS = new Set(["homePage", "siteSettings"]);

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
              .title("Homepage")
              .id("homePage")
              .icon(HomeIcon)
              .child(S.document().schemaType("homePage").documentId("homePage").title("Homepage")),
            S.listItem()
              .title("Site settings")
              .id("siteSettings")
              .icon(CogIcon)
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
    templates: (templates) => templates.filter((t) => !SINGLETONS.has(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.has(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
});
