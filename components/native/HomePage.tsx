import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import ThumbnailTool from "./ThumbnailTool";

/** Render the [label](href) links the approved copy carries inline. */
export function mdLinks(text: string): React.ReactNode[] {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (!m) return part;
    const href = m[2];
    return (
      <a key={i} href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
        {m[1]}
      </a>
    );
  });
}

/** The fit each card names, drawn in code: the source outline, the kept 16:9 area, and what is trimmed, padded or stretched. */
function FitFigure({ title }: { title: string }) {
  const kind = /crop/i.test(title) ? 0 : /pad|fill|blur/i.test(title) ? 1 : 2;
  const frame = kind === 0 ? "M15 8.4h210v118.2H15z" : kind === 1 ? "M0 0h240v135H0z" : undefined;
  return (
    <svg
      className="fit-fig"
      viewBox="0 0 240 135"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={`${title}: how the picture is fitted into the 16:9 thumbnail frame`}
    >
      {kind === 0 ? (
        <>
          <rect className="dg-lost" x="15" y="0" width="210" height="135" />
          <rect className="dg-kept" x="15" y="8.4" width="210" height="118.2" />
          <rect className="dg-src" x="15" y="0" width="210" height="135" />
          <path className="dg-frame" d={frame} />
          <text className="dg-text" x="120" y="76" textAnchor="middle">16:9 kept</text>
        </>
      ) : kind === 1 ? (
        <>
          <rect className="dg-pad" x="0" y="0" width="240" height="135" />
          <rect className="dg-kept" x="70" y="22.5" width="100" height="90" />
          <rect className="dg-src" x="70" y="22.5" width="100" height="90" />
          <path className="dg-frame" d={frame} />
          <text className="dg-text" x="120" y="124" textAnchor="middle">padded top and bottom</text>
        </>
      ) : (
        <>
          <circle className="dg-kept" cx="60" cy="67.5" r="34" />
          <circle className="dg-frame" cx="60" cy="67.5" r="34" />
          <text className="dg-text" x="60" y="72" textAnchor="middle">4:3</text>
          <path className="dg-frame" d="M104 67.5h28m-7-6 7 6-7 6" />
          <ellipse className="dg-kept" cx="186" cy="67.5" rx="44" ry="25" />
          <ellipse className="dg-frame" cx="186" cy="67.5" rx="44" ry="25" />
          <text className="dg-text" x="186" y="72" textAnchor="middle">16:9</text>
        </>
      )}
    </svg>
  );
}


/** YouTube's thumbnail sizes drawn to one scale: the 3840 × 2160 maximum, the 1280 × 720 default and the 640-wide minimum. */
function SizeScaleFigure() {
  return (
    <figure className="size-scale">
      <svg viewBox="0 0 440 236" role="img" aria-label="Three thumbnail sizes drawn to one scale: 3840 by 2160 is the maximum, 1280 by 720 is the default, 640 by 360 is the smallest width YouTube accepts">
        <rect className="ss-max" x="12" y="10" width="346" height="195" />
        <text x="24" y="32">3840 × 2160 · the largest YouTube accepts</text>
        <rect className="ss-min" x="150" y="173" width="58" height="32" />
        <text x="216" y="193">640 × 360 · the smallest width accepted</text>
        <rect className="ss-rec" x="12" y="140" width="115" height="65" />
        <text className="ss-rec-label" x="135" y="140">1280 × 720 · the default here</text>
      </svg>
    </figure>
  );
}

