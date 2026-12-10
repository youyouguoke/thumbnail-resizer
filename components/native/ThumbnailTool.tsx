"use client";

import { useCallback, useRef, useState } from "react";
import type { UiStrings } from "@/lib/ui-strings";

type Fit = "crop" | "pad";
type Fmt = "jpeg" | "png" | "webp";
type ToolState = "ready" | "working" | "result" | "error";

const OUT_W = 1280;
const OUT_H = 720;
const PAD_BG = "#0d1411";

const MIME: Record<Fmt, string> = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
const EXT: Record<Fmt, string> = { jpeg: "jpg", png: "png", webp: "webp" };

async function renderThumbnail(file: File, fit: Fit, fmt: Fmt): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = OUT_W;
  canvas.height = OUT_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-canvas");
  if (fit === "crop") {
    const scale = Math.max(OUT_W / bitmap.width, OUT_H / bitmap.height);
    const sw = OUT_W / scale;
    const sh = OUT_H / scale;
    const sx = (bitmap.width - sw) / 2;
    const sy = (bitmap.height - sh) / 2;
    ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, OUT_W, OUT_H);
  } else {
    ctx.fillStyle = PAD_BG;
    ctx.fillRect(0, 0, OUT_W, OUT_H);
    const scale = Math.min(OUT_W / bitmap.width, OUT_H / bitmap.height);
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, Math.round((OUT_W - w) / 2), Math.round((OUT_H - h) / 2), w, h);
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
  const [outUrl, setOutUrl] = useState<string | null>(null);
  const [outSize, setOutSize] = useState<string | null>(null);
  const [fit, setFit] = useState<Fit>("crop");
  const [fmt, setFmt] = useState<Fmt>("jpeg");
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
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
    setState("ready");
    setStatus(t.fileChosen + ": " + picked.name);
  }, [srcUrl, outUrl, t.fileChosen]);

  const run = useCallback(async () => {
    if (!file || state === "working") return;
    setState("working");
    setStatus(t.statusReading);
    try {
      const blob = await renderThumbnail(file, fit, fmt);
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
  }, [file, state, fit, fmt, t.statusReading, t.statusDone, t.statusError]);

  const hasResult = state === "result" && outUrl;
  const goLabel = state === "working" ? t.goWorking : hasResult ? t.goResult : file ? t.goReady : t.goNotReady;
  const notReady = !file || state === "working";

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
    <div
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

      <div className="crop" aria-hidden="true">
        <i className="corner tl" />
        <i className="corner tr" />
        <i className="corner bl" />
        <i className="corner br" />
        <div className="preview" data-state={state} data-tool-output>
          {srcUrl || outUrl ? (
            <img src={outUrl ?? srcUrl ?? ""} alt={hasResult ? "Your image resized to 1280 × 720" : "Your chosen image"} />
          ) : (
            <p className="placeholder">{t.previewEmpty}</p>
          )}
          <p className="dims">{hasResult ? `${t.previewDims} · ${outSize ?? ""}` : srcDims ?? t.previewDims}</p>
        </div>
      </div>

      <fieldset className="opts">
        <legend className="sr-only">{t.fitLabel}</legend>
        <div className="field fit" role="radiogroup" aria-label={t.fitLabel}>
          <label>
            <input type="radio" name="fit" value="crop" checked={fit === "crop"} onChange={() => setFit("crop")} />
            {t.fitCrop}
          </label>
          <label>
            <input type="radio" name="fit" value="pad" checked={fit === "pad"} onChange={() => setFit("pad")} />
            {t.fitPad}
          </label>
        </div>
        <div className="field fmt">
          <label htmlFor="thumb-fmt">{t.formatLabel}</label>
          <select id="thumb-fmt" name="format" value={fmt} onChange={(e) => setFmt(e.target.value as Fmt)}>
            <option value="jpeg">{t.formatJpg}</option>
            <option value="png">{t.formatPng}</option>
            <option value="webp">{t.formatWebp}</option>
          </select>
        </div>
      </fieldset>

      <button type="button" className="primary" data-jtbd-action="run" aria-disabled={notReady ? "true" : undefined} aria-busy={state === "working"} onClick={onGo}>
        {goLabel}
      </button>
      <p className="status" role="status" aria-live="polite">
        {status}
      </p>
      <p className="hint">{t.hint}</p>
    </div>
  );
}
