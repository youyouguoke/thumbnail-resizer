import Link from "next/link";

import type { PageContent, PageSection } from "../../lib/content";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import ColorPickerTool from "./ColorPickerTool";
import { mdLinks } from "./HomePage";

function Steps({ section }: { section: PageSection }) {
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.steps ? (
        <ol className="steps">
          {section.steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{mdLinks(step.body)}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}

function Cards({ section }: { section: PageSection }) {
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

export default function ColorPickerPage({ content }: { content: PageContent }) {
  const t = uiStringsFor(siteConfig.language);
  const lastModified =
    content.lastModified ?? siteConfig.routes.find((page) => page.path === "/color-picker-from-image/")?.lastModified;
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/color-picker-from-image/" />
      <main id="main">
        <div className="ss-container">
          <div className="tool-page" id="tool">
            <h1 className="tool-title text-display">{content.h1}</h1>
            <ColorPickerTool strings={t} />
          </div>
          <article>
          <p className="lede tool-lede">{mdLinks(content.heroText)}</p>
          {lastModified ? (
            <p className="checked">
              Last updated <time dateTime={lastModified}>{lastModified}</time>
            </p>
          ) : null}
          {content.sections.map((section) =>
            section.steps ? <Steps key={section.id} section={section} /> : <Cards key={section.id} section={section} />,
          )}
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
            Related:{" "}
            <Link className="btn-secondary" href="/">
              YouTube thumbnail resizer
            </Link>{" "}
            ·{" "}
            <Link className="btn-secondary" href="/tiktok-thumbnail-resizer/">
              TikTok thumbnail resizer
            </Link>
          </p>
          {content.ctas[0] ? (
            <section className="closing" id="pick-now">
              <p>
                <Link className="primary closing-cta" href="#tool">
                  {content.ctas[0].label}
                </Link>
              </p>
            </section>
          ) : null}
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
