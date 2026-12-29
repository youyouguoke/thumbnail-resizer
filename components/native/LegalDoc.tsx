import { siteConfig } from "@/lib/site-config";
import type { PageContent } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { mdLinks } from "./HomePage";

/** The legal pages' shared reader: hero, then each approved section in order. */
export default function LegalDoc({ route, content }: { route: string; content: PageContent }) {
  return (
    <>
      <SiteHeader config={siteConfig} currentPath={route} />
      <main id="main">
        <div className="ss-container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
            {route === "/privacy/" && content.lastModified ? (
              <p className="checked">
                Last updated <time dateTime={content.lastModified}>{content.lastModified}</time>
              </p>
            ) : null}
          </div>
          <div className="doc">
            {content.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                <p>{mdLinks(section.body)}</p>
                {section.items?.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{mdLinks(item.body)}</p>
                  </div>
                ))}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
