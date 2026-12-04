import type { Metadata } from "next";
import { PageHero } from "@/components/SiteChrome";
import { getDepartments, getPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("departments");
  return { title: p.title, description: p.seoDescription, alternates: { canonical: "/departments/" } };
}

export default async function Departments() {
  const [page, departments] = await Promise.all([getPage("departments"), getDepartments()]);
  const pg = departments.filter((d) => d.programme.includes("PG")).length;
  return (
    <>
      <PageHero kicker={page.kicker} heading={page.heading} intro={page.intro} />
      <section className="band">
        <div className="wrap">
          <p style={{ color: "var(--muted)", marginBottom: 20 }}>
            {departments.length} departments · {pg} with postgraduate programmes
          </p>
          <div className="grid">
            {departments.map((d) => (
              <article className="card" key={d.slug} id={d.slug}>
                <h3>{d.name}</h3>
                {d.description ? <p>{d.description}</p> : null}
                <div className="tags">
                  {d.programme.map((p) => (
                    <span className="tag" key={p}>{p === "UG" ? "Undergraduate" : "Postgraduate"}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
