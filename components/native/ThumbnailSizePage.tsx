import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";
import { FitDiagram, SpecTable } from "./GuideBits";
import { ClosingSection } from "./ResizeForThumbnailPage";

function GuideSection({ section }: { section: PageSection }) {
  // The closing section is rendered last, after the FAQ (see the page below).
  if (section.id === "ready-to-upload") return null;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.id === "size-in-practice" ? <FitDiagram /> : null}
      {section.items ? (
        section.id === "the-specs" ? (
          <SpecTable section={section} />
        ) : section.id === "three-steps" ? (
          <ol className="steps">
            {section.items.map((item, index) => (
              <li key={item.title}>
                <span className="n" aria-hidden="true">{index + 1}</span>
                <div>
                  <h3>{item.title.replace(/^\d+\.\s*/, "")}</h3>
                  <p>{mdLinks(item.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        ) : (
          <div className="cards">
            {section.items.map((item) => (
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

export default function ThumbnailSizePage({ content }: { content: PageContent }) {
  const closing = content.sections.find((s) => s.id === "ready-to-upload");
  const cta = content.ctas[0];
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/youtube-thumbnail-size/" />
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
            Related: <Link className="btn-secondary" href="/">Resize a thumbnail</Link> ·{" "}
            <Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">How to resize an image</Link>
            {" "}·{" "}
            <Link className="btn-secondary" href="/about/">About this site</Link>
            {" "}·{" "}
            <Link className="btn-secondary" href="/contact/">Contact us</Link>
          </p>
          {closing && cta ? <ClosingSection section={closing} label={cta.label} href={cta.href} /> : null}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
