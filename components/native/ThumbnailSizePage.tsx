import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";
import { FitDiagram, SpecTable } from "./GuideBits";
import { ClosingSection } from "./ResizeForThumbnailPage";

// A body that counts up its points ("The first is… The second is…") reads as
// one wall of type; each enumerated point opens its own paragraph. The words
// are untouched, only the breaks change.
function paragraphsOf(body: string): string[] {
  const sentences = body.match(/[^.!?]+[.!?]+|[^.!?]+$/g) ?? [body];
  const out: string[] = [];
  for (const sentence of sentences) {
    const text = sentence.trim();
    if (!text) continue;
    if (out.length && /^The (first|second|third) is\b/i.test(text)) out.push(text);
    else if (out.length) out[out.length - 1] = `${out[out.length - 1]} ${text}`.trim();
    else out.push(text);
  }
  return out;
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
            <p key={index}>{mdLinks(paragraph)}</p>
          ))
        : null}
      {section.id === "size-in-practice" ? <FitDiagram /> : null}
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
            Related: <Link className="btn-secondary" href="/resize-image-for-youtube-thumbnail/">How to resize an image</Link>
            {" "}&middot;{" "}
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
