// Builds seed.ndjson from the website's sample content: site settings,
// header, footer, homepage, pages and announcements.
// Usage: npm run seed  (imports with --missing, so documents that already
// exist in the dataset, such as your departments, are left untouched).
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sample = JSON.parse(readFileSync(join(here, "../../web/content/sample.json"), "utf8"));

let n = 0;
const key = () => `k${(n++).toString(36)}`;

const blocks = (paras = []) =>
  paras.map((text) => ({
    _type: "block",
    _key: key(),
    style: "normal",
    markDefs: [],
    children: [{ _type: "span", _key: key(), text, marks: [] }],
  }));

const pageId = (slug) => (slug === "home" ? "homePage" : `page-${slug}`);

// Sample links name a page by slug; Sanity links reference the page document.
const link = (l, withKey = false) => {
  if (!l) return undefined;
  const out = { _type: "link", label: l.label, linkType: l.linkType };
  if (l.linkType === "external") out.url = l.url;
  else out.internalPage = { _type: "reference", _ref: pageId(l.page), _weak: true };
  if (withKey) out._key = l._key ?? key();
  return out;
};
const links = (list = []) => list.map((l) => link(l, true));

// Drop empty values (null images etc.) so documents stay clean.
const clean = (v) => {
  if (Array.isArray(v)) return v.map(clean);
  if (v && typeof v === "object")
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== null && x !== undefined && x !== "").map(([k, x]) => [k, clean(x)]));
  return v;
};

const section = (s) => {
  const out = { ...s, _key: s._key ?? key() };
  for (const f of ["primaryAction", "secondaryAction", "action"]) if (s[f]) out[f] = link(s[f]);
  if (s._type === "textSection") out.body = blocks(s.body);
  if (s._type === "stepsSection" || s._type === "contactSection") out.note = blocks(s.note);
  if (s.items) out.items = s.items.map((i) => ({ ...i, _key: i._key ?? key() }));
  if (s.steps) out.steps = s.steps.map((i) => ({ ...i, _key: i._key ?? key() }));
  return out;
};

const { siteSettings: st, header, footer, homePage } = sample;
const docs = [
  { _id: "siteSettings", _type: "siteSettings", ...st, bannerLink: link(st.bannerLink) },
  {
    _id: "header",
    _type: "header",
    menu: header.menu.map((m) => ({ _key: m._key ?? key(), _type: "navItem", link: link(m.link), children: links(m.children) })),
    button: link(header.button),
  },
  {
    _id: "footer",
    _type: "footer",
    about: footer.about,
    columns: footer.columns.map((c) => ({ _key: c._key ?? key(), _type: "footerColumn", heading: c.heading, links: links(c.links) })),
    copyright: footer.copyright,
  },
  { _id: "homePage", _type: "homePage", seoDescription: homePage.seoDescription, sections: homePage.sections.map(section) },
  ...sample.pages.map((p) => ({
    _id: pageId(p.slug),
    _type: "page",
    title: p.title,
    slug: { _type: "slug", current: p.slug },
    header: { _type: "pageHeader", kicker: p.header.kicker, heading: p.header.heading, intro: p.header.intro },
    sections: p.sections.map(section),
    seoDescription: p.seoDescription,
  })),
  // Departments are not seeded: the dataset already has the college's real ones.
  ...sample.announcements.map((a, i) => ({ _id: `announcement-${i + 1}`, _type: "announcement", ...a })),
].map(clean);

writeFileSync(join(here, "seed.ndjson"), docs.map((d) => JSON.stringify(d)).join("\n") + "\n");
console.log(`Wrote ${docs.length} documents to seed/seed.ndjson`);
