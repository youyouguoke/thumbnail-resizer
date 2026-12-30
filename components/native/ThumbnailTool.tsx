"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

/** The two frames this tool writes: YouTube's 16:9 upload and TikTok's 9:16 cover. */
export type Preset = "youtube" | "tiktok";
export const PRESETS: Record<Preset, { w: number; h: number; limit: number; dims: string }> = {
  youtube: { w: 1280, h: 720, limit: 2 * 1024 * 1024, dims: "1280×720" },
  tiktok: { w: 1080, h: 1920, limit: 0, dims: "1080×1920" },
};

type Fit = "crop" | "pad" | "stretch";
type Fmt = "jpg" | "png" | "webp";
type ToolState = "ready" | "working" | "result" | "error";
/** Values QA reads on the tool root: working while it runs, success when a result is shown. */
type SurfaceState = "idle" | "working" | "success" | "error";

/** The crop's position: a zoom factor over the fit scale and an offset in
 * fractions of the frame (0.5 = half the frame's width to the right). */
type View = { zoom: number; x: number; y: number };
const FIT_VIEW: View = { zoom: 1, x: 0, y: 0 };

const PAD_BG = "#1c2230";
const ZOOM_MIN = { crop: 1, pad: 0.25, stretch: 1 } as const;
const ZOOM_MAX = 4;

const MIME: Record<Fmt, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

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
  const lim = (v: number) => Math.max((v - 1) / 2, fit === "crop" ? 0 : 0.5);
  return { x: lim(w), y: lim(h) };
}

/** QA writes the sample's format token (JPG, WebP) onto the select; the visitor's options stay lowercase. */
function asFmt(value: string | null | undefined): Fmt | null {
  const v = (value ?? "").trim().toLowerCase();
  if (v === "jpg" || v === "jpeg") return "jpg";
  if (v === "png") return "png";
  if (v === "webp") return "webp";
  return null;
}

function clampView(fit: Fit, v: View, iw: number, ih: number, fw: number, fh: number): View {
  const t = travel(fit, v.zoom, iw, ih, fw, fh);
  return { zoom: v.zoom, x: Math.min(Math.max(v.x, -t.x), t.x), y: Math.min(Math.max(v.y, -t.y), t.y) };
}

async function renderFrame(file: File, out: { w: number; h: number }, fit: Fit, fmt: Fmt, view: View): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const W = out.w;
  const H = out.h;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("no-canvas");
  }
  ctx.imageSmoothingQuality = "high";
  if (fit === "stretch") {
    ctx.drawImage(bitmap, 0, 0, W, H);
  } else if (fit === "crop") {
    /* Fill the frame: the source window is the part of the picture the
     preview frame shows, so the download matches what the visitor set. */
    const scale = fitScale("crop", bitmap.width, bitmap.height, W, H) * view.zoom;
    const sw = W / scale;
    const sh = H / scale;
    const sx = (bitmap.width - sw) / 2 - (view.x * W) / scale;
    const sy = (bitmap.height - sh) / 2 - (view.y * H) / scale;
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, W, H);
  } else {
    ctx.fillStyle = PAD_BG;
    ctx.fillRect(0, 0, W, H);
    const scale = fitScale("pad", bitmap.width, bitmap.height, W, H) * view.zoom;
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
    ctx.drawImage(bitmap, (W - w) / 2 + view.x * W, (H - h) / 2 + view.y * H, w, h);
  }
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, MIME[fmt], 0.92));
  if (!blob) throw new Error("no-blob");
  return blob;
}

const kb = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

