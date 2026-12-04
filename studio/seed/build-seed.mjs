// Builds seed.ndjson from the website's sample content, so the Sanity
// dataset starts with exactly what the site shows without Sanity.
// Usage: node seed/build-seed.mjs  →  npx sanity dataset import seed/seed.ndjson production
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sample = JSON.parse(readFileSync(join(here, "../../web/content/sample.json"), "utf8"));

const blocks = (paras = []) =>
  paras.map((text, i) => ({
    _type: "block",
    _key: `p${i}`,
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: `s${i}`, text, marks: [] }],
  }));
const keyed = (arr = [], type) => arr.map((x, i) => ({ _key: `${type}${i}`, _type: type, ...x }));

const docs = [
  { _id: "siteSettings", _type: "siteSettings", ...sample.siteSettings },
  ...sample.pages.map((p) => ({
    _id: `page-${p.slug}`,
    _type: "page",
    title: p.title,
    slug: { _type: "slug", current: p.slug },
    kicker: p.kicker,
    heading: p.heading,
    intro: p.intro,
    body: blocks(p.body),
    highlights: keyed(p.highlights, "highlight"),
    steps: keyed(p.steps, "step"),
    seoDescription: p.seoDescription,
  })),
  ...sample.departments.map((d) => ({
    _id: `department-${d.slug}`,
    _type: "department",
    name: d.name,
    slug: { _type: "slug", current: d.slug },
    shortName: d.shortName,
    programme: d.programme,
    description: d.description,
    sortOrder: d.sortOrder,
  })),
  {
    _id: "homePage",
    _type: "homePage",
    seoTitle: sample.homePage.seoTitle || undefined,
    seoDescription: sample.homePage.seoDescription,
    sections: sample.homePage.sections.map((sec) =>
      sec._type === "textSection" ? { ...sec, body: blocks(sec.body) } : sec
    ),
  },
  ...sample.announcements.map((a, i) => ({ _id: `announcement-${i + 1}`, _type: "announcement", ...a })),
];

writeFileSync(join(here, "seed.ndjson"), docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to seed/seed.ndjson`);
