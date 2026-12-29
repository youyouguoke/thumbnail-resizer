import Link from "next/link";

import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import ThumbnailTool from "./ThumbnailTool";
import { mdLinks } from "./HomePage";

const CURRENT_PATH = "/add-border-to-image/";

/** A square photo before and after padding, drawn in code to one scale. */
function PadDiagram() {
  return (
    <figure className="diagram" aria-label="A square photo next to the same photo padded with an even border into the 16:9 frame">
      <div className="diagram-row">
        <div>
          <svg viewBox="0 0 113 113" width={113} height={113} role="img" aria-label="The square original, 1:1">
            <rect x="0.5" y="0.5" width="112" height="112" rx="4" className="dg-src" />
            <circle cx="56.5" cy="45" r="16" className="dg-subject" />
          </svg>
          <figcaption>Before: the square original</figcaption>
        </div>
        <div>
          <svg viewBox="0 0 200 113" width={200} height={113} role="img" aria-label="The same square photo centered in a 16:9 frame with an even border of the chosen color on all four sides">
            <rect x="0.5" y="0.5" width="199" height="112" rx="4" className="dg-pad" />
            <rect x="43.5" y="0.5" width="112" height="112" rx="4" className="dg-kept" />
            <circle cx="99.5" cy="45" r="16" className="dg-subject" />
          </svg>
          <figcaption>After: padded to 1280×720, border even on all four sides</figcaption>
        </div>
      </div>
    </figure>
  );
}

function SectionBlock({ section }: { section: PageSection }) {
  if (section.id === "try-it") return null; // rendered as the closing section below
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.id === "before-after" ? <PadDiagram /> : null}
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

export default function AddBorderPage({ route, content }: { route: unknown; content: PageContent }) {
  void route;
  const t = uiStringsFor(siteConfig.language);
  const tryIt = content.sections.find((s) => s.id === "try-it");
  return (
    <>
      <SiteHeader config={siteConfig} currentPath={CURRENT_PATH} />
      <main id="main">
        <div className="ss-container">
          <div className="tool-page" id="tool">
            <h1 className="tool-title text-display">{content.h1}</h1>
            <ThumbnailTool strings={t} preset="youtube" />
          </div>
          <article>
            <p className="lede tool-lede">{mdLinks(content.heroText)}</p>
            {content.lastModified ? (
              <p className="checked">
                Last updated <time dateTime={content.lastModified}>{content.lastModified}</time>
              </p>
            ) : null}
            {content.sections.map((section) => (
              <SectionBlock key={section.id} section={section} />
            ))}

            {content.faq?.length ? (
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

            <section className="closing" id={tryIt?.id}>
              {tryIt ? (
                <>
                  <h2>{tryIt.title}</h2>
                  <p>{mdLinks(tryIt.body ?? "")}</p>
                </>
              ) : null}
              <p>
                {content.ctas.map((cta, i) => (
                  <Link key={cta.href + i} className={i === 0 ? "primary closing-cta" : "secondary closing-cta"} href={cta.href}>
                    {cta.label}
                  </Link>
                ))}
              </p>
              <p className="related">
                Related: <Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">Resize guide for YouTube thumbnails</Link>
              </p>
            </section>
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