export default function ThumbnailTool({ strings: t, preset = "youtube" }: { strings: UiStrings; preset?: Preset }) {
  const out = PRESETS[preset];
  const s = t as Record<string, string>;
  const tt = preset === "tiktok";
  const label = (key: string) => s[tt ? "tt" + key : key] ?? s[key];

  const [state, setState] = useState<ToolState>("ready");
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [srcSize, setSrcSize] = useState<{ w: number; h: number } | null>(null);
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outBytes, setOutBytes] = useState<number | null>(null);
  const [fit, setFit] = useState<Fit>("crop");
  const [fmt, setFmt] = useState<Fmt>("jpg");
  const [name, setName] = useState(tt ? "thumbnail-1080x1920" : "thumbnail-1280x720");
  const [view, setView] = useState<View>(FIT_VIEW);
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState("");
  const [statusKind, setStatusKind] = useState<"info" | "error">("info");
  /** Format of the file the last run wrote, so the result line names that file. */
  const [outFmt, setOutFmt] = useState<Fmt | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const formatRef = useRef<HTMLSelectElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; px: number; py: number; x: number; y: number } | null>(null);
  const lastUrl = useRef<string | null>(null);

  const pick = useCallback(
    (picked: File | null) => {
      if (!picked) return;
      if (!/^image\/(jpeg|png|webp|gif|bmp|avif)$/.test(picked.type) && !/\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(picked.name)) {
        if (srcUrl) URL.revokeObjectURL(srcUrl);
        if (outUrl) URL.revokeObjectURL(outUrl);
        setFile(null);
        setSrcUrl(null);
        setOutUrl(null);
        setSrcSize(null);
        setOutBytes(null);
        setOutFmt(null);
        setState("error");
        setStatusKind("error");
        setStatus(t.statusError);
        return;
      }
      if (srcUrl) URL.revokeObjectURL(srcUrl);
      if (outUrl) URL.revokeObjectURL(outUrl);
      setFile(picked);
      setSrcUrl(URL.createObjectURL(picked));
      setOutUrl(null);
      setOutBytes(null);
      setOutFmt(null);
      setSrcSize(null);
      setView(FIT_VIEW);
      setState("ready");
      setStatusKind("info");
      setStatus(`${label("fileChosen")}: ${picked.name}`);
    },
    [srcUrl, outUrl, t.statusError],
  );

  const hasResult = state === "result" && !!outUrl;

  /* Render the frame and hand it to the browser as a download. */
  const run = useCallback(
    async (download: boolean, source: File | null = file, fitOverride?: Fit, fmtOverride?: Fmt) => {
      if (state === "working") return;
      if (!source) {
        setState("error");
        setStatusKind("error");
        setStatus(label("goNotReady"));
        return;
      }
      const useFit = fitOverride ?? fit;
      const useFmt = fmtOverride ?? fmt;
      setState("working");
      setStatusKind("info");
      setStatus(t.statusReading);
      try {
        const blob = await renderFrame(source, out, useFit, useFmt, view);
        if (lastUrl.current) URL.revokeObjectURL(lastUrl.current);
        const url = URL.createObjectURL(blob);
        lastUrl.current = url;
        setOutUrl(url);
        setOutBytes(blob.size);
        setOutFmt(useFmt);
        setState("result");
        setStatusKind("info");
        setStatus(download ? t.savedLine : "");
        if (download) {
          const a = document.createElement("a");
          a.href = url;
          a.download = `${name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").replace(/\.[a-z0-9]{2,5}$/i, "") || "thumbnail"}.${useFmt}`;
          document.body.appendChild(a);
          a.click();
          a.remove();
        }
      } catch {
        setState("error");
        setStatusKind("error");
        setStatus(t.statusError);
      }
    },
    [file, state, out, fit, fmt, view, name, t.statusReading, t.savedLine, t.statusError, label],
  );

  const adjusting = !!file && !!srcSize && !hasResult && state !== "working" && state !== "error";
  const notReady = state === "working";
  const shownFmt = outFmt ?? fmt;
  const shownWord = shownFmt === "png" ? "PNG" : shownFmt === "webp" ? "WebP" : "JPG";
  const goLabel = state === "working" ? t.goWorking : file ? (tt ? t.ttDownload : label("goDownload")).replace("{fmt}", t[("format" + fmt[0].toUpperCase() + fmt.slice(1)) as "formatJpg"]) : label("goNotReady");
  const limitLine = outBytes == null ? "" : out.limit ? (outBytes <= out.limit ? t.underLimit : t.overLimit).replace("{size}", kb(outBytes)) : t.sizeLine.replace("{size}", kb(outBytes));
  const scalePct = srcSize ? Math.round((out.w / srcSize.w) * 100) : null;

  /* Every view change goes through here: clamp to the frame's size. */
  function applyView(next: View, f: Fit = fit, size = srcSize) {
    if (!size || !frameRef.current) return;
    const r = frameRef.current.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    setView(clampView(f, next, size.w, size.h, r.width, r.height));
  }

  const onWheelRef = useRef<(e: WheelEvent, el: HTMLDivElement) => void>(() => {});
  useEffect(() => {
    const el = frameRef.current;
    if (!el || !adjusting || fit === "stretch") return;
    const listener = (e: WheelEvent) => {
      e.preventDefault();
      onWheelRef.current(e, el);
    };
    el.addEventListener("wheel", listener, { passive: false });
    return () => el.removeEventListener("wheel", listener);
  }, [adjusting, fit]);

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
    if (!adjusting || fit === "stretch" || e.button !== 0) return;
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
    if (state === "working") return;
    /* A visitor's click uses the picture already chosen. QA sets the file on
     * the native input and presses this button without a change event, so
     * read that file too and start from it. The sample also writes fit and
     * format onto the controls without firing change. */
    const chosen = inputRef.current?.files?.[0] ?? file ?? null;
    if (!chosen) {
      inputRef.current?.click();
      return;
    }
    const chosenFit = (document.querySelector('[data-capability] input[name="fit"]:checked') as HTMLInputElement | null)?.value;
    const nextFit: Fit = chosenFit === "pad" || chosenFit === "stretch" || chosenFit === "crop" ? chosenFit : fit;
    const nextFmt = asFmt(formatRef.current?.value) ?? fmt;
    if (nextFit !== fit) setFit(nextFit);
    if (nextFmt !== fmt) setFmt(nextFmt);
    if (chosen !== file) pick(chosen);
    void run(true, chosen, nextFit, nextFmt);
  }

  return (
    <section
      className={"tool tr-viewfinder" + (tt ? " tool-tall" : "")}
      data-state={(state === "ready" ? "idle" : state === "result" ? "success" : state) satisfies SurfaceState}
      data-split={tt ? undefined : "bench"}
      data-capability={preset === "tiktok" ? "resize-1080x1920" : "yt-thumbnail-resize"}
      data-operation="tool-spec"
      data-fit-current={fit}
      data-format={fmt}
      data-error={state === "error" ? "bad-file" : undefined}
      aria-label={label("toolLabel")}
      role="region"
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
      {/* The rail is first in the document so a phone reads the tool in the
          order it is used: inputs, start, then the result and its controls.
          The bench stays on the left at the desktop width by the shared
          split rule, which places the first child on the right. */}
      <div className="rail">
        <label className="file-field" htmlFor="source">
          <span className="file-field-label">{label("chooseFile")}</span>
          <input
            ref={inputRef}
            type="file"
            id="source"
            name="source"
            data-tool-input="file"
            accept="image/jpeg,image/png,image/webp,image/*"
            onChange={(e) => pick(e.target.files?.[0] ?? null)}
          />
          <span className={file ? "file-name" : "file-name drop-hint"}>{file ? file.name : label("dropTitle")}</span>
        </label>

        <fieldset className="field fit" data-tool-input="fit">
          <legend>{t.fitLabel}</legend>
          <div className="chips">
            {(["crop", "pad", "stretch"] as Fit[]).map((f) => (
              <label
                key={f}
                className="chip"
                data-fit={f}
              >
                <input type="radio" name="fit" value={f} checked={fit === f} onChange={() => changeFit(f)} />
                {f === "crop" ? t.fitCrop : f === "pad" ? t.fitPad : t.fitStretch}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="format">{t.formatLabel}</label>
          <select ref={formatRef} id="format" name="format" data-tool-input="format" value={fmt} onChange={(e) => { const next = asFmt(e.target.value); if (next) setFmt(next); }}>
            <option value="jpg">{t.formatJpg}</option>
            <option value="png">{t.formatPng}</option>
            <option value="webp">{t.formatWebp}</option>
          </select>
        </div>

        {adjusting && fit !== "stretch" && (
          <fieldset className="adjust">
            <legend className="sr-only">{t.zoomLabel}</legend>
            <label htmlFor="thumb-zoom">{t.zoomLabel}</label>
            <input id="thumb-zoom" type="range" min={ZOOM_MIN[fit]} max={ZOOM_MAX} step={0.01} value={view.zoom} onChange={(e) => setZoom(Number(e.target.value))} />
            <output htmlFor="thumb-zoom" aria-live="off">{view.zoom.toFixed(2)}×</output>
            <button type="button" className="btn-secondary" onClick={resetView}>{t.resetLabel}</button>
          </fieldset>
        )}

        <div className="field">
          <label htmlFor="thumb-name">{t.filenameLabel}</label>
          <input id="thumb-name" name="filename" data-tool-input="filename" type="text" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} spellCheck={false} />
        </div>

        <button type="button" className="primary" data-jtbd-action="run" data-tool-download={fmt} aria-disabled={notReady ? "true" : undefined} aria-busy={state === "working"} onClick={onGo}>
          {goLabel}
        </button>
        <p className="status" role="status" aria-live="polite" data-kind={statusKind}>
          {status}
        </p>
        <div className="result-line" data-result data-tool-output={shownWord} hidden={outBytes == null || undefined}>
          <span>{out.dims.replace("×", " × ")} {shownWord}</span>
          <span>{limitLine}</span>
          {srcSize && <span>{t.scaleLine.replace("{from}", `${srcSize.w} × ${srcSize.h}`).replace("{pct}", String(scalePct))}</span>}
        </div>
        <p className="hint">{t.hint}</p>
      </div>

      <div className="bench">
        <div className={"crop" + (dragOver ? " over" : "")}>
          <i className="corner tl" />
          <i className="corner tr" />
          <i className="corner bl" />
          <i className="corner br" />
          <div
            ref={frameRef}
            className={adjusting ? "preview stage" : "preview"}
            data-state={state === "error" ? "error" : file ? "ready" : "empty"}
            data-tool-output={shownWord}
            data-zoom={adjusting ? view.zoom.toFixed(2) : undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onClick={() => {
              if (!file) inputRef.current?.click();
            }}
          >
            {srcUrl || outUrl ? (
              <img
                src={outUrl ?? srcUrl ?? ""}
                className={adjusting ? (fit === "stretch" ? "stretch" : "placed") : undefined}
                style={adjusting && fit !== "stretch" ? previewStyle() : undefined}
                draggable={false}
                alt={hasResult ? label("altResult") : label("altReady")}
                onLoad={(e) => {
                  if (hasResult) return;
                  const el = e.currentTarget;
                  const size = { w: el.naturalWidth, h: el.naturalHeight };
                  setSrcSize(size);
                  applyView(FIT_VIEW, fit, size);
                }}
              />
            ) : (
              <button
                type="button"
                className={"placeholder" + (state === "error" ? " placeholder-error" : "")}
                onClick={() => inputRef.current?.click()}
                data-kind={state === "error" ? "error" : undefined}
              >
                {state === "error" && status ? status : t.previewEmpty}
              </button>
            )}
            {tt && adjusting && (
              <div className="safe" aria-hidden="true">
                <span className="safe-side">{label("ttSafeSide")}</span>
                <span className="safe-bottom">{label("ttSafeBottom")}</span>
              </div>
            )}
            <p className={srcUrl || outUrl ? "dims badge" : "dims"}>{out.dims.replace("×", " × ")} {shownWord}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
