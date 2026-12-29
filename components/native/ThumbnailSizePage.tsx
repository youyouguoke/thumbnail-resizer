import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";
import { DataTable, StepsList } from "./GuideBits";
import { FitDiagram, SpecTable } from "./GuideBits";
import { ClosingSection } from "./ResizeForThumbnailPage";

// A body that counts up its points ("The first is… The second is…") reads as
// one wall of type: the opening sentence, then each enumerated point, then the
// rest. The words are untouched, only the breaks change.
function paragraphsOf(body: string): string[] {
  return body
    .split(/(?=\bThe (?:first|second|third) is\b)/i)
    .map((part) => part.trim())
    .filter(Boolean);
}

// A short label over an enumerated point ("The first is the minimum width: …" → "Minimum width").
function pointLabel(paragraph: string): string | null {
  const match = paragraph.match(/^The (?:first|second|third) is (?:the )?([a-z][a-z -]+?)(?::| is\b|\.)/i);
  return match ? match[1].replace(/^./, (c) => c.toUpperCase()) : null;
}

/** The enumerated points of a body as labelled entries a visitor can scan. */
function PointParagraph({ paragraph }: { paragraph: string }) {
  const label = pointLabel(paragraph);
  if (!label) return <p>{mdLinks(paragraph)}</p>;
  return (
    <div className="doc-point">
      <h3>{label}</h3>
      <p>{mdLinks(paragraph)}</p>
    </div>
  );
}

function GuideSection({ section }: { section: PageSection }) {
  // The closing section (the last one in content) is rendered after the FAQ
  // (see the page below), and it holds the page's only link to the home tool.
  if (section.id === "make-1280x720") return null;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body
        ? paragraphsOf(section.body).map((paragraph, index) => (
            <PointParagraph key={index} paragraph={paragraph} />
          ))
        : null}
      {section.id === "size-in-practice" ? <FitDiagram /> : null}
      <StepsList section={section} />
      <DataTable section={section} />
      {section.items ? (
        section.id === "the-specs" ? (
          <SpecTable section={section} />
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
  const closing = content.sections.find((s) => s.id === "make-1280x720");
  const cta = content.ctas[0];
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/youtube-thumbnail-size/" />
      <main id="main">
        <div className="ss-container">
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
            Related: <Link className="btn-secondary" href="/tiktok-thumbnail-size/">TikTok thumbnail size</Link> ·{" "}<Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">How to resize an image</Link>
            {" "}&middot;{" "}
            <Link className="btn-secondary" href="/add-border-to-image/">Add a border to an image</Link>
            <Link className="btn-secondary" href="/about/">About this site</Link>
            {" "}&middot;{" "}
            <Link className="btn-secondary" href="/contact/">Contact us</Link>
          </p>
          {closing && cta ? <ClosingSection section={closing} label={cta.label} href={cta.href} /> : null}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
