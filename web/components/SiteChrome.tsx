import Link from "next/link";
import { contentSource, type Action, type Footer, type Header, type Img, type PageHeader, type SiteSettings } from "@/lib/content";
import NavLinks from "./NavLinks";

export function ActionLink({ action, className, style }: { action?: Action | null; className?: string; style?: React.CSSProperties }) {
  if (!action) return null;
  return action.external ? (
    <a className={className} style={style} href={action.href} rel="noopener">{action.label}</a>
  ) : (
    <Link className={className} style={style} href={action.href}>{action.label}</Link>
  );
}

export function Picture({ img, className, style }: { img: Img; className?: string; style?: React.CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={className} style={style} src={img.url} alt={img.alt} width={img.width} height={img.height} loading="lazy" />;
}

export function SiteHeader({ settings, header }: { settings: SiteSettings; header: Header }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {settings.banner ? (
        <div className="banner">
          {settings.banner.text} <ActionLink action={settings.banner.action} />
        </div>
      ) : null}
      <header className="header">
        <div className="wrap">
          <Link className="brand" href="/">
            {settings.logo ? (
              <Picture img={settings.logo} className="logo" />
            ) : (
              <span className="mark" aria-hidden="true">{settings.shortTitle}</span>
            )}
            <span>
              <strong>{settings.title}</strong>
              <small>Coimbatore, Tamil Nadu</small>
            </span>
          </Link>
          <nav aria-label="Main" className="mainnav">
            <NavLinks items={header.menu} />
            <ActionLink action={header.button} className="btn solid small" />
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ settings, footer }: { settings: SiteSettings; footer: Footer }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="cols">
          <div>
            {footer.logo ? <Picture img={footer.logo} className="logo" style={{ marginBottom: 12 }} /> : <h3>{settings.title}</h3>}
            {footer.about ? <p style={{ color: "var(--muted)", marginTop: 8 }}>{footer.about}</p> : null}
          </div>
          {footer.columns.map((c) => (
            <div key={c.key}>
              <h4>{c.heading}</h4>
              <ul>
                {c.links.map((l) => (
                  <li key={l.href + l.label}><ActionLink action={l} /></li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4>Contact</h4>
            <address style={{ fontStyle: "normal", color: "var(--muted)" }}>
              {settings.address}
              <br />
              Phone: <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
              <br />
              Email: <a href={`mailto:${settings.email}`}>{settings.email}</a>
            </address>
            {footer.social.length ? (
              <ul className="social">
                {footer.social.map((s) => (
                  <li key={s.key}><a href={s.url} rel="noopener">{s.platform}</a></li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
        {footer.badges.length ? (
          <ul className="badges" aria-label="Accreditations and partners">
            {footer.badges.map((b) => (
              <li key={b.key}>
                {b.url ? <a href={b.url} rel="noopener"><Picture img={b.image} /></a> : <Picture img={b.image} />}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="note">
          <span>{footer.copyright}</span>
          {footer.legalLinks.map((l) => (
            <ActionLink key={l.href + l.label} action={l} />
          ))}
          <span>
            Proof of concept · Content source: {contentSource === "sanity" ? "Sanity CMS" : "built-in sample (no Sanity project connected)"}
          </span>
        </div>
      </div>
    </footer>
  );
}

export function PageHero({ header }: { header: PageHeader }) {
  return (
    <section className={`phero${header.image ? " with-image" : ""}`}>
      <div className="wrap">
        <div>
          {header.kicker ? <div className="kicker">{header.kicker}</div> : null}
          <h1>{header.heading}</h1>
          {header.intro ? <p className="lead">{header.intro}</p> : null}
        </div>
        {header.image ? <Picture img={header.image} className="phero-img" /> : null}
      </div>
    </section>
  );
}
