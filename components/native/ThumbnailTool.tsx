"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Fit = "crop" | "pad";
type Fmt = "jpeg" | "png" | "webp";
type ToolState = "ready" | "working" | "result" | "error";

/** The crop's position: a zoom factor over the fit scale and an offset in
 * fractions of the frame (0.5 = half the frame's width to the right). */
type View = { zoom: number; x: number; y: number };
const FIT_VIEW: View = { zoom: 1, x: 0, y: 0 };

const OUT_W = 1280;
const OUT_H = 720;
const PAD_BG = "#0d1411";
const ZOOM_MIN = { crop: 1, pad: 0.25 } as const;
const ZOOM_MAX = 4;

const MIME: Record<Fmt, string> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
const EXT: Record<Fmt, string> = { jpeg: "jpg", png: "png", webp: "webp" };

/** The scale that fits an image of iw × ih into a frame of fw × fh. */
function fitScale(fit: Fit, iw: number, ih: number, fw: number, fh: number): number {
  const r = Math.max(iw / ih, 0.0001);
  if (fit === "crop") return Math.max(fw / iw, fh / ih);
  return r > fw / fh ? fw / iw : fh / ih;
}

/** The furthest the image may sit off-centre, in frame fractions, so no
 * empty area shows in crop mode; pad mode keeps the picture in reach. */
function travel(fit: Fit, zoom: number, iw: number, ih: number, fw: number, fh: number): { x: number; y: number } {
  const d = fitScale(fit, iw, ih, fw, fh) * zoom;
  const w = (iw * d) / fw;
  const h = (ih * d) / fh;
  const lim = (v: number) => (fit === "crop" ? Math.max((v - 1) / 2, 0) : Math.max((v - 1) / 2, 0.5));
  return { x: lim(w), y: lim(h) };
}

function clampView(fit: Fit, v: View, iw: number, ih: number, fw: number, fh: number): View {
  const t = travel(fit, v.zoom, iw, ih, fw, fh);
  return { zoom: v.zoom, x: Math.min(Math.max(v.x, -t.x), t.x), y: Math.min(Math.max(v.y, -t.y), t.y) };
}

async function renderThumbnail(file: File, fit: Fit, fmt: Fmt, view: View): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-canvas");
  if (fit === "crop") {
    /* Fill the frame: the source window is the part of the picture the
     preview frame shows, so the download matches what the visitor set. */
    const scale = fitScale("crop", bitmap.width, bitmap.height, OUT_W, OUT_H) * view.zoom;
    const sw = OUT_W / scale;
    const sh = OUT_H / scale;
    const sx = (bitmap.width - sw) / 2 - view.x * OUT_W / scale;
    const sy = (bitmap.height - sh) / 2 - view.y * OUT_H / scale;
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, OUT_W, OUT_H);
  } else {
    ctx.fillStyle = PAD_BG;
    ctx.fillRect(0, 0, OUT_W, OUT_H);
    const scale = fitScale("pad", bitmap.width, bitmap.height, OUT_W, OUT_H) * view.zoom;
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, (OUT_W - w) / 2 + view.x * OUT_W, (OUT_H - h) / 2 + view.y * OUT_H, w, h);
  }
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, MIME[fmt], 0.92));
  if (!blob) throw new Error("no-blob");
  return blob;
}

