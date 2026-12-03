import Link from "next/link";
import type { SiteSettings } from "@/lib/content";
import { contentSource } from "@/lib/content";
import NavLinks from "./NavLinks";

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/about/", label: "About" },
  { href: "/departments/", label: "Departments" },
  { href: "/admissions/", label: "Admissions" },
  { href: "/contact/", label: "Contact" },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {settings.admissionsBanner ? (
        <div className="banner">
          {settings.admissionsBanner} <Link href="/admissions/">How to apply</Link>
        </div>
      ) : null}
      <header className="header">
        <div className="wrap">
          <Link className="brand" href="/">
            <span className="mark" aria-hidden="true">{settings.shortTitle}</span>
            <span>
              <strong>{settings.title}</strong>
              <small>Coimbatore, Tamil Nadu</small>
            </span>
          </Link>
          <nav aria-label="Main">
            <NavLinks items={NAV} />
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="cols">
          <div>
            <h3>{settings.title}</h3>
            <p style={{ color: "var(--muted)", marginTop: 8 }}>{settings.tagline}</p>
          </div>
          <div>
            <ul>
              {NAV.map((n) => (
                <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
              ))}
            </ul>
          </div>
          <address style={{ fontStyle: "normal", color: "var(--muted)" }}>
            {settings.address}
            <br />
            Phone: <a href={`tel:${settings.phone.replace(/\s/g, "")}`}>{settings.phone}</a>
            <br />
            Email: <a href={`mailto:${settings.email}`}>{settings.email}</a>
          </address>
        </div>
        <p className="note">
          Proof of concept with sample content · Built with Next.js and Sanity · Content source:{" "}
          {contentSource === "sanity" ? "Sanity CMS" : "built-in sample (no Sanity project connected)"}
        </p>
      </div>
    </footer>
  );
}

export function PageHero({ kicker, heading, intro }: { kicker?: string; heading: string; intro?: string }) {
  return (
    <section className="phero">
      <div className="wrap">
        {kicker ? <div className="kicker">{kicker}</div> : null}
        <h1>{heading}</h1>
        {intro ? <p className="lead">{intro}</p> : null}
      </div>
    </section>
  );
}
