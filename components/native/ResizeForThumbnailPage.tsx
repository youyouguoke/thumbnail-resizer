import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";

function GuideSection({ section }: { section: PageSection }) {
  // The closing section carries the page's one call to action, back to the tool.
  if (section.id === "ready-to-upload") {
    return (
      <section className="closing" id={section.id}>
        <h2>{section.title}</h2>
        <p>{mdLinks(section.body ?? "")}</p>
        <p>
          {(["/"] as const).map((href) => (
            <Link key={href} className="btn-secondary closing-cta" href={href}>
              Resize a thumbnail
            </Link>
          ))}
        </p>
      </section>
    );
  }
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.items ? (
        section.id === "step-by-step" ? (
          <ol className="steps">
            {section.items.map((item, index) => (
              <li key={item.title}>
                <span className="n" aria-hidden="true">{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{mdLinks(item.body)}</p>
              </li>
            ))}
          </ol>
        ) : (
          <div className="cards">
            {section.items.map((item, index) => (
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

export default function ResizeForThumbnailPage({ content }: { content: PageContent }) {
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/resize-image-for-youtube-thumbnail/" />
      <main id="main">
        <div className="container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
          </div>
          {content.sections.map((section) => (
            <GuideSection key={section.id} section={section} />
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
            <Link className="btn-secondary" href="/">Resize a thumbnail</Link>
          </p>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
