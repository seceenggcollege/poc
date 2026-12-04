import { defineConfig } from "sanity";
import { structureTool, type StructureBuilder } from "sanity/structure";
import { visionTool } from "@sanity/vision";
import { HomeIcon } from "@sanity/icons/Home";
import { CogIcon } from "@sanity/icons/Cog";
import { MenuIcon } from "@sanity/icons/Menu";
import { InlineIcon } from "@sanity/icons/Inline";
import { schemaTypes, SINGLETONS } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "nh24j5w4";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

const singleton = (S: StructureBuilder, type: string, title: string, icon: React.ComponentType) =>
  S.listItem().title(title).id(type).icon(icon).child(S.document().schemaType(type).documentId(type).title(title));

export default defineConfig({
  name: "default",
  title: "SECE content studio",
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Content")
          .items([
            singleton(S, "homePage", "Homepage", HomeIcon),
            S.documentTypeListItem("page").title("Pages"),
            S.divider(),
            singleton(S, "header", "Header", MenuIcon),
            singleton(S, "footer", "Footer", InlineIcon),
            singleton(S, "siteSettings", "Site settings", CogIcon),
            S.divider(),
            S.documentTypeListItem("department").title("Departments"),
            S.documentTypeListItem("faculty").title("Faculty"),
            S.documentTypeListItem("announcement").title("Announcements"),
          ]),
    }),
    visionTool(),
  ],
  schema: {
    types: schemaTypes,
    templates: (templates) => templates.filter((t) => !SINGLETONS.includes(t.schemaType)),
  },
  document: {
    actions: (actions, { schemaType }) =>
      SINGLETONS.includes(schemaType)
        ? actions.filter(({ action }) => action && ["publish", "discardChanges", "restore"].includes(action))
        : actions,
  },
});
