import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";

/** A content section of the about page: prose, a step list, or a card grid. */
function AboutSection({ section }: { section: PageSection }) {
  const items = section.items;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.steps ? (
        <ol className="steps">
          {section.steps.map((step) => (
            <li key={step.title}>
              <strong>{mdLinks(step.title)}</strong>
              <p>{mdLinks(step.body)}</p>
            </li>
          ))}
        </ol>
      ) : null}
      {items ? (
        section.id === "three-steps" ? (
          <ol className="steps">
            {items.map((item, i) => (
              <li key={item.title}>
                <span className="n" aria-hidden="true">{i + 1}</span>
                <div>
                  <h3>{item.title.replace(/^\d+\.\s*/, "")}</h3>
                  <p>{mdLinks(item.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="cards">
            {items.map((item) => (
              <div className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p>{mdLinks(item.body)}</p>
              </div>
            ))}
          </div>
        )
      ) : null}
    </section>
  );
}

export default function AboutPage({ content }: { content: PageContent }) {
  const [primary, secondary] = content.ctas;
  // The page shows its last change; the route's recorded date backs a content file without one.
  const lastModified = content.lastModified ?? siteConfig.routes.find((page) => page.path === "/about/")?.lastModified;
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/about/" />
      <main id="main">
        <div className="ss-container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
            {lastModified ? (
              <p className="checked">Last updated <time dateTime={lastModified}>{lastModified}</time></p>
            ) : null}
            <p>
              {primary ? (
                <Link className="primary page-cta" href={primary.href}>
                  {primary.label}
                </Link>
              ) : null}
              {secondary ? (
                <>
                  {" "}
                  <Link className="btn-secondary page-cta" href={secondary.href}>
                    {secondary.label}
                  </Link>
                </>
              ) : null}
            </p>
          </div>
          {content.sections.map((section) => (
            <AboutSection key={section.id} section={section} />
          ))}
          {content.faq && content.faq.length ? (
            <section className="doc-section" id="faq">
              <h2>Frequently asked questions</h2>
              <div className="faq-list">
                {content.faq.map((item) => (
                  <details key={item.question}>
                    <summary>{item.question}</summary>
                    <p>{mdLinks(item.answer)}</p>
                  </details>
                ))}
              </div>
            </section>
          ) : null}
          <p className="related">
            Related: <Link className="btn-secondary" href="/youtube-thumbnail-size/">YouTube thumbnail size guide</Link> ·{" "}
            <Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">How to resize an image</Link>
          </p>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
