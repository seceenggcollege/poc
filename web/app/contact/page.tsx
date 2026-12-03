import type { Metadata } from "next";
import { PageHero } from "@/components/SiteChrome";
import { getPage, getSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("contact");
  return { title: p.title, description: p.seoDescription, alternates: { canonical: "/contact/" } };
}

export default async function Contact() {
  const [page, s] = await Promise.all([getPage("contact"), getSettings()]);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.title + ", " + s.address)}`;
  return (
    <>
      <PageHero kicker={page.kicker} heading={page.heading} intro={page.intro} />
      <section className="band">
        <div className="wrap split contact">
          <dl>
            <div>
              <dt>Address</dt>
              <dd>{s.address}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd><a href={`mailto:${s.email}`}>{s.email}</a></dd>
            </div>
            <div>
              <dt>Directions</dt>
              <dd><a href={mapUrl} rel="noopener">Open in Google Maps</a></dd>
            </div>
          </dl>
          <aside className="panel">
            <h3 style={{ marginBottom: 10 }}>Online enquiry form</h3>
            <p style={{ color: "var(--muted)" }}>
              In the full build, an enquiry form here sends messages to the admissions inbox through a secure
              server function with spam protection. This static proof of concept lists the contact details instead.
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
