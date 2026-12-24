import Link from "next/link";

import type { PageContent, PageSection } from "../../lib/content";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import ThumbnailTool from "./ThumbnailTool";
import { mdLinks } from "./HomePage";

function SectionBlock({ section }: { section: PageSection }) {
  if (section.id === "resize-yours") return null;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.items ? (
        <div className="cards equal">
          {section.items.map((item) => (
            <div className="card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{mdLinks(item.body)}</p>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export default function AiBlogPostImagePage({ content }: { content: PageContent }) {
  const t = uiStringsFor(siteConfig.language);
  const closing = content.sections.find((s) => s.id === "resize-yours");
  const lastModified = content.lastModified ?? siteConfig.routes.find((page) => page.path === "/ai-blog-post-image-generator/")?.lastModified;
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/ai-blog-post-image-generator/" />
      <main id="main">
        <div className="ss-container">
          <div className="tool-page" id="tool">
            <h1 className="tool-title text-display">{content.h1}</h1>
            <ThumbnailTool strings={t} preset="youtube" />
          </div>
          <p className="lede tool-lede">{mdLinks(content.heroText)}</p>
          {lastModified ? (
            <p className="checked">
              Last updated <time dateTime={lastModified}>{lastModified}</time>
            </p>
          ) : null}
          {content.sections.map((section) => (
            <SectionBlock key={section.id} section={section} />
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
            Related: <Link className="btn-secondary" href="/ai-baby-god-image-generator/">AI baby god picture size</Link> ·{" "}
            <Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">Resize guide for YouTube thumbnails</Link>
          </p>
          {closing ? (
            <section className="closing" id={closing.id}>
              <h2>{closing.title}</h2>
              <p>{mdLinks(closing.body ?? "")}</p>
              <p>
                <Link className="primary closing-cta" href="#tool">
                  {content.ctas[0]?.label ?? "Resize your hero"}
                </Link>
              </p>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