function SectionBlock({ section }: { section: PageSection }) {
  // The FAQ and the closing section are rendered after the other sections, below.
  if (section.id === "faq" || section.id === "start-now") return null;
  return (
    <section className="doc-section" id={section.id}>
      <h2>{section.title}</h2>
      {section.body ? <p>{mdLinks(section.body)}</p> : null}
      {section.id === "why-1280x720" ? <SizeScaleFigure /> : null}
      {section.steps ? (
        <ol className="steps">
          {section.steps.map((step, i) => (
            <li key={step.title}>
              <span className="n" aria-hidden="true">{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{mdLinks(step.body)}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : null}
      {section.compare ? (
        <figure className="diagram compare">
          <div className="diagram-row">
            <div>
              <img
                src={section.compare.before.src}
                width={section.compare.before.width}
                height={section.compare.before.height}
                alt={`${section.compare.before.label}: the photo before resizing`}
                loading="lazy"
              />
              <figcaption>{section.compare.before.label}</figcaption>
            </div>
            <div>
              <img
                src={section.compare.after.src}
                width={section.compare.after.width}
                height={section.compare.after.height}
                alt={`${section.compare.after.label}: the same photo after resizing`}
                loading="lazy"
              />
              <figcaption>{section.compare.after.label}</figcaption>
            </div>
          </div>
          <p className="checked">{section.compare.caption}</p>
        </figure>
      ) : null}
      {section.items ? (
        <div className="cards">
          {section.items.map((item) => (
            <div className="card" key={item.title}>
              {section.id === "fit-options" ? <FitFigure title={item.title} /> : null}
              <h3>{item.title}</h3>
              <p>{mdLinks(item.body)}</p>
            </div>
          ))}
        </div>
      ) : null}
      {section.table ? (
        <figure className="table-wrap">
          {section.table.lastCheckedAt ? (
            <p className="checked">
              Checked <time dateTime={section.table.lastCheckedAt}>{section.table.lastCheckedAt}</time>
            </p>
          ) : null}
          <table>
            {section.table.caption ? <caption>{section.table.caption}</caption> : null}
            <thead>
              <tr>
                {section.table.columns.map((col) => (
                  <th key={col} scope="col">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.cells.map((cell, j) =>
                    j === 0 ? (
                      <th key={j} scope="row">
                        {cell}
                      </th>
                    ) : (
                      <td key={j} data-label={section.table?.columns[j]}>
                        {row.sourceUrl && j === 1 ? (
                          <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">
                            {cell}
                          </a>
                        ) : (
                          cell
                        )}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      ) : null}
    </section>
  );
}

export default function HomePage({ route, content }: { route: unknown; content: PageContent }) {
  const t = uiStringsFor(siteConfig.language);
  const faqSection = content.sections.find((s) => s.id === "faq");
  const startNow = content.sections.find((s) => s.id === "start-now");
  return (
    <>
      <SiteHeader config={siteConfig} currentPath="/" />
      <main id="main">
        <div className="container">
          <div className="first" id="tool">
            <div>
              <h1>{content.h1}</h1>
              <p className="lede">{mdLinks(content.heroText)}</p>
              <div className="crop hero-crop">
                <i className="corner tl" />
                <i className="corner tr" />
                <i className="corner bl" />
                <i className="corner br" />
                <svg viewBox="0 0 320 180" className="hero-svg" role="img" aria-label="Any image fitted into a 1280 × 720 thumbnail frame">
                  <rect x="8" y="14" width="86" height="152" rx="8" fill="#1a2420" stroke="#46564d" />
                  <rect x="22" y="30" width="58" height="58" rx="4" fill="#2a3730" />
                  <circle cx="51" cy="52" r="12" fill="#f5c544" opacity="0.85" />
                  <rect x="22" y="98" width="58" height="8" rx="3" fill="#46564d" />
                  <rect x="22" y="112" width="40" height="8" rx="3" fill="#46564d" />
                  <path d="M108 90 h36" stroke="#ff5346" strokeWidth="3" />
                  <path d="M138 82 l10 8 -10 8" fill="none" stroke="#ff5346" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  <rect x="158" y="30" width="154" height="120" rx="8" fill="#101a16" stroke="#ff5346" strokeWidth="2" />
                  <rect x="172" y="46" width="46" height="46" rx="4" fill="#2a3730" />
                  <circle cx="195" cy="64" r="11" fill="#f5c544" opacity="0.85" />
                  <rect x="172" y="104" width="86" height="10" rx="3" fill="#46564d" />
                  <rect x="172" y="120" width="60" height="10" rx="3" fill="#46564d" />
                  <text x="235" y="166" fill="#9fb0a6" fontSize="12" fontFamily="inherit" textAnchor="middle">
                    1280 × 720
                  </text>
                </svg>
              </div>
            </div>
            <ThumbnailTool strings={t} />
          </div>

          {content.sections.map((section) => (
            <SectionBlock key={section.id} section={section} />
          ))}

          {faqSection && content.faq && content.faq.length ? (
            <section className="doc-section" id={faqSection.id}>
              <h2>{faqSection.title}</h2>
              {faqSection.body ? <p>{mdLinks(faqSection.body)}</p> : null}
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

          {startNow ? (
            <section className="closing" id={startNow.id}>
              <h2>{startNow.title}</h2>
              <p>{mdLinks(startNow.body ?? "")}</p>
              <p>
                <Link className="primary closing-cta" href="#tool">
                  Add an image to resize it
                </Link>
              </p>
            </section>
          ) : null}
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
