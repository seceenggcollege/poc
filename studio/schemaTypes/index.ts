import { imageWithAlt, link, navItem, pageHeader } from "./objects";
import { pageSections, sectionTypes } from "./sections";
import { announcement, department, footer, header, homePage, page, siteSettings } from "./documents";
import { achievement, faculty } from "./faculty";

export const schemaTypes = [
  // Documents
  homePage,
  page,
  siteSettings,
  header,
  footer,
  department,
  faculty,
  announcement,
  // Objects
  link,
  imageWithAlt,
  navItem,
  pageHeader,
  pageSections,
  ...sectionTypes,
  achievement,
];

// One-of-a-kind documents, opened directly from the Studio menu.
export const SINGLETONS = ["homePage", "siteSettings", "header", "footer"];
