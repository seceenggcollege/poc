// Renders the homepage sections in the order editors set in Sanity.
// One component per section type; add a case here when you add a
// section type to the Studio.
import Link from "next/link";
import CampusArt from "@/components/CampusArt";
import RichText from "@/components/RichText";
import {
  formatDate,
  type Action,
  type AnnouncementsSection,
  type CtaSection,
  type DepartmentsSection,
  type HeroSection,
  type HomeSection,
  type StatsSection,
  type TextSection,
} from "@/lib/content";

function ActionLink({ action, className, style }: { action?: Action | null; className?: string; style?: React.CSSProperties }) {
  if (!action) return null;
  return action.external ? (
    <a className={className} style={style} href={action.href} rel="noopener">{action.label}</a>
  ) : (
    <Link className={className} style={style} href={action.href}>{action.label}</Link>
  );
}

const textLink: React.CSSProperties = { color: "var(--teal)", fontWeight: 600, textDecoration: "none" };

function Hero({ s }: { s: HeroSection }) {
  return (
    <section className="hero">
      <div className="wrap">
        <div>
          {s.kicker ? <div className="kicker">{s.kicker}</div> : null}
          <h1>{s.heading}</h1>
          {s.intro ? <p className="lead">{s.intro}</p> : null}
          {s.primaryAction || s.secondaryAction ? (
            <div className="actions">
              <ActionLink action={s.primaryAction} className="btn light" />
              <ActionLink action={s.secondaryAction} className="btn ghost" />
            </div>
          ) : null}
        </div>
        <div className="art">
          {s.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image.url} alt={s.image.alt} width={1400} height={1020} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <CampusArt />
          )}
        </div>
      </div>
    </section>
  );
}

function Stats({ s }: { s: StatsSection }) {
  if (!s.items.length) return null;
  return (
    <section className="band">
      <div className="wrap">
        {s.heading ? <h2 style={{ marginBottom: 20 }}>{s.heading}</h2> : null}
        <div className="stats">
          {s.items.map((h) => (
            <div className="stat" key={h._key}>
              <b>{h.value}</b>
              <span>{h.label}</span>
            </div>
          ))}
        </div>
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
          <Link href="/departments/">{s.linkLabel || "All departments"} ({s.total}) →</Link>
        </div>
        <div className="grid">
          {s.departments.map((d) => (
            <article className="card" key={d.slug}>
              <h3>{d.name}</h3>
              {d.description ? <p>{d.description}</p> : null}
              {d.programme.length ? (
                <div className="tags">{d.programme.map((p) => <span className="tag" key={p}>{p}</span>)}</div>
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
          <li key={n.title + n.date}>
            <time dateTime={n.date}>{formatDate(n.date)}</time>
            <div>
              <h3>{n.title}</h3>
              <p>{n.summary}</p>
            </div>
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
      <div style={{ color: "var(--muted)" }}>
        <RichText value={s.body} />
      </div>
      <ActionLink action={s.action} style={textLink} />
    </div>
  );
}

function Cta({ s }: { s: CtaSection }) {
  return (
    <section className="band cta">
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

export default function HomeSections({ sections }: { sections: HomeSection[] }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < sections.length; i++) {
    const s = sections[i];
    const next = sections[i + 1];
    switch (s._type) {
      case "heroSection":
        out.push(<Hero key={s._key} s={s} />);
        break;
      case "statsSection":
        out.push(<Stats key={s._key} s={s} />);
        break;
      case "departmentsSection":
        out.push(<Departments key={s._key} s={s} />);
        break;
      case "announcementsSection":
        // Announcements followed by a text panel sit side by side.
        if (next?._type === "textSection") {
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
        out.push(
          <section className="band" key={s._key}>
            <div className="wrap" style={{ maxWidth: 820 }}><TextPanel s={s} /></div>
          </section>
        );
        break;
      case "ctaSection":
        out.push(<Cta key={s._key} s={s} />);
        break;
    }
  }
  return <>{out}</>;
}
