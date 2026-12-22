"use client";

import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";

const RESIZER = "/tiktok-thumbnail-resizer/";

/** The 1080 × 1920 cover frame, with the band the profile grid keeps and what it crops away. */
function GridCropFigure() {
  return (
    <figure className="diagram grid-crop">
      <div className="diagram-row">
        <div>
          <svg viewBox="0 0 120 214" width="150" height="268" role="img" aria-label="The full 1080 by 1920 cover frame, 9 to 16">
            <rect className="dg-kept" x="2" y="76" width="116" height="62" />
            <rect className="dg-frame" x="2" y="2" width="116" height="210" />
            <line className="dg-cut" x1="2" y1="76" x2="118" y2="76" />
            <line className="dg-cut" x1="2" y1="138" x2="118" y2="138" />
            <circle className="dg-subject" cx="60" cy="107" r="14" />
          </svg>
          <figcaption>Full cover, 1080 × 1920</figcaption>
        </div>
        <div>
          <svg viewBox="0 0 120 214" width="150" height="268" role="img" aria-label="The same frame as the profile grid shows it: only the centre band is kept, the top and bottom are cropped">
            <rect className="dg-lost" x="2" y="2" width="116" height="74" />
            <rect className="dg-kept" x="2" y="76" width="116" height="62" />
            <rect className="dg-lost" x="2" y="138" width="116" height="74" />
            <rect className="dg-frame" x="2" y="2" width="116" height="210" />
            <rect className="dg-tile" x="2" y="76" width="116" height="62" />
            <circle className="dg-subject" cx="60" cy="107" r="14" />
          </svg>
          <figcaption>Profile grid tile: centre band</figcaption>
        </div>
      </div>
    </figure>
  );
}

/** The feed furniture over the frame: the right-side buttons and the bottom caption. */
function SafeZoneFigure() {
  return (
    <figure className="diagram tt-safe-zone">
      <div className="diagram-row">
        <div>
          <svg viewBox="0 0 120 214" width="150" height="268" role="img" aria-label="A 9 to 16 frame with the action buttons down the right edge and the caption over the bottom third">
            <rect className="dg-pad" x="2" y="150" width="116" height="62" />
            <rect className="dg-pad" x="96" y="40" width="22" height="104" />
            <rect className="dg-frame" x="2" y="2" width="116" height="210" />
            <circle className="dg-subject" cx="50" cy="100" r="14" />
            {[48, 72, 96, 120].map((y) => (
              <circle key={y} className="dg-furniture" cx="107" cy={y} r="6" />
            ))}
            <rect className="dg-furniture" x="10" y="180" width="66" height="6" rx="3" />
            <rect className="dg-furniture" x="10" y="192" width="42" height="6" rx="3" />
          </svg>
          <figcaption>Feed view: buttons right, caption bottom</figcaption>
        </div>
        <div>
          <svg viewBox="0 0 120 214" width="150" height="268" role="img" aria-label="The same frame with the button column and the bottom third hatched: the centre band stays clear for the subject">
            <rect className="dg-lost" x="2" y="150" width="116" height="62" />
            <rect className="dg-lost" x="96" y="2" width="22" height="210" />
            <rect className="dg-frame" x="2" y="2" width="116" height="210" />
            <rect className="dg-tile" x="16" y="72" width="72" height="64" />
            <circle className="dg-subject" cx="52" cy="104" r="14" />
          </svg>
          <figcaption>Keep the subject in the centre band</figcaption>
        </div>
      </div>
    </figure>
  );
}

/** A video cover and a photo post, both in the same 9:16 frame. */
function PhotoPostFigure() {
  return (
    <figure className="diagram photo-post">
      <div className="diagram-row">
        <div>
          <svg viewBox="0 0 120 214" width="120" height="214" role="img" aria-label="A video cover: a 9 to 16 frame with a play mark in its centre">
            <rect className="dg-frame" x="2" y="2" width="116" height="210" />
            <circle className="dg-subject" cx="60" cy="107" r="22" />
            <path className="dg-mark" d="M55 97l16 10-16 10z" />
          </svg>
          <figcaption>Video cover</figcaption>
        </div>
        <div>
          <svg viewBox="0 0 120 214" width="120" height="214" role="img" aria-label="A photo post: the same 9 to 16 frame holding a still picture, no play mark">
            <rect className="dg-frame" x="2" y="2" width="116" height="210" />
            <rect className="dg-kept" x="12" y="12" width="96" height="190" />
            <circle className="dg-subject" cx="60" cy="90" r="16" />
            <path className="dg-scene" d="M12 202l30-36 22 20 26-30 18 20v26z" />
          </svg>
          <figcaption>Photo post</figcaption>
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

function GuideSection({ section }: { section: PageSection }) {
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.id === "profile-grid-crop" ? <GridCropFigure /> : null}
      {section.id === "safe-zone" ? <SafeZoneFigure /> : null}
      {section.id === "photo-posts" ? <PhotoPostFigure /> : null}
      {section.id === "resize" ? (
        <ol className="steps">
          {section.items?.map((item, index) => (
            <li key={item.title}>
              <span className="n" aria-hidden="true">{index + 1}</span>
              <div>
                <h3>{item.title}</h3>
                <p>{mdLinks(item.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <Cards section={section} />
      )}
    </section>
  );
}

export default function TikTokThumbnailSizePage({ content }: { content: PageContent }) {
  const ctas = content.ctas ?? [];
  const primary = ctas.find((cta) => normalize(cta.href) === RESIZER) ?? ctas[0];
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/tiktok-thumbnail-size/" />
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
              <h2>Questions about the TikTok cover size</h2>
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
            <Link href={RESIZER}>TikTok Thumbnail Resizer</Link> ·{" "}
            <Link href="/youtube-thumbnail-size/">YouTube thumbnail size</Link>
          </p>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}

function normalize(href: string) {
  return href.endsWith("/") ? href : `${href}/`;
}
