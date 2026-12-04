// Every page made in Sanity (About, Admissions, or any new one editors add)
// is built from this one route at build time.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Sections from "@/components/Sections";
import { PageHero } from "@/components/SiteChrome";
import { getPage, getPageSlugs, getSettings } from "@/lib/content";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getPageSlugs()).map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage((await params).slug);
  if (!page) return {};
  return {
    title: page.seoTitle ? { absolute: page.seoTitle } : page.title,
    description: page.seoDescription,
    alternates: { canonical: `/${page.slug}/` },
  };
}

export default async function SitePage({ params }: Props) {
  const [page, settings] = await Promise.all([getPage((await params).slug), getSettings()]);
  if (!page) notFound();
  return (
    <>
      {page.header ? <PageHero header={page.header} /> : null}
      <Sections sections={page.sections} settings={settings} hasPageHeader={Boolean(page.header)} />
    </>
  );
}
