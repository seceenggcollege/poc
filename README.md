# SECE website – Next.js + Sanity proof of concept

A static website (Home, About, Departments, Admissions, Contact, plus any page editors add)
built with Next.js 16, with every page, menu, image and footer item managed in Sanity,
ready to host on Vercel.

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
   npm run seed         # imports settings, header, footer, homepage, 4 pages, 3 announcements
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

## What editors can change in Sanity

Everything on the site comes from the Studio. Anything not yet created there falls back to
`web/content/sample.json`, so the site always builds.

| In the Studio | Controls |
|---|---|
| **Homepage** | The homepage, built from sections |
| **Pages** | Every other page: page header (label, heading, intro, image) and sections. New pages get their own address and can be linked from the menus |
| **Header** | Menu items in order, optional dropdown links under any item, and a highlighted button (e.g. Apply now) |
| **Footer** | Footer logo, about text, up to 4 link columns, accreditation and partner logos, social links, copyright line and bottom links |
| **Site settings** | College name, short name, header logo, address, phone, email, and the top banner text and link |
| **Departments** | Name, short name, card image, description, programmes, display order |
| **Faculty** | Unchanged from the live SECE content studio |
| **Announcements** | Title, date, summary, thumbnail image, optional link |

Sections available on any page, each with **Show / Hide**:

| Section | Content and images |
|---|---|
| Hero | Label, heading, intro, two buttons, large photo (illustration if empty) |
| Key figures | Up to 6 figures, optional photo beside them |
| Departments | All, the first N, or hand-picked; cards show each department's image |
| Announcements | Newest N, with each announcement's thumbnail |
| Text and image | Heading, formatted text, image on the left or right, link |
| Steps | Numbered steps plus a side panel with image, text and button |
| Contact details | Address, phone and email from Site settings, map link, side panel with image and text |
| Call to action | Heading, text, button, optional darkened background photo |

Links and buttons pick a page from the Studio or take an outside address, so editors never
type internal URLs. Every image asks for alternative text.

`npm run seed` (in `studio/`) loads the sample settings, header, footer, homepage, pages and
announcements. It uses `--missing`, so documents already in the dataset (such as the
departments and faculty) are never overwritten.

To add a new kind of section: define it in `studio/schemaTypes/sections.ts` (it joins
`pageSections` automatically), map its fields in `resolveSections()` in
`web/lib/content.ts`, and add a component case in `web/components/Sections.tsx`.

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
