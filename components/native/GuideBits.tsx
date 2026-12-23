import type { PageSection } from "@/lib/content";
import { mdLinks } from "./HomePage";

/**
 * Figures drawn in code for the guide pages: the resizer's three fit methods
 * and the overlay a thumbnail has to keep clear of in YouTube's feed.
 */

export function FitDiagram() {
  const w = 200;
  const h = 113; // 16:9 frame
  const imgW = 52; // a 9:16 source, scaled to the frame height
  const imgX = (w - imgW) / 2;
  return (
    <figure className="diagram" aria-label="How a vertical image fills a 16:9 frame in each fit mode">
      <div className="diagram-row">
        <div>
          <svg viewBox="0 0 60 106" width="60" height="106" role="img" aria-label="Your source image, 9:16">
            <rect x="1" y="1" width="58" height="104" rx="4" className="dg-src" />
            <circle cx="30" cy="40" r="12" className="dg-subject" />
          </svg>
          <figcaption>Your image</figcaption>
        </div>
        <div>
          <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label="Crop: edges trimmed, proportions kept">
            <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx="4" className="dg-frame" />
            <rect x="0" y="0" width={imgX} height={h} className="dg-lost" />
            <rect x={imgX + imgW} y="0" width={imgX} height={h} className="dg-lost" />
            <rect x={imgX} y="0" width={imgW} height={h} className="dg-kept" />
            <circle cx={w / 2} cy={h / 2} r="18" className="dg-subject" />
          </svg>
          <figcaption>Crop: edges go</figcaption>
        </div>
        <div>
          <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label="Pad: whole image kept, borders added">
            <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx="4" className="dg-frame" />
            <rect x="1" y="1" width={w - 2} height={h - 2} rx="4" className="dg-pad" />
            <rect x={imgX} y="1" width={imgW} height={h - 2} className="dg-kept" />
            <circle cx={w / 2} cy={h / 2} r="12" className="dg-subject" />
          </svg>
          <figcaption>Pad: borders added</figcaption>
        </div>
        <div>
          <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label="Stretch: forced to fill, subject distorted">
            <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx="4" className="dg-frame" />
            <rect x="1" y="1" width={w - 2} height={h - 2} rx="4" className="dg-kept" />
            <ellipse cx={w / 2} cy={h / 2} rx="52" ry="14" className="dg-subject" />
          </svg>
          <figcaption>Stretch: distorted</figcaption>
        </div>
      </div>
    </figure>
  );
}

export function SafeAreaDiagram() {
  const w = 320;
  const h = 180;
  return (
    <figure className="diagram" aria-label="A 16:9 thumbnail with the timestamp overlay in the bottom-right corner">
      <div className="diagram-row">
        <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label="Thumbnail frame with a clear subject in the centre and a timestamp box covering the bottom-right corner">
          <rect x="0.5" y="0.5" width={w - 1} height={h - 1} rx="4" className="dg-kept" />
          <circle cx={w / 2} cy={h / 2 - 10} r="34" className="dg-subject" />
          <rect x={w - 78} y={h - 38} width="66" height="26" rx="4" className="dg-lost" />
          <text x={w - 45} y={h - 20} className="dg-text" textAnchor="middle">12:34</text>
        </svg>
        <figcaption>Face or title in the centre; the corner under the timestamp stays empty.</figcaption>
      </div>
    </figure>
  );
}

/** A section whose items are "Name: value" facts, laid out as a scannable table. */
export function SpecTable({ section }: { section: PageSection }) {
  const rows = (section.items ?? []).map((item) => {
    const i = item.title.indexOf(": ");
    return i === -1 ? ["Spec", item.title] : [item.title.slice(0, i), item.title.slice(i + 2)];
  });
  return (
    <div className="table-wrap">
      <table className="spec-table">
        <thead>
          <tr>
            <th scope="col">Spec</th>
            <th scope="col">YouTube's figure</th>
            <th scope="col">What it means for your file</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, value], i) => (
            <tr key={i}>
              <th scope="row">{name}</th>
              <td>{value}</td>
              <td>{section.items?.[i]?.body}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A content table, wrapped to scroll inside its own box on a phone. */
export function DataTable({ section }: { section: PageSection }) {
  const table = section.table;
  if (!table) return null;
  return (
    <div className="table-wrap">
      {table.lastCheckedAt ? (
        <p className="checked">Checked <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time></p>
      ) : null}
      <table>
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead><tr>{table.columns.map((col) => <th key={col} scope="col">{col}</th>)}</tr></thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>
              {row.cells.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">{cell}</th>
                ) : (
                  <td key={j} data-label={table.columns[j]}>{mdLinks(String(cell))}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** A numbered sequence of steps, numbered plainly at the size of its text. */
export function StepsList({ section }: { section: PageSection }) {
  if (!section.steps) return null;
  return (
    <ol className="steps">
      {section.steps.map((step, i) => (
        <li key={step.title}>
          <span className="n" aria-hidden="true">{i + 1}</span>
          <div>
            <h3>{step.title}</h3>
            <p>{mdLinks(step.body)}</p>
            {step.points?.length ? (
              <ul className="step-points">
                {step.points.map((point, j) => (
                  <li key={j}>{mdLinks(point)}</li>
                ))}
              </ul>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}
