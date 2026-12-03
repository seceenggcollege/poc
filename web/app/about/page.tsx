import type { Metadata } from "next";
import { PageHero } from "@/components/SiteChrome";
import RichText from "@/components/RichText";
import { getPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("about");
  return { title: p.title, description: p.seoDescription, alternates: { canonical: "/about/" } };
}

export default async function About() {
  const page = await getPage("about");
  return (
    <>
      <PageHero kicker={page.kicker} heading={page.heading} intro={page.intro} />
      <section className="band">
        <div className="wrap split">
          <RichText value={page.body} />
          {page.highlights.length ? (
            <aside className="panel" aria-label="Key figures">
              <div style={{ display: "grid", gap: 18 }}>
                {page.highlights.map((h) => (
                  <div className="stat" key={h.label} style={{ background: "transparent", padding: 0 }}>
                    <b>{h.value}</b>
                    <span>{h.label}</span>
                  </div>
                ))}
              </div>
            </aside>
          ) : null}
        </div>
      </section>
    </>
  );
}
