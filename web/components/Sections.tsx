// Renders any page's sections in the order editors set in Sanity.
// Add a case here when you add a section type to the Studio.
import Link from "next/link";
import CampusArt from "@/components/CampusArt";
import RichText from "@/components/RichText";
import { ActionLink, Picture } from "@/components/SiteChrome";
import {
  formatDate,
  type AnnouncementsSection,
  type ContactSection,
  type CtaSection,
  type DepartmentsSection,
  type HeroSection,
  type Section,
  type SiteSettings,
  type StatsSection,
  type StepsSection,
  type TextSection,
} from "@/lib/content";

const textLink: React.CSSProperties = { color: "var(--teal)", fontWeight: 600, textDecoration: "none" };

function Hero({ s, first }: { s: HeroSection; first: boolean }) {
  const H = first ? "h1" : "h2";
  return (
    <section className="hero">
      <div className="wrap">
        <div>
          {s.kicker ? <div className="kicker">{s.kicker}</div> : null}
          <H className="display">{s.heading}</H>
          {s.intro ? <p className="lead">{s.intro}</p> : null}
          {s.primaryAction || s.secondaryAction ? (
            <div className="actions">
              <ActionLink action={s.primaryAction} className="btn light" />
              <ActionLink action={s.secondaryAction} className="btn ghost" />
            </div>
          ) : null}
        </div>
        <div className="art">{s.image ? <Picture img={s.image} className="cover" /> : <CampusArt />}</div>
      </div>
    </section>
  );
}

function Stats({ s }: { s: StatsSection }) {
  if (!s.items.length) return null;
  const grid = (
    <div className="stats">
      {s.items.map((h) => (
        <div className="stat" key={h._key}>
          <b>{h.value}</b>
          <span>{h.label}</span>
        </div>
      ))}
    </div>
  );
  return (
    <section className="band">
      <div className="wrap">
        {s.heading ? <h2 style={{ marginBottom: 20 }}>{s.heading}</h2> : null}
        {s.image ? (
          <div className="split even">
            <Picture img={s.image} className="rounded" />
            {grid}
          </div>
        ) : (
          grid
        )}
      </div>
    </section>
  );
}

