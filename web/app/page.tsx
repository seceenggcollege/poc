import type { Metadata } from "next";
import HomeSections from "@/components/HomeSections";
import { getHomePage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const home = await getHomePage();
  return {
    ...(home.seoTitle ? { title: { absolute: home.seoTitle } } : {}),
    description: home.seoDescription,
    alternates: { canonical: "/" },
  };
}

export default async function Home() {
  const home = await getHomePage();
  return <HomeSections sections={home.sections} />;
}
