import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";
import { ClosingSection } from "./ResizeForThumbnailPage";

const CLOSING_ID = "make-a-gta-6-thumbnail";

function AwardSection({ section }: { section: PageSection }) {
  if (section.id === CLOSING_ID) return null;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.table?.lastCheckedAt ? (
        <p className="checked">Checked <time dateTime={section.table.lastCheckedAt}>{section.table.lastCheckedAt}</time></p>
      ) : null}
      {section.table ? (
        <div className="ss-scroll">
          <table>
            <caption>{section.table.caption}</caption>
            <thead>
              <tr>
                {section.table.columns.map((column) => (
                  <th key={column} scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row) => (
                <tr key={row.cells.join("|")}>
                  {row.cells.map((cell, i) => (i === 0 ? <th key={i} scope="row">{cell}</th> : <td key={i}>{cell}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {section.items ? (
        <div className="cards">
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

export default function GameAwardsPage({ content }: { content: PageContent }) {
  const closing = content.sections.find((s) => s.id === CLOSING_ID);
  const cta = content.ctas[0];
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/gta-vi-game-awards/" />
      <main id="main">
        <div className="ss-container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
          </div>
          {content.sections.map((section) => (
            <AwardSection key={section.id} section={section} />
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
            Related: <Link className="btn-secondary" href="/youtube-thumbnail-size/">youtube thumbnail size guide</Link>
            {" "}&middot;{" "}
            <Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">How to resize an image</Link>
          </p>
          {closing && cta ? <ClosingSection section={closing} label={cta.label} href={cta.href} /> : null}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
