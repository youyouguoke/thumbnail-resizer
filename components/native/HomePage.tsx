import Link from "next/link";
import type { PageContent, PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import ThumbnailTool from "./ThumbnailTool";
import ColorPickerTool from "./ColorPickerTool";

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
      {section.id === "how-to" ? (
        <figure className="diagram how-to-example">
          <img
            src="/images/sample-photo.png"
            srcSet="/images/derived/sample-photo.w480.webp 480w, /images/sample-photo.png 867w"
            sizes="(max-width: 720px) 90vw, 640px"
            width={867}
            height={1300}
            alt="A tall photograph of a person standing on a rocky coast at dusk, shown cropped to a wide frame"
            loading="lazy"
          />
          <figcaption>The sample picture: a tall photo cropped into the 1280×720 frame the tool exports</figcaption>
        </figure>
      ) : null}
      {section.compare ? (
        <figure className="diagram compare">
          <div className="diagram-row">
            <div>
              <img
                src={section.compare.before.src}
                width={section.compare.before.width}
                height={section.compare.before.height}
                alt={`${section.compare.before.label}: the image before resizing`}
                loading="lazy"
              />
              <figcaption>{section.compare.before.label}</figcaption>
            </div>
            <div>
              <img
                src={section.compare.after.src}
                width={section.compare.after.width}
                height={section.compare.after.height}
                alt={`${section.compare.after.label}: the same image after resizing`}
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

type Props = { route: unknown; content: PageContent; preset?: "youtube" | "tiktok" };

export default function HomePage({ route, content, preset = "youtube" }: Props) {
  void route;
  const t = uiStringsFor(siteConfig.language);
  const currentPath = preset === "tiktok" ? "/tiktok-thumbnail-resizer/" : "/";
  const faqSection = content.sections.find((s) => s.id === "faq");
  const startNow = content.sections.find((s) => s.id === "start-now");
  return (
    <>
      <SiteHeader config={siteConfig} currentPath={currentPath} />
      <main id="main">
        <div className="ss-container">
          <div className={"tool-page" + (preset === "tiktok" ? " tool-tall" : "")} id="tool">
            <h1 className="tool-title text-display">{content.h1}</h1>
            <ThumbnailTool strings={t} preset={preset} />
          </div>
          <article>
          <p className="lede tool-lede">{mdLinks(content.heroText)}</p>
          {currentPath === "/" && (content.lastModified ?? siteConfig.routes.find((page) => page.path === "/")?.lastModified) ? (
            <p className="checked">
              Last updated{" "}
              <time dateTime={content.lastModified ?? siteConfig.routes.find((page) => page.path === "/")?.lastModified}>
                {content.lastModified ?? siteConfig.routes.find((page) => page.path === "/")?.lastModified}
              </time>
            </p>
          ) : null}
          {content.sections.map((section) => (
            section.id === "start-now" ? null : <SectionBlock key={section.id} section={section} />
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

          {currentPath === "/" ? (
            <>
              <section className="doc-section" id="tiktok-resizer">
                <h2>TikTok Thumbnail Resizer</h2>
                <p>
                  The same resizer preset to TikTok&apos;s cover size, 1080 × 1920, with the
                  profile-grid safe zone drawn on the preview.
                </p>
                <ThumbnailTool strings={t} preset="tiktok" />
              </section>
              <section className="doc-section" id="color-picker">
                <h2>Color Picker from Image</h2>
                <p>
                  Pick the exact color at any pixel of your image and copy it as HEX, RGB or HSL.
                </p>
                <ColorPickerTool strings={t} />
              </section>
            </>
          ) : null}

          {startNow ? (
            <section className="closing" id={startNow.id}>
              <h2>{startNow.title}</h2>
              <p>{mdLinks(startNow.body ?? "")}</p>
              <p>
                <Link className="primary closing-cta" href="#tool">
                  {content.ctas[0]?.label ?? "Resize my image"}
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
