import Link from "next/link";
import type { PageContent } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import ContactForm from "@/components/site/ContactForm";
import { mdLinks } from "./HomePage";

export default function ContactPage({ content }: { content: PageContent }) {
  const t = uiStringsFor(siteConfig.language);
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/contact/" />
      <main id="main">
        <div className="ss-container">
          <div className="page-head">
            <h1>{content.h1}</h1>
            <p className="lede">{mdLinks(content.heroText)}</p>
            {(() => {
              const lastModified = content.lastModified ?? siteConfig.routes.find((page) => page.path === "/contact/")?.lastModified;
              return lastModified ? (
                <p className="checked">Last updated <time dateTime={lastModified}>{lastModified}</time></p>
              ) : null;
            })()}
            {content.ctas.length ? (
              <p className="page-ctas">
                {content.ctas.map((cta) => (
                  <Link key={cta.href} className={cta.primary ? "primary page-cta" : "btn-secondary page-cta"} href={cta.href}>
                    {cta.label}
                  </Link>
                ))}
              </p>
            ) : null}
          </div>
          <ContactForm strings={t} />
          {content.sections.map((section) => (
            <section className="doc-section" key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body ? <p>{mdLinks(section.body)}</p> : null}
              {section.items ? (
                <ul className="item-list">
                  {section.items.map((item) => (
                    <li key={item.title}>
                      <h3>{item.title}</h3>
                      <p>{mdLinks(item.body)}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
