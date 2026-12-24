"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type RGB = { r: number; g: number; b: number };
type Pick = RGB & { hex: string; rgb: string; hsl: string };

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);

function makePick(r: number, g: number, b: number): Pick {
  const hex = "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
  const rgb = `rgb(${r}, ${g}, ${b})`;
  const rr = r / 255;
  const gg = g / 255;
  const bb = b / 255;
  const max = Math.max(rr, gg, bb);
  const min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
  }
  h = Math.round(((h * 60) + 360) % 360);
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const hsl = `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  return { r, g, b, hex, rgb, hsl };
}

/** Median-cut quantization on a downscaled copy: the image's dominant colors. */
function dominant(data: Uint8ClampedArray, count = 6): RGB[] {
  const px: number[] = [];
  for (let i = 0; i < data.length; i += 4 * 7) {
    if (data[i + 3] < 125) continue;
    px.push(data[i], data[i + 1], data[i + 2]);
  }
  if (!px.length) return [];
  let boxes: { px: number[] }[] = [{ px }];
  while (boxes.length < count) {
    let best = -1;
    let bestRange = -1;
    let bestCh = 0;
    boxes.forEach((box, i) => {
      if (box.px.length < 6) return;
      for (let ch = 0; ch < 3; ch++) {
        let lo = 255;
        let hi = 0;
        for (let j = ch; j < box.px.length; j += 3) {
          const v = box.px[j];
          if (v < lo) lo = v;
          if (v > hi) hi = v;
        }
        if (hi - lo > bestRange) {
          bestRange = hi - lo;
          best = i;
          bestCh = ch;
        }
      }
    });
    if (best < 0 || bestRange <= 0) break;
    const box = boxes[best];
    const sorted = box.px.slice().sort((a, b) => a - b);
    /* sort by channel: rebuild triples sorted by that channel */
    const triples: RGB[] = [];
    for (let j = 0; j < box.px.length; j += 3) triples.push({ r: box.px[j], g: box.px[j + 1], b: box.px[j + 2] });
    const key = bestCh === 0 ? "r" : bestCh === 1 ? "g" : "b";
    triples.sort((a, b) => a[key] - b[key]);
    const mid = Math.floor(triples.length / 2);
    const toPx = (ts: RGB[]) => ts.flatMap((t) => [t.r, t.g, t.b]);
    boxes[best] = { px: toPx(triples.slice(0, mid)) };
    boxes.push({ px: toPx(triples.slice(mid)) });
    void sorted;
  }
  return boxes
    .filter((box) => box.px.length >= 3)
    .map((box) => {
      let r = 0;
      let g = 0;
      let b = 0;
      const n = box.px.length / 3;
      for (let j = 0; j < box.px.length; j += 3) {
        r += box.px[j];
        g += box.px[j + 1];
        b += box.px[j + 2];
      }
      return { r: Math.round(r / n), g: Math.round(g / n), b: Math.round(b / n) };
    })
    .sort((a, z) => z.r + z.g + z.b - (a.r + a.g + a.b))
    .slice(0, count);
}

async function readImage(file: File) {
  const bitmap = await createImageBitmap(file);
  const w = bitmap.width;
  const h = bitmap.height;
  const full = document.createElement("canvas");
  full.width = w;
  full.height = h;
  const ctx = full.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no-canvas");
  ctx.drawImage(bitmap, 0, 0);
  const dom = document.createElement("canvas");
  const dw = Math.max(1, Math.round(w / Math.max(w, h) * 64));
  const dh = Math.max(1, Math.round(h / Math.max(w, h) * 64));
  dom.width = dw;
  dom.height = dh;
  dom.getContext("2d")?.drawImage(bitmap, 0, 0, dw, dh);
  bitmap.close();
  const url = full.toDataURL("image/png");
  const small = dom.getContext("2d")?.getImageData(0, 0, dw, dh).data ?? null;
  const readAt = (x: number, y: number): Pick => {
    const d = ctx.getImageData(clamp(Math.round(x), 0, w - 1), clamp(Math.round(y), 0, h - 1), 1, 1).data;
    return makePick(d[0], d[1], d[2]);
  };
  return { url, w, h, readAt, dominantColors: small ? dominant(small) : [] };
}

async function sampleFile(): Promise<File> {
  const c = document.createElement("canvas");
  c.width = 480;
  c.height = 270;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 480, 270);
  grad.addColorStop(0, "#c8125f");
  grad.addColorStop(0.5, "#1c2230");
  grad.addColorStop(1, "#f1f2f4");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 270);
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(120, 90, 44, 0, Math.PI * 2);
  ctx.fill();
  const blob = await new Promise<Blob | null>((res) => c.toBlob(res, "image/png"));
  if (!blob) throw new Error("no-blob");
  return new File([blob], "color-picker-sample.png", { type: "image/png" });
}

export default function ColorPickerTool({ strings: t }: { strings: UiStrings }) {
  const s = t as Record<string, string>;
  const [img, setImg] = useState<{ url: string; w: number; h: number; readAt: (x: number, y: number) => Pick } | null>(null);
  const [picked, setPicked] = useState<Pick | null>(null);
  const [live, setLive] = useState<Pick | null>(null);
  const [palette, setPalette] = useState<Pick[]>([]);
  const [domColors, setDomColors] = useState<RGB[]>([]);
  const [name, setName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [err, setErr] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback((key: string) => {
    setCopied(key);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(null), 1500);
  }, []);

  const copy = useCallback(
    (key: string, text: string) => {
      const done = () => flash(key);
      if (navigator.clipboard?.writeText) void navigator.clipboard.writeText(text).then(done, done);
      else done();
    },
    [flash],
  );

  const load = useCallback(
    async (file: File) => {
      setErr(false);
      try {
        const next = await readImage(file);
        setImg({ url: next.url, w: next.w, h: next.h, readAt: next.readAt });
        setDomColors(next.dominantColors);
        setName(file.name);
        const p = next.readAt(next.w / 2, next.h / 2);
        setPicked(p);
        setLive(p);
        setPalette([p]);
      } catch {
        setErr(true);
      }
    },
    [],
  );

  const pickFile = useCallback(
    (file: File | null | undefined) => {
      if (!file) return;
      if (!/^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(file.type) && !/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name)) {
        setErr(true);
        return;
      }
      void load(file);
    },
    [load],
  );

  /* Paste an image straight from the clipboard. */
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = Array.from(e.clipboardData?.files ?? [])[0];
      if (file) pickFile(file);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [pickFile]);

  function pointAt(e: { clientX: number; clientY: number }): Pick | null {
    const el = stageRef.current;
    if (!el || !img) return null;
    const r = el.getBoundingClientRect();
    return img.readAt(((e.clientX - r.left) / r.width) * img.w, ((e.clientY - r.top) / r.height) * img.h);
  }

  function lock(p: Pick | null) {
    if (!p) return;
    setPicked(p);
    setPalette((prev) => (prev[0]?.hex === p.hex ? prev : [p, ...prev].slice(0, 12)));
  }

  const shown = picked;
  const values = shown ? [shown.hex, shown.rgb, shown.hsl] : [];

  return (
    <section
      className="tool cp-tool"
      data-state={img ? (err ? "error" : "ready") : err ? "error" : "idle"}
      data-capability="color-picker-from-image"
      data-operation="tool-spec"
      data-error={err ? "bad-file" : undefined}
      aria-label={s.cpToolLabel}
      role="region"
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        pickFile(e.dataTransfer.files?.[0]);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="ss-file-input"
        name="file"
        data-tool-input="file"
          aria-label="Choose an image to pick colors from"
        onChange={(e) => pickFile(e.target.files?.[0])}
      />
      <div className="cp-stage-wrap">
        <div
          ref={stageRef}
          className={"cp-stage" + (dragOver ? " over" : "") + (img ? " has-img" : "")}
          data-tool-output
          data-picked={picked?.hex}
          role={img ? "button" : undefined}
          tabIndex={img ? 0 : undefined}
          aria-label={img ? s.cpPickHint : undefined}
          onPointerMove={(e) => setLive(pointAt(e))}
          onPointerLeave={() => setLive(null)}
          onClick={(e) => lock(pointAt(e))}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") lock(pointAt(e as unknown as React.PointerEvent<HTMLDivElement>));
          }}
        >
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img.url} alt={name || s.cpDropTitle} className="cp-img" draggable={false} />
          ) : (
            <div className="cp-empty">
              <p className="cp-drop-title">{s.cpDropTitle}</p>
              <p className="cp-drop-hint">{s.cpDropHint}</p>
            </div>
          )}
          {img && live ? <i className="cp-cursor" style={{ background: live.hex }} aria-hidden="true" /> : null}
        </div>
        <div className="cp-actions">
          <button type="button" className="btn-primary cp-choose" onClick={() => inputRef.current?.click()}>
            {img ? s.cpChooseFile : s.cpChooseFile}
          </button>
          <button type="button" className="btn-secondary cp-sample" data-shipsite-sample onClick={() => void sampleFile().then(load)}>
            {s.cpSample}
          </button>
        </div>
        <small className="sample-credit" data-shipsite-example-credit>{s.cpSampleCredit}</small>
        <p className="tool-hint">{s.cpHint}</p>
        {err ? (
          <p className="status-line error" role="alert">
            {s.cpError}
          </p>
        ) : null}
      </div>

      <div className="cp-side">
        {shown ? (
          <div className="cp-readout" aria-live="polite">
            <span className="cp-swatch" style={{ background: shown.hex }} aria-hidden="true" />
            <div className="cp-values">
              {(
                [
                  [s.cpHex, shown.hex],
                  [s.cpRgb, shown.rgb],
                  [s.cpHsl, shown.hsl],
                ] as const
              ).map(([label, value], i) => (
                <div className="cp-value" key={label}>
                  <span className="cp-value-label">{label}</span>
                  <code className="cp-value-code">{value}</code>
                  <button type="button" className="btn-copy" onClick={() => copy(`v${i}`, value)} aria-label={`${s.cpCopy} ${label}`}>
                    {copied === `v${i}` ? s.cpCopied : s.cpCopy}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="cp-readout-empty">{s.cpPickHint}</p>
        )}

        {domColors.length ? (
          <div className="cp-dominant">
            <h3 className="cp-side-title">{s.cpDominant}</h3>
            <div className="cp-dominant-row">
              {domColors.map((c, i) => {
                const p = makePick(c.r, c.g, c.b);
                return (
                  <button
                    type="button"
                    key={p.hex + i}
                    className="cp-swatch-btn"
                    style={{ background: p.hex }}
                    title={p.hex}
                    aria-label={`${s.cpPick} ${p.hex}`}
                    onClick={() => lock(p)}
                  />
                );
              })}
            </div>
          </div>
        ) : null}

        {palette.length ? (
          <div className="cp-palette">
            <div className="cp-palette-head">
              <h3 className="cp-side-title">{s.cpPalette}</h3>
              <button type="button" className="btn-copy" onClick={() => copy("all", palette.map((p) => p.hex).join("\n"))}>
                {copied === "all" ? s.cpCopied : s.cpCopyAll}
              </button>
            </div>
            <ul className="cp-palette-list">
              {palette.map((p, i) => (
                <li key={p.hex + i} className="cp-palette-row">
                  <span className="cp-swatch sm" style={{ background: p.hex }} aria-hidden="true" />
                  <code className="cp-value-code">{p.hex}</code>
                  <button
                    type="button"
                    className="btn-copy"
                    onClick={() => setPalette((prev) => prev.filter((_, j) => j !== i))}
                    aria-label={`${s.cpRemove} ${p.hex}`}
                  >
                    {s.cpRemove}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="cp-readout-empty">{s.cpPaletteEmpty}</p>
        )}
      </div>
    </section>
  );
}
