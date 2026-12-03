import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/SiteChrome";
import RichText from "@/components/RichText";
import { getPage, getSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("admissions");
  return { title: p.title, description: p.seoDescription, alternates: { canonical: "/admissions/" } };
}

export default async function Admissions() {
  const [page, settings] = await Promise.all([getPage("admissions"), getSettings()]);
  return (
    <>
      <PageHero kicker={page.kicker} heading={page.heading} intro={page.intro} />
      <section className="band">
        <div className="wrap split">
          <div>
            <h2 style={{ marginBottom: 20 }}>Four steps to join</h2>
            <ol className="steps">
              {page.steps.map((s) => (
                <li key={s.title}>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <aside className="panel">
            <h3 style={{ marginBottom: 12 }}>Good to know</h3>
            <RichText value={page.body} />
            <p style={{ marginTop: 8 }}>
              Admissions office: <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
              <br />
              <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </p>
            <Link className="btn solid" href="/contact/">Contact admissions</Link>
          </aside>
        </div>
      </section>
    </>
  );
}