export default function ThumbnailTool({ strings: t }: { strings: UiStrings }) {
  const [state, setState] = useState<ToolState>("ready");
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [srcDims, setSrcDims] = useState<string | null>(null);
  const [srcSize, setSrcSize] = useState<{ w: number; h: number } | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState<string | null>(null);
  const [fit, setFit] = useState<Fit>("crop");
  const [fmt, setFmt] = useState<Fmt>("jpeg");
  const [view, setView] = useState<View>(FIT_VIEW);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; px: number; py: number; x: number; y: number } | null>(null);
  const lastUrl = useRef<string | null>(null);

  const pick = useCallback((picked: File | null) => {
    if (!picked) return;
    if (srcUrl) URL.revokeObjectURL(srcUrl);
    if (outUrl) URL.revokeObjectURL(outUrl);
    lastUrl.current = null;
    setFile(picked);
    setSrcUrl(URL.createObjectURL(picked));
    setOutUrl(null);
    setOutSize(null);
    setSrcDims(null);
    setSrcSize(null);
    setView(FIT_VIEW);
    setState("ready");
    setStatus(t.fileChosen + ": " + picked.name);
  }, [srcUrl, outUrl, t.fileChosen]);

  const run = useCallback(async () => {
    if (!file || state === "working") return;
    setState("working");
    setStatus(t.statusReading);
    try {
      const blob = await renderThumbnail(file, fit, fmt, view);
      if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
      const url = URL.createObjectURL(blob);
      lastUrl.current = url;
      setOutUrl(url);
      setOutSize(`${(blob.size / 1024).toFixed(0)} KB`);
      setState("result");
      setStatus(t.statusDone);
    } catch {
      setState("error");
      setStatus(t.statusError);
    }
  }, [file, state, fit, fmt, view, t.statusReading, t.statusDone, t.statusError]);

  const hasResult = state === "result" && outUrl;
  const adjusting = !!file && !!srcSize && !hasResult && state !== "working";
  const goLabel = state === "working" ? t.goWorking : hasResult ? t.goResult : file ? t.goReady : t.goNotReady;
  const notReady = !file || state === "working";

  /* Every view change goes through here: clamp to the frame's size. */
  function applyView(next: View, f: Fit = fit, size = srcSize) {
    if (!size || !frameRef.current) return;
    const r = frameRef.current.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    setView(clampView(f, next, size.w, size.h, r.width, r.height));
  }

  /* Wheel zoom needs a non-passive listener so the page does not scroll
   while the visitor zooms over the frame; React's onWheel is passive. */
  const wheelRef = useRef<(e: WheelEvent, el: HTMLDivElement) => void>(() => {});
  wheelRef.current = onWheel;
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !adjusting) return;
    const listener = (e: WheelEvent) => {
      e.preventDefault();
      wheelRef.current(e, el);
    };
    el.addEventListener("wheel", listener, { passive: false });
    return () => el.removeEventListener("wheel", listener);
  }, [adjusting]);

  function onWheel(e: WheelEvent, el: HTMLDivElement) {
    if (!adjusting) return;
    const factor = Math.exp(-e.deltaY * 0.0015);
    const min = ZOOM_MIN[fit];
    const zoom = Math.min(Math.max(view.zoom * factor, min), ZOOM_MAX);
    /* Keep the picture point under the pointer where it is. */
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left - r.width / 2) / r.width;
    const py = (e.clientY - r.top - r.height / 2) / r.height;
    const k = zoom / view.zoom;
    applyView({ zoom, x: px - (px - view.x) * k, y: py - (py - view.y) * k });
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!adjusting || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { id: e.pointerId, px: e.clientX, py: e.clientY, x: view.x, y: view.y };
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId || !frameRef.current) return;
    const r = frameRef.current.getBoundingClientRect();
    applyView({ zoom: view.zoom, x: d.x + (e.clientX - d.px) / r.width, y: d.y + (e.clientY - d.py) / r.height });
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id === e.pointerId) dragRef.current = null;
  }

  function setZoom(zoom: number) {
    applyView({ zoom, x: view.x, y: view.y });
  }

  function changeFit(next: Fit) {
    setFit(next);
    applyView({ zoom: Math.max(view.zoom, ZOOM_MIN[next]), x: view.x, y: view.y }, next);
  }

  function resetView() {
    applyView(FIT_VIEW);
  }

  /* The chosen picture, placed as the frame will crop or pad it. */
  function previewStyle() {
    if (!srcSize || !frameRef.current) return undefined;
    const r = frameRef.current.getBoundingClientRect();
    const d = fitScale(fit, srcSize.w, srcSize.h, r.width, r.height) * view.zoom;
    return {
      width: `${(srcSize.w * d * 100) / r.width}%`,
      height: `${(srcSize.h * d * 100) / r.height}%`,
      left: `calc(50% + ${(view.x * 100).toFixed(3)}%)`,
      top: `calc(50% + ${(view.y * 100).toFixed(3)}%)`,
    };
  }

  function onGo() {
    if (hasResult) {
      const a = document.createElement("a");
      if (!outUrl) return;
      a.href = outUrl;
      a.download = `thumbnail-1280x720.${EXT[fmt]}`;
      a.click();
      return;
    }
    void run();
  }

  return (
    <section
      className="tool"
      data-state={state}
      data-capability="resize-thumbnail"
      data-operation="file-transform"
      aria-label={t.toolLabel}
      role="region"
    >
      <div
        className={"drop" + (dragOver ? " drag" : "")}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          pick(e.dataTransfer.files?.[0] ?? null);
        }}
      >
        <input
          ref={inputRef}
          type="file"
          id="thumb-file"
          name="image"
          accept="image/jpeg,image/png,image/webp,image/*"
          aria-label={t.dropTitle}
          onChange={(e) => pick(e.target.files?.[0] ?? null)}
        />
        <button type="button" className="drop-choose" onClick={() => inputRef.current?.click()}>
          {file ? `${t.fileChosen}: ${file.name}` : t.dropTitle}
        </button>
        <p className="drop-hint">{t.dropHint}</p>
      </div>

      <div className="crop">
        <i className="corner tl" />
        <i className="corner tr" />
        <i className="corner bl" />
        <i className="corner br" />
        <div
          ref={frameRef}
          className={adjusting ? "preview stage" : "preview"}
          data-state={state}
          data-tool-output
          data-zoom={adjusting ? view.zoom.toFixed(2) : undefined}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          {srcUrl || outUrl ? (
            <img
              src={outUrl ?? srcUrl ?? ""}
              className={adjusting ? "placed" : undefined}
              style={adjusting ? previewStyle() : undefined}
              draggable={false}
              alt={hasResult ? "Your image resized to 1280 × 720" : "Your chosen image"}
              onLoad={(e) => {
                if (hasResult) return;
                const el = e.currentTarget;
                const size = { w: el.naturalWidth, h: el.naturalHeight };
                setSrcSize(size);
                setSrcDims(`${el.naturalWidth} × ${el.naturalHeight}`);
                applyView(FIT_VIEW, fit, size);
              }}
            />
          ) : (
            <p className="placeholder">{t.previewEmpty}</p>
          )}
          <p className={srcUrl || outUrl ? "dims badge" : "dims"}>
            {hasResult ? `${t.previewDims} · ${outSize ?? ""}` : srcDims ?? t.previewDims}
          </p>
        </div>
      </div>

      {adjusting && (
      <fieldset className="adjust">
        <legend className="sr-only">{t.zoomLabel}</legend>
        <label htmlFor="thumb-zoom">{t.zoomLabel}</label>
        <input
          id="thumb-zoom"
          type="range"
          min={ZOOM_MIN[fit]}
          max={ZOOM_MAX}
          step={0.01}
          value={view.zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
        />
        <output htmlFor="thumb-zoom" aria-live="off">
          {adjusting ? `${view.zoom.toFixed(2)}×` : ""}
        </output>
        <button type="button" className="btn-secondary" onClick={resetView}>
          {t.resetLabel}
        </button>
      </fieldset>
      )}

      <fieldset className="opts">
        <legend className="sr-only">{t.fitLabel}</legend>
        <div className="field fit" role="radiogroup" aria-label={t.fitLabel}>
          <label>
            <input type="radio" name="fit" value="crop" checked={fit === "crop"} onChange={() => changeFit("crop")} />
            {t.fitCrop}
          </label>
          <label>
            <input type="radio" name="fit" value="pad" checked={fit === "pad"} onChange={() => changeFit("pad")} />
            {t.fitPad}
          </label>
        </div>
      </fieldset>
      <details className="more">
      <summary>{t.moreOptions}</summary>
      <fieldset className="opts">
        <legend className="sr-only">{t.moreOptions}</legend>
        <div className="field fmt">
          <label htmlFor="thumb-fmt">{t.formatLabel}</label>
          <select id="thumb-fmt" name="format" value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)}>
            <option value="jpeg">{t.formatJpg}</option>
            <option value="png">{t.formatPng}</option>
            <option value="webp">{t.formatWebp}</option>
          </select>
        </div>
      </fieldset>
      <p className="hint">{t.hint}</p>
      </details>

      <button type="button" className="primary" data-jtbd-action="run" aria-disabled={notReady ? "true" : undefined} aria-busy={state === "working"} onClick={onGo}>
        {goLabel}
      </button>
      <p className="status" role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
