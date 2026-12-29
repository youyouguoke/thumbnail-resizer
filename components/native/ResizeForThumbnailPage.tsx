import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";
import { DataTable, StepsList } from "./GuideBits";
import { FitDiagram, SafeAreaDiagram, SpecTable } from "./GuideBits";

/** The closing section: one line and one action, rendered last so it ends the page. */
export function ClosingSection({ section, label, href = "/" }: { section: PageSection; label: string; href?: string }) {
  return (
    <section className="closing" id={section.id}>
      <h2>{section.title}</h2>
      <p>{mdLinks(section.body ?? "")}</p>
      <p>
        <Link className="primary closing-cta" href={href}>
          {label}
        </Link>
      </p>
    </section>
  );
}

function GuideSection({ section }: { section: PageSection }) {
  // The closing section is rendered after the FAQ (see the page below).
  if (section.id === "ready-to-upload") return null;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.id === "crop-vs-stretch" ? <FitDiagram /> : null}
      {section.id === "safe-margins" ? <SafeAreaDiagram /> : null}
      <StepsList section={section} />
      <DataTable section={section} />
      {section.items ? (
        section.id === "step-by-step" ? (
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
        ) : section.id === "what-the-file-needs" ? (
          <SpecTable section={section} />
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
  const closing = content.sections.find((s) => s.id === "ready-to-upload");
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/resize-image-for-youtube-thumbnail/" />
      <main id="main">
        <div className="ss-container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
          </div>
          {content.sections.filter((s) => s.id !== "ready-to-upload").map((section) => (
            <GuideSection key={section.id} section={section} />
          ))}
          {content.faq && content.faq.length ? (
            <section className="doc-section" id="faq" key="faq">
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
            <Link className="btn-secondary" href="/">Resize a thumbnail</Link> ·{" "}
            <Link className="btn-secondary" href="/about/">About this site</Link> ·{" "}
            <Link className="btn-secondary" href="/ai-baby-god-image-generator/">AI baby god picture size</Link> ·{" "}
            <Link className="btn-secondary" href="/ai-blog-post-image-generator/">Blog post image resizer</Link> ·{" "}
            <Link className="btn-secondary" href="/add-border-to-image/">Add a border to an image</Link>
          </p>
            {content.lastModified ? (
              <p className="checked">
                Last updated <time dateTime={content.lastModified}>{content.lastModified}</time>
              </p>
            ) : null}
          {closing ? <ClosingSection section={closing} label={content.ctas[0]?.label ?? "Resize your thumbnail"} /> : null}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