function Departments({ s }: { s: DepartmentsSection }) {
  if (!s.departments.length) return null;
  return (
    <section className="band soft">
      <div className="wrap">
        <div className="shead">
          <div>
            <h2>{s.heading}</h2>
            {s.intro ? <p style={{ color: "var(--muted)", margin: "10px 0 0" }}>{s.intro}</p> : null}
          </div>
          {s.linkLabel ? <Link href="/departments/">{s.linkLabel} ({s.total}) →</Link> : null}
        </div>
        <div className="grid">
          {s.departments.map((d) => (
            <article className="card" key={d.slug}>
              {d.image ? <Picture img={d.image} className="card-img" /> : null}
              <h3>{d.name}</h3>
              {d.description ? <p>{d.description}</p> : null}
              {d.programme.length ? (
                <div className="tags">
                  {d.programme.map((p) => <span className="tag" key={p}>{p === "UG" ? "Undergraduate" : p === "PG" ? "Postgraduate" : p}</span>)}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function AnnouncementList({ s }: { s: AnnouncementsSection }) {
  return (
    <div>
      <h2 style={{ marginBottom: 16 }}>{s.heading}</h2>
      <ul className="news">
        {s.items.map((n) => (
          <li key={n.key} className={n.image ? "with-thumb" : undefined}>
            <time dateTime={n.date}>{formatDate(n.date)}</time>
            <div>
              <h3>{n.title}</h3>
              {n.summary ? <p>{n.summary}</p> : null}
              {n.action ? <ActionLink action={n.action} style={textLink} /> : null}
            </div>
            {n.image ? <Picture img={n.image} className="thumb" /> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

function TextPanel({ s }: { s: TextSection }) {
  return (
    <div className="panel">
      <h3 style={{ marginBottom: 10 }}>{s.heading}</h3>
      <div style={{ color: "var(--muted)" }}><RichText value={s.body} /></div>
      <ActionLink action={s.action} style={textLink} />
    </div>
  );
}

function TextBlock({ s }: { s: TextSection }) {
  const text = (
    <div>
      <h2 style={{ marginBottom: 16 }}>{s.heading}</h2>
      <RichText value={s.body} />
      <ActionLink action={s.action} className="btn solid" />
    </div>
  );
  return (
    <section className="band">
      {s.image ? (
        <div className={`wrap split even${s.imagePosition === "left" ? " flip" : ""}`}>
          {text}
          <Picture img={s.image} className="rounded" />
        </div>
      ) : (
        <div className="wrap" style={{ maxWidth: 860 }}>{text}</div>
      )}
    </section>
  );
}

function Steps({ s }: { s: StepsSection }) {
  const hasPanel = s.noteHeading || s.note.length || s.image || s.action;
  return (
    <section className="band">
      <div className={hasPanel ? "wrap split" : "wrap"}>
        <div>
          <h2 style={{ marginBottom: 20 }}>{s.heading}</h2>
          <ol className="steps">
            {s.steps.map((st) => (
              <li key={st._key}>
                <div>
                  <h3>{st.title}</h3>
                  {st.text ? <p>{st.text}</p> : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
        {hasPanel ? (
          <aside className="panel">
            {s.image ? <Picture img={s.image} className="rounded" style={{ marginBottom: 16 }} /> : null}
            {s.noteHeading ? <h3 style={{ marginBottom: 12 }}>{s.noteHeading}</h3> : null}
            <RichText value={s.note} />
            <ActionLink action={s.action} className="btn solid" />
          </aside>
        ) : null}
      </div>
    </section>
  );
}

function Contact({ s, settings }: { s: ContactSection; settings: SiteSettings }) {
  return (
    <section className="band">
      <div className="wrap split contact">
        <div>
          {s.heading ? <h2 style={{ marginBottom: 20 }}>{s.heading}</h2> : null}
          <dl>
            <div><dt>Address</dt><dd>{settings.address}</dd></div>
            <div><dt>Phone</dt><dd><a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${settings.email}`}>{settings.email}</a></dd></div>
            {s.mapUrl ? <div><dt>Directions</dt><dd><a href={s.mapUrl} rel="noopener">Open in Google Maps</a></dd></div> : null}
          </dl>
        </div>
        {s.image || s.noteHeading || s.note.length ? (
          <aside className="panel">
            {s.image ? <Picture img={s.image} className="rounded" style={{ marginBottom: 16 }} /> : null}
            {s.noteHeading ? <h3 style={{ marginBottom: 10 }}>{s.noteHeading}</h3> : null}
            <div style={{ color: "var(--muted)" }}><RichText value={s.note} /></div>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

function Cta({ s }: { s: CtaSection }) {
  return (
    <section className={`band cta${s.image ? " with-image" : ""}`}>
      {s.image ? <Picture img={{ ...s.image, alt: "" }} className="cta-bg" /> : null}
      <div className="wrap">
        <div>
          <h2>{s.heading}</h2>
          {s.text ? <p>{s.text}</p> : null}
        </div>
        <ActionLink action={s.action} className="btn light" />
      </div>
    </section>
  );
}

export default function Sections({ sections, settings, hasPageHeader }: { sections: Section[]; settings: SiteSettings; hasPageHeader: boolean }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const next = sections[i + 1];
    switch (s._type) {
      case "heroSection":
        out.push(<Hero key={s._key} s={s} first={!hasPageHeader && i === 0} />);
        break;
      case "statsSection":
        out.push(<Stats key={s._key} s={s} />);
        break;
      case "departmentsSection":
        out.push(<Departments key={s._key} s={s} />);
        break;
      case "announcementsSection":
        // Announcements followed by a text section without an image sit side by side.
        if (next?._type === "textSection" && !next.image) {
          out.push(
            <section className="band" key={s._key}>
              <div className="wrap split">
                <AnnouncementList s={s} />
                <TextPanel s={next} />
              </div>
            </section>
          );
          i++;
        } else if (s.items.length) {
          out.push(
            <section className="band" key={s._key}>
              <div className="wrap"><AnnouncementList s={s} /></div>
            </section>
          );
        }
        break;
      case "textSection":
        out.push(<TextBlock key={s._key} s={s} />);
        break;
      case "stepsSection":
        out.push(<Steps key={s._key} s={s} />);
        break;
      case "contactSection":
        out.push(<Contact key={s._key} s={s} settings={settings} />);
        break;
      case "ctaSection":
        out.push(<Cta key={s._key} s={s} />);
        break;
    }
  }
  return <>{out}</>;
}
