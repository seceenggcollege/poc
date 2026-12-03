import type { Metadata } from "next";
import Link from "next/link";
import CampusArt from "@/components/CampusArt";
import { formatDate, getAnnouncements, getDepartments, getPage } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("home");
  return { description: p.seoDescription, alternates: { canonical: "/" } };
}

export default async function Home() {
  const [page, departments, news] = await Promise.all([getPage("home"), getDepartments(), getAnnouncements(3)]);
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            {page.kicker ? <div className="kicker">{page.kicker}</div> : null}
            <h1>{page.heading}</h1>
            {page.intro ? <p className="lead">{page.intro}</p> : null}
            <div className="actions">
              <Link className="btn light" href="/admissions/">How to apply</Link>
              <Link className="btn ghost" href="/departments/">Explore departments</Link>
            </div>
          </div>
          <div className="art">
            <CampusArt />
          </div>
        </div>
      </section>

      {page.highlights.length ? (
        <section className="band">
          <div className="wrap">
            <div className="stats">
              {page.highlights.map((h) => (
                <div className="stat" key={h.label}>
                  <b>{h.value}</b>
                  <span>{h.label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="band soft">
        <div className="wrap">
          <div className="shead">
            <h2>Departments</h2>
            <Link href="/departments/">All {departments.length} departments →</Link>
          </div>
          <div className="grid">
            {departments.slice(0, 6).map((d) => (
              <article className="card" key={d.slug}>
                <h3>{d.name}</h3>
                <p>{d.description}</p>
                <div className="tags">{d.programme.map((p) => <span className="tag" key={p}>{p}</span>)}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap split">
          <div>
            <h2 style={{ marginBottom: 16 }}>Announcements</h2>
            <ul className="news">
              {news.map((n) => (
                <li key={n.title}>
                  <time dateTime={n.date}>{formatDate(n.date)}</time>
                  <div>
                    <h3>{n.title}</h3>
                    <p>{n.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="panel">
            <h3 style={{ marginBottom: 10 }}>Learning by building</h3>
            {page.body.map((b, i) => (
              <p key={i} style={{ color: "var(--muted)" }}>
                {"children" in b ? (b.children as { text: string }[]).map((c) => c.text).join("") : ""}
              </p>
            ))}
            <Link href="/about/" style={{ color: "var(--teal)", fontWeight: 600, textDecoration: "none" }}>About SECE →</Link>
          </div>
        </div>
      </section>

      <section className="band cta">
        <div className="wrap">
          <div>
            <h2>Start your engineering journey</h2>
            <p>Talk to the admissions office about programmes, eligibility and fees.</p>
          </div>
          <Link className="btn light" href="/contact/">Contact admissions</Link>
        </div>
      </section>
    </>
  );
}
