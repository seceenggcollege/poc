import type { Metadata } from "next";
import Sections from "@/components/Sections";
import { getHomePage, getSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePage();
  return {
    ...(home.seoTitle ? { title: { absolute: home.seoTitle } } : {}),
    description: home.seoDescription,
    alternates: { canonical: "/" },
  };
}

export default async function Home() {
  const [home, settings] = await Promise.all([getHomePage(), getSettings()]);
  return <Sections sections={home.sections} settings={settings} hasPageHeader={false} />;
}
