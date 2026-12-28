"use client";

import Link from "next/link";
import type { PageContent, PageSection, PageTable } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";

const PATH = "/add-border-to-image/";

/** A square picture beside the same picture after side bands pad it to 16:9. */
function SideBandsFigure() {
  return (
    <figure className="diagram side-bands">
      <div className="diagram-row">
        <div>
          <svg viewBox="0 0 160 160" width="160" height="160" role="img" aria-label="A square 1 to 1 picture, the starting frame">
            <rect className="dg-kept" x="2" y="2" width="156" height="156" />
            <rect className="dg-frame" x="2" y="2" width="156" height="156" />
            <circle className="dg-subject" cx="80" cy="72" r="22" />
            <path className="dg-scene" d="M2 158l40-44 28 24 34-38 54 38v20z" />
          </svg>
          <figcaption>Square, 1:1</figcaption>
        </div>
        <div>
          <svg viewBox="0 0 284 160" width="284" height="160" role="img" aria-label="The same square picture centered in a 16 to 9 frame, with a band of padding on each side">
            <rect className="dg-pad" x="2" y="2" width="280" height="156" />
            <rect className="dg-kept" x="64" y="2" width="156" height="156" />
            <rect className="dg-frame" x="2" y="2" width="280" height="156" />
            <line className="dg-cut" x1="64" y1="2" x2="64" y2="158" />
            <line className="dg-cut" x1="220" y1="2" x2="220" y2="158" />
            <circle className="dg-subject" cx="142" cy="72" r="22" />
            <path className="dg-scene" d="M64 158l40-44 28 24 34-38 54 38v20z" />
          </svg>
          <figcaption>Same picture, side bands, 16:9</figcaption>
        </div>
      </div>
    </figure>
  );
}

function Cards({ section }: { section: PageSection }) {
  if (!section.items?.length) return null;
  return (
    <div className="cards equal">
      {section.items.map((item) => (
        <div className="card" key={item.title}>
          <h3>{item.title}</h3>
          <p>{mdLinks(item.body)}</p>
        </div>
      ))}
    </div>
  );
}

function DataTable({ table }: { table: PageTable }) {
  return (
    <div className="ss-scroll">
      <table>
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.cells.join("|")}>
              {row.cells.map((cell, index) => (
                <td key={`${row.cells[0]}-${index}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function GuideSection({ section }: { section: PageSection }) {
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.id === "border-means-padding" ? <SideBandsFigure /> : null}
      {section.steps?.length ? (
        <ol className="steps">
          {section.steps.map((step, index) => (
            <li key={step.title}>
              <span className="n" aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{mdLinks(step.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {section.table ? <DataTable table={section.table} /> : null}
      {section.id === "pad-in-four-steps" ? null : <Cards section={section} />}
    </section>
  );
}

export default function AddBorderToImagePage({ content }: { content: PageContent }) {
  const ctas = content.ctas ?? [];
  const primary = ctas.find((cta) => cta.primary) ?? ctas[0];
  return (
    <>
      <SiteHeader config={siteConfig} currentPath={PATH} />
      <main id="main">
        <div className="ss-container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
            {content.lastModified ? (
              <p className="checked">
                Last updated <time dateTime={content.lastModified}>{content.lastModified}</time>
              </p>
            ) : null}
            {ctas.length ? (
              <p className="page-ctas">
                {ctas.map((cta) => (
                  <Link key={cta.href} className={cta.primary ? "primary" : "ghost"} href={cta.href}>
                    {cta.label}
                  </Link>
                ))}
              </p>
            ) : null}
          </div>
          {content.sections.map((section) => (
            <GuideSection key={section.id} section={section} />
          ))}
          {content.faq?.length ? (
            <section className="doc-section" id="faq">
              <h2>Questions about adding a border by padding</h2>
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
          {primary ? (
            <section className="closing">
              <p>
                <Link className="primary closing-cta" href={primary.href}>
                  {primary.label}
                </Link>
              </p>
            </section>
          ) : null}
          <p className="related">
            Related:{" "}
            <Link href="/">YouTube Thumbnail Resizer</Link>
            {" · "}
            <Link href="/youtube-thumbnail-size/">YouTube thumbnail size</Link>
            {" · "}
            <Link href="/resize-image-for-youtube-thumbnail/">Resize an image for a thumbnail</Link>
          </p>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
