# SECE website – Next.js + Sanity proof of concept

A 5-page static website (Home, About, Departments, Admissions, Contact) built with
Next.js 16, content managed in Sanity, ready to host on Vercel.

```
sece-poc/
├── web/      Next.js site (static export → web/out)
└── studio/   Sanity Studio: content model + sample content seed
```

The site builds **with or without** Sanity. With no Sanity project set, it uses the
sample content in `web/content/sample.json`. Once `SANITY_PROJECT_ID` is set, every
page reads from Sanity instead; the footer shows which source is in use.

## 1. Run it locally

```bash
cd web
npm install
npm run dev          # http://localhost:3000
npm run build        # static files in web/out
```

## 2. Connect Sanity (about 10 minutes)

1. Create a free project at https://www.sanity.io/manage (dataset: `production`).
   Note the **Project ID**.
2. In `studio/`, create `.env`:
   ```
   SANITY_STUDIO_PROJECT_ID=nh24j5w4
   SANITY_STUDIO_DATASET=production
   ```
3. Load the sample content and open the Studio:
   ```bash
   cd studio
   npm install
   npx sanity login
   npm run seed         # imports 20 documents: settings, 5 pages, 11 departments, 3 announcements
   npm run dev          # Studio at http://localhost:3333
   npm run deploy       # optional: hosts the Studio at https://sece-website.sanity.studio
   ```
4. In `web/`, create `.env.local` with `SANITY_PROJECT_ID=nh24j5w4` and
   rebuild. The footer now says "Content source: Sanity CMS".

The dataset is public-read by default (fine for public website content). For a private
dataset, add a read token as `SANITY_READ_TOKEN`.

## 3. Host on Vercel

1. Push this folder to a GitHub repository.
2. In Vercel: **Add New → Project**, import the repo, set **Root Directory** to `web`.
   Vercel detects Next.js; no other build settings needed.
3. Add environment variables (Production and Preview):
   - `SANITY_PROJECT_ID` – `nh24j5w4`
   - `SANITY_DATASET` – `production`
   - `NEXT_PUBLIC_SITE_URL` – the Vercel URL for now, later `https://sece.ac.in`
4. Deploy. `web/vercel.json` adds the security headers (HSTS, CSP, X-Frame-Options,
   Referrer-Policy, Permissions-Policy).
5. **Publish → live:** in Vercel, Settings → Git → Deploy Hooks, create a hook and copy its
   URL. In Sanity (manage → API → Webhooks), add a webhook to that URL, triggered on
   create/update/delete. Publishing in the Studio now rebuilds the site in about a minute.
6. Add the Vercel site URL to Sanity's CORS origins only if you embed the Studio or
   fetch content from the browser (this POC fetches at build time, so it isn't needed).

## Managing the homepage

The homepage is one Sanity document, **Homepage**, at the top of the Studio. It holds a
list of sections that editors add, drag to reorder, hide or remove:

| Section | What editors control |
|---|---|
| Hero | Label, heading, intro, campus photo (with alt text), two buttons |
| Key figures | Up to 6 figures, each a value and a label |
| Departments | Heading, intro, first N in display order or hand-picked departments |
| Announcements | Heading, how many of the newest announcements to show |
| Text panel | Heading, rich text, one link |
| Call to action | Heading, line of text, one button |

Every section has **Show / Hide**, so a section can come off the site without losing its
content. Buttons link to a site page from a list, or to an outside https address. The
SEO tab holds the homepage's search title and description.

To add a new kind of section: define it in `studio/schemaTypes/home/sections.ts`, add it
to the `sections` list in `homePage.ts`, add its fields to `getHomePage()` in
`web/lib/content.ts`, and add a component case in `web/components/HomeSections.tsx`.

## What's included

- Content model: site settings (singleton), pages, departments, announcements,
  with validation and help text for editors.
- SEO and AI-search basics: per-page titles and descriptions, canonical URLs,
  `sitemap.xml`, `robots.txt`, `llms.txt`, schema.org `CollegeOrUniversity` data.
- Accessibility: skip link, landmarks, visible focus, 44 px touch targets, reduced motion.
- No server, database or plugins to patch.

## Not in the POC (full build)

Enquiry form with a server function and spam protection, faculty profiles, news and
event detail pages, images from Sanity, search, WordPress content-import scripts and
301 redirects from old URLs.

All college details and figures in `sample.json` are sample content for the POC and
must be checked by the college before launch.
