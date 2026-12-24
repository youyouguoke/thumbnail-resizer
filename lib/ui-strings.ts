// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.

/** Every string the site's code uses, in the primary language. */
const primary = {
  skipToTool: "Skip to the resizer",
  menuOpen: "Menu",
  toolLabel: "Thumbnail resizer",
  dropTitle: "Drop the image to resize here, or choose a file",
  dropHint: "JPG, PNG or WebP · stays on your device",
  fileChosen: "Chosen file",
  previewDims: "1280 × 720",
  previewEmpty: "Your thumbnail appears here",
  fitLabel: "Fit",
  fitCrop: "Crop",
  fitPad: "Pad",
  zoomLabel: "Zoom",
  resetLabel: "Reset view",
  formatLabel: "Format",
  moreOptions: "More options",
  formatJpg: "JPG",
  formatPng: "PNG",
  formatWebp: "WebP",
  chooseFile: "Choose file",
  goNotReady: "Choose an image to resize",
  sampleCredit: "Sample picture: a tall photo of a person on a rocky coast at dusk — Thumbnail Resizer’s own sample, public domain (CC0), free to reuse.",
  cpSampleCredit: "Sample picture generated in your browser by this tool — nothing is uploaded. Dedicated to the public domain (CC0): free to reuse, including commercially.",
  goWorking: "Reading your image…",
  goReady: "Resize to 1280 × 720",
  goResult: "Download thumbnail",
  statusDone: "Done",
  NotReady: "Choose an image to resize",
  goDownload: "Download 1280×720 {fmt}",
  defaultName: "thumbnail-1280x720",
  ttDefaultName: "thumbnail-1080x1920",
  adjustAgain: "Adjust the crop again",
  statusReading: "Reading your image…",
  statusError: "That file type does not work here — use a JPG, PNG or WebP image.",
  hint: "Everything runs in your browser. Your image is never uploaded.",
  contactFormTitle: "Send a message",
  contactEmailLabel: "Your email (for the reply)",
  contactMessageLabel: "Message",
  contactSend: "Send message",
  contactSending: "Sending…",
  contactOk: "Message stored — we will reply to your email.",
  contactFail: "Something went wrong storing your message. Please try again.",
  contactStatusIdle: "",
  fitStretch: "Stretch",
  filenameLabel: "File name",
  savedLine: "Saved to your downloads.",  scaleLine: "From {from}, scaled to {pct}%",
  fitCropLine: "From {from}, cropped to fit",
  fitPadLine: "From {from}, padded to fit",
  fitStretchLine: "From {from}, stretched to fit",
  underLimit: "{size} · under the 2 MB limit",
  overLimit: "{size} · over the 2 MB limit, YouTube will refuse it",
  sizeLine: "{size}",
  altReady: "Your chosen image",
  altResult: "Your image at the new size",
  ttToolLabel: "TikTok thumbnail resizer",
  ttDropTitle: "Choose the image for your TikTok cover, or drop it here",
  ttDropHint: "JPG, PNG or WebP · stays on your device",
  ttFileChosen: "Cover image",
  ttDownload: "Download 1080×1920 {fmt}",
  ttSafeSide: "Profile, like and comment buttons",
  ttSafeBottom: "Caption and sound",
  ttNotReady: "Choose an image for your cover",
  ttChooseFile: "Choose file",
  cpToolLabel: "Color picker from image",
  cpDropTitle: "Drop an image here, or choose a file",
  cpDropHint: "JPG, PNG or WebP · stays on your device",
  cpChooseFile: "Choose file",
  cpSample: "Try the sample image",
  cpPickHint: "Move over the image and tap to lock the color in",
  cpPick: "Pick",
  cpHex: "HEX",
  cpRgb: "RGB",
  cpHsl: "HSL",
  cpCopy: "Copy",
  cpCopied: "Copied",
  cpCopyAll: "Copy all",
  cpPalette: "Picked colors",
  cpPaletteEmpty: "Colors you pick collect here, ready to copy in one go.",
  cpDominant: "Dominant colors",
  cpRemove: "Remove",
  cpError: "That file type does not work here — use a JPG, PNG or WebP image.",
  cpHint: "Everything runs in your browser. Your image is never uploaded.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
