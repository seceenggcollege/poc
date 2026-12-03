import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "nh24j5w4",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // `npx sanity deploy` publishes the Studio at https://<studioHost>.sanity.studio
  studioHost: "sece-website",
});
