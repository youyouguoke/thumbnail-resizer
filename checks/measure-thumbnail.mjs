// Recomputes the resizer's own promises from the tool's code: for the real 12 MP photo and
// a synthetic image, every preset × fit × format exports at the exact pixel size, the
// 1280×720 JPG stays under 2 MB, and the scale line's percentage is the real ratio.
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";

const URL_ = process.env.SHIPSITE_URL;
const out = [];
const m = (name, ok, value, unit, detail) => out.push({ name, ok, value, unit, detail });

function fixtures() {
  try {
    const x = JSON.parse(process.env.SHIPSITE_FIXTURES || "null");
    if (!x) return null;
    const f = x.fixtures["photo-water-lilies"];
    return f ? path.join(process.cwd(), x.dir, f.file) : null;
  } catch { return null; }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
const scratch = path.join(process.cwd(), ".cache", "measure");
fs.mkdirSync(scratch, { recursive: true });
// synthetic input: 3000×2000 PNG drawn in the page itself
await page.goto(URL_ + "/");
const syn = path.join(scratch, "synthetic.png");
const synB64 = await page.evaluate(() => { const c = document.createElement("canvas"); c.width = 3000; c.height = 2000; const g = c.getContext("2d"); g.fillStyle = "#c8125f"; g.fillRect(0, 0, 3000, 2000); g.fillStyle = "#17181c"; g.fillRect(300, 200, 2400, 1600); g.fillStyle = "#fff"; g.font = "bold 300px sans-serif"; g.fillText("3000x2000", 400, 1100); return c.toDataURL("image/png").split(",")[1]; });
fs.writeFileSync(syn, Buffer.from(synB64, "base64"));

const inputs = [["synthetic 3000x2000", syn, 3000, 2000]];
const photo = fixtures();
if (photo) inputs.push(["photo water lilies", photo, 4000, 3000]);

for (const [route, label, cap, [w, h]] of [["/", "youtube 1280x720", "yt-thumbnail-resize", [1280, 720]], ["/tiktok-thumbnail-resizer/", "tiktok 1080x1920", "tiktok-thumbnail-resize", [1080, 1920]]]) {
  for (const [iname, file, iw, ih] of inputs) {
    await page.goto(URL_ + route);
    const root = page.locator(`[data-capability="${cap}"]`).first();
    await root.locator('input[data-tool-input="source"]').setInputFiles(file);
    await page.waitForSelector('[data-tool-output][data-state="ready"]');
    // default output size shown before any preset click
    const dims = (await root.locator(".preview .dims").first().innerText()).replace(/\s/g, "");
    m(`${label} default size shown on load (${iname})`, dims === `${w}×${h}`, dims, "px", `${w}x${h}`);
    const fits = await root.locator('fieldset[data-tool-input="fit"] input[type="radio"]').evaluateAll((o) => o.map((x) => x.value));
    for (const fit of fits) for (const fmt of ["jpg", "png", "webp"]) {
      await root.locator(`fieldset[data-tool-input="fit"] input[type="radio"][value="${fit}"]`).check();
      await root.locator('select[data-tool-input="format"]').selectOption(fmt);
      const dp = page.waitForEvent("download");
      await root.locator("button.primary").click();
      const d = await dp;
      const p = path.join(scratch, `${label.split(" ")[0]}-${fit}-${fmt}.bin`);
      await d.saveAs(p);
      const b = fs.readFileSync(p);
      const size = await page.evaluate(async (u) => new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.onerror = () => res([0, 0]); i.src = u; }), `data:image/${fmt === "jpg" ? "jpeg" : fmt};base64,${b.toString("base64")}`);
      const magic = b[0] === 0x89 ? "PNG" : b[0] === 0xff ? "JPEG" : b.slice(0, 4).toString() === "RIFF" ? "WEBP" : "?";
      const want = fmt === "jpg" ? "JPEG" : fmt.toUpperCase();
      m(`${label} ${fit} ${fmt} export (${iname})`, size[0] === w && size[1] === h && magic === want && !(label.startsWith("youtube") && fmt === "jpg" && b.length >= 2 * 1024 * 1024), `${size[0]}x${size[1]} ${magic}`, "px", `${(b.length / 1024).toFixed(0)} KB, expect ${w}x${h} ${want}${label.startsWith("youtube") ? ", JPG < 2048 KB" : ""}`);
    }
    await root.locator(`fieldset[data-tool-input="fit"] input[type="radio"][value="${fits[0]}"]`).check();
    await root.locator('select[data-tool-input="format"]').selectOption("jpg");
    await root.locator("button.primary").click();
    await page.waitForSelector("[data-result]");
    const line = (await root.locator("[data-result]").innerText()).replace(/\s+/g, " ");
    const expectPct = Math.round((w / iw) * 100);
    m(`${label} scale line (${iname})`, line.includes(`${expectPct}%`) && line.includes(`${iw} × ${ih}`), line, "text", `expects ${expectPct}% of ${iw} × ${ih}`);
  }
}
await browser.close();
const bad = out.filter((x) => !x.ok);
for (const x of out) console.log("MEASURE " + JSON.stringify(x));
process.exit(bad.length ? 1 : 0);
