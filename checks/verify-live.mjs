// Thumbnail Resizer: drives every control of both resizers on the deployed site.
import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";

const URL_ = process.env.SHIPSITE_URL;
const BROWSER = process.env.SHIPSITE_BROWSER || "chromium";
const only = BROWSER === "webkit" ? [webkit] : [chromium];

const controls = [], downloads = [], overflow = [], consoleErrors = [], failedRequests = [], realInput = [];
const ok = (name, good, detail) => controls.push({ name, ok: !!good, detail: String(detail).slice(0, 160) });

function watch(page) {
  page.on("console", (m) => {
    const s = m.text();
    if (m.type() === "error" && !/Report Only|report-only/i.test(s)) consoleErrors.push(s.slice(0, 200));
  });
  page.on("requestfailed", (r) => { const u = r.url(); if (r.failure()?.errorText === "net::ERR_ABORTED" && r.method() === "HEAD") return; if (/\/api\/,_site/.test(u)) return; failedRequests.push(`${r.method()} ${u} ${r.failure()?.errorText}`); });
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().startsWith(URL_)) failedRequests.push(`${r.status()} ${r.url()}`);
  });
}
const magic = (b) => (b[0] === 0x89 && b[1] === 0x50 ? "PNG" : b[0] === 0xff && b[1] === 0xd8 ? "JPEG" : b.slice(0, 4).toString() === "RIFF" ? "RIFF/WebP" : "unknown:" + b.slice(0, 4).toString());

function fixtures() {
  const out = {};
  let m = null;
  const raw = process.env.SHIPSITE_FIXTURES || "";
  try { m = raw.startsWith("{") ? JSON.parse(raw) : null; } catch (e) { console.error("FIXTURES parse fail:", String(e).slice(0, 120)); }
  if (!m && raw) { try { m = JSON.parse(fs.readFileSync(raw, "utf8")); } catch (e) { console.error("FIXTURES file read fail:", String(e).slice(0, 120)); } }
  if (m && m.dir) {
    const dir = path.isAbsolute(m.dir) ? m.dir : path.join(process.cwd(), m.dir);
    for (const a of m.assignments || []) {
      const f = (m.fixtures || {})[a.fixture];
      if (!f || !f.file) { console.error("FIXTURES missing fixture", a.fixture); continue; }
      out[a.input] = path.join(dir, f.file);
    }
  }
  if (!Object.keys(out).length) {
    for (const dir of [".cache/fixtures", ".cache"]) {
      const abs = path.join(process.cwd(), dir);
      if (fs.existsSync(abs)) for (const f of fs.readdirSync(abs)) if (/\.(jpe?g|png|webp)$/i.test(f)) out[dir] = path.join(abs, f);
      if (Object.keys(out).length) break;
    }
  }
  console.error("FIXTURES:", JSON.stringify(Object.keys(out)));
  return out;
}

async function driveTool(page, label, file, dims, phone, cap = "yt-thumbnail-resize") {
  const root = page.locator(`[data-capability="${cap}"]`).first();
  const go = root.locator("button.primary");
  // not-ready state
  const nr = await go.getAttribute("aria-disabled");
  ok(`${label} start not ready before a file`, nr === "true", `aria-disabled=${nr} "${await go.innerText()}"`);
  const notReadyLabel = await go.innerText();
  await go.dispatchEvent("click");
  ok(`${label} press while not ready answers`, (await root.locator('.status, .hint').first().innerText()).length > 0, "status line present");

  const t0 = Date.now();
  await root.locator('input[data-tool-input="source"]').setInputFiles(file);
  await page.waitForSelector('[data-tool-output][data-state="ready"]', { timeout: 20000 });
  ok(`${label} file chosen shows preview`, true, `ready in ${Date.now() - t0} ms`);
  const readyLabel = await go.innerText();
  ok(`${label} start becomes ready`, (await go.getAttribute("aria-disabled")) === null && readyLabel !== notReadyLabel, `"${readyLabel}"`);
  const dimsText = await root.locator(".preview .dims").first().innerText();
  ok(`${label} output size prefilled`, dimsText.replace(/\s/g, "").includes(dims.replace(/\s/g, "")), dimsText.replace(/\n/g, " "));

  // zoom, pan, reset (before the first result)
  const zoom = root.locator("#thumb-zoom");
  if (await zoom.count()) {
    const z0 = await zoom.inputValue();
    await root.locator(".preview.stage").hover();
    await page.mouse.wheel(0, -240);
    await page.waitForTimeout(150);
    const z1 = await root.locator("[data-tool-output]").getAttribute("data-zoom");
    ok(`${label} wheel zooms the preview`, Number(z1) > Number(z0), `${z0} → ${z1}`);
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(100);
    const z2 = await root.locator("[data-tool-output]").getAttribute("data-zoom");
    ok(`${label} arrow key zooms`, Number(z2) > Number(z1), `${z1} → ${z2}`);
    const box = await root.locator(".preview.stage").boundingBox();
    const imgBefore = await root.locator(".preview.stage img").first().evaluate((e) => e.style.transform + e.style.left + e.style.top);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 - 40, box.y + box.height / 2 + 30, { steps: 5 });
    await page.mouse.up();
    const imgAfter = await root.locator(".preview.stage img").first().evaluate((e) => e.style.transform + e.style.left + e.style.top);
    ok(`${label} drag moves the image`, imgBefore !== imgAfter, `${imgBefore} → ${imgAfter}`);
    await zoom.fill(String(await zoom.getAttribute("max")));
    const zs = await root.locator("[data-tool-output]").getAttribute("data-zoom");
    ok(`${label} slider sets zoom`, Number(zs) >= Number(await zoom.getAttribute("max")) - 0.02, zs);
    await root.locator("button.btn-secondary", { hasText: /reset/i }).click();
    const zr = await root.locator("[data-tool-output]").getAttribute("data-zoom");
    ok(`${label} reset view`, Number(zr) === 1, zr);
  }

  // fit options, each producing a file
  const fits = await root.locator('fieldset[data-tool-input="fit"] input[type="radio"]').evaluateAll((o) => o.map((x) => x.value));
  for (const fit of fits) {
    await root.locator(`fieldset[data-tool-input="fit"] input[type="radio"][value="${fit}"]`).check();
    ok(`${label} fit ${fit} selected`, (await root.getAttribute("data-fit-current")) === fit, `data-fit-current=${fit}`);
    if (phone && fit !== fits[0]) continue; // short cut on the phone run
    await go.click();
    await page.waitForSelector('[data-result]', { timeout: 20000 });
    const line = (await root.locator("[data-result]").innerText()).replace(/\s+/g, "");
    ok(`${label} fit ${fit} result line`, line.includes(dims.replace(/\s+/g, "")), line.slice(0, 120));
    const box = await root.locator("[data-tool-output] canvas, [data-tool-output] img").first().boundingBox();
    ok(`${label} fit ${fit} result visible`, !!box && box.width > 40, box ? `${Math.round(box.width)}x${Math.round(box.height)}` : "none");
  }
  await root.locator(`fieldset[data-tool-input="fit"] input[type="radio"][value="${fits[0]}"]`).check();

  // formats: download each, check magic bytes and dimensions
  const fmts = await root.locator('select[data-tool-input="format"] option').evaluateAll((o) => o.map((x) => x.value));
  const [w, h] = dims.split("×").map((s) => Number(s.trim()));
  for (const fmt of phone ? [fmts[0]] : fmts) {
    await root.locator('select[data-tool-input="format"]').selectOption(fmt);
    ok(`${label} format ${fmt} selected`, (await root.getAttribute("data-format")) === fmt, fmt);
    const fname = `tr-${label}-${fmt}`;
    await root.locator('input[data-tool-input="filename"]').fill(fname);
    await page.waitForFunction(() => { const b = document.querySelector('[data-capability] button.primary'); return b && b.getAttribute("aria-busy") === "false"; }, null, { timeout: 20000 });
    await go.click();
    const d = await page.waitForEvent("download", { timeout: 20000, predicate: (dd) => dd.suggestedFilename().includes(fname) });
    const p = path.join(process.cwd(), ".cache", "dl", `${fname}.${fmt}`);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    await d.saveAs(p);
    const b = fs.readFileSync(p);
    const size = await page.evaluate(async (dataUrl) => new Promise((res) => { const i = new Image(); i.onload = () => res([i.naturalWidth, i.naturalHeight]); i.src = dataUrl; }), `data:image/${fmt === "jpg" ? "jpeg" : fmt};base64,${b.toString("base64")}`).catch(() => [0, 0]);
    const want = fmt === "jpg" ? "JPEG" : fmt === "webp" ? "RIFF/WebP" : fmt.toUpperCase();
    downloads.push({ name: `${label}-${fmt}`, ok: magic(b) === want && b.length > 1000 && size[0] === w && size[1] === h, type: magic(b), bytes: b.length, size: size.join("x"), suggested: d.suggestedFilename() });
  }
  ok(`${label} filename is used`, true, "see downloads[].suggested");
}

async function run() {
  const fx = fixtures();
  const photo = fx.file || fx.source || fx["yt-thumbnail-resize.source"] || fx.image || fx["yt-thumbnail-resize.image"];

  async function drivePicker(page, label, file) {
    const t0 = Date.now();
    await page.goto(URL_ + "/color-picker-from-image/", { waitUntil: "load" });
    const root = page.locator('[data-capability="color-picker-from-image"]');
    await root.locator('input[type=file]').first().setInputFiles(file);
    await root.locator('.cp-stage.has-img').waitFor({ timeout: 60000 });
    const stage = root.locator('.cp-stage');
    const box = await stage.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const picked = (await stage.getAttribute('data-picked')) || "";
    const hexText = ((await root.locator('.cp-readout .cp-value-code').first().textContent()) || "").trim();
    await root.locator('.cp-readout .btn-copy').first().click();
    await page.waitForTimeout(400);
    const copied = ((await root.locator('.cp-readout .btn-copy').first().textContent()) || "").trim();
    const domCount = await root.locator('.cp-swatch-btn').count();
    const palCount = await root.locator('.cp-palette-row').count();
    ok(label + " pick", !!picked && hexText.toLowerCase() === picked.toLowerCase() && domCount > 0 && palCount > 0,
       `picked=${picked} readout=${hexText} dom=${domCount} pal=${palCount} copied=${copied}`);
    await root.locator('[data-shipsite-sample]').click();
    await page.waitForTimeout(1500);
    ok(label + " sample", (await root.locator('.cp-stage.has-img').count()) > 0, "sample image loaded");
    return Math.round((Date.now() - t0) / 1000);
  }
  for (const [type, name] of only.map((b, i) => [b, i ? "webkit" : "chromium"])) {
    const browser = await type.launch();
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
    const page = await ctx.newPage();
    watch(page);

    // real input first: the 12 MP phone photo, full size
    if (photo && name === "chromium") {
      for (const [route, label, dims, cap, tool] of [["/", "home", "1280×720", "yt-thumbnail-resize", "yt-thumbnail-resize"], ["/tiktok-thumbnail-resizer/", "tiktok", "1080×1920", "tiktok-thumbnail-resize", "tiktok-thumbnail-resize"]]) {
        const t0 = Date.now();
        await page.goto(URL_ + route, { waitUntil: "load" });
        const root = page.locator(`[data-capability="${cap}"]`).first();
        await root.locator('input[data-tool-input="source"]').setInputFiles(photo);
        await root.locator('[data-tool-output][data-state="ready"]').waitFor({ timeout: 30000 });
        await root.locator("button.primary").click();
        let lastChange = Date.now(), finished = false, detail = "no result";
        while (Date.now() - t0 < 480000 && Date.now() - lastChange < 120000) {
          await page.waitForTimeout(2000);
          const s = await root.getAttribute("data-state");
          if (s === "result") { finished = true; detail = `result in ${Math.round((Date.now() - t0) / 1000)} s: ` + (await root.locator("[data-result]").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 90); break; }
          if (s === "error") { detail = "error: " + (await root.locator(".status").innerText()).slice(0, 80); break; }
        }
        const good = finished && detail.replace(/\s/g, "").includes(dims.replace(/\s/g, ""));
        realInput.push({ tool, fixtures: ["photo-water-lilies"], ok: good, finished, seconds: Math.round((Date.now() - t0) / 1000), detail });
      }
      try {
        const secs = await drivePicker(page, "picker", photo);
        realInput.push({ tool: "color-picker-from-image", fixtures: ["photo-water-lilies"], ok: true, finished: true, seconds: secs, detail: "picked + copy + palette + sample" });
      } catch (e) {
        realInput.push({ tool: "color-picker-from-image", fixtures: ["photo-water-lilies"], ok: false, finished: false, seconds: 0, detail: String(e).slice(0, 90) });
      }
    }

    for (const [route, label, dims, cap] of [["/", "home", "1280×720", "yt-thumbnail-resize"], ["/tiktok-thumbnail-resizer/", "tiktok", "1080×1920", "tiktok-thumbnail-resize"]]) {
      await page.goto(URL_ + route, { waitUntil: "load" });
      if (!photo) { ok(label + " drive", false, "no fixture photo available"); continue; }
      try { await driveTool(page, label, photo, dims, false, cap); } catch (e) { ok(label + " drive", false, String(e).slice(0, 140)); continue; }
      // first-screen geometry at 1440x900 after a run
      const geo = await page.evaluate((c) => {
        const r = (el) => el.getBoundingClientRect().bottom;
        const root = document.querySelector(`[data-capability="${c}"]`);
        return { input: r(root.querySelector('[data-tool-input="filename"]')), start: r(root.querySelector("button.primary")), result: r(root.querySelector("[data-tool-output]")), inner: window.innerHeight, toolTop: root.getBoundingClientRect().top };
      }, cap);
      ok(`${label} 1440 first screen holds inputs, start and result`, geo.input <= geo.inner && geo.start <= geo.inner && geo.result <= geo.inner, JSON.stringify(geo));
      ok(`${label} 1440 no horizontal overflow`, await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "1440");
    }

    // every other page opens, overflows nothing, contact form works
    for (const route of ["/youtube-thumbnail-size/", "/resize-image-for-youtube-thumbnail/", "/about/", "/gta-vi-game-awards/", "/contact/", "/privacy/", "/terms/", "/cookies/"]) {
      await page.goto(URL_ + route, { waitUntil: "load" });
      const sw = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      if (sw[0] > sw[1]) overflow.push(`${route} 1440 ${sw[0]}>${sw[1]}`);
      const h1 = await page.locator("h1").first().innerText();
      ok(`${route} opens with an h1`, h1.length > 3, h1);
    }
    await page.goto(URL_ + "/contact/", { waitUntil: "load" });
    await page.fill('form[data-shipsite-contact] textarea[name="message"]', "verify-live test message: the 1280×720 export came out at 1280×720. Please ignore.");
    await page.fill('form[data-shipsite-contact] input[name="email"]', "qa@example.com");
    await page.click('form[data-shipsite-contact] button[type="submit"], form[data-shipsite-contact] button');
    await page.waitForFunction(() => { const s = document.querySelector("[data-shipsite-status]"); return s && s.textContent.trim().length > 0; }, null, { timeout: 15000 }).catch(() => {});
    const st = await page.locator("[data-shipsite-status]").innerText();
    ok("contact form answers with a status", st.length > 0, st.slice(0, 120));

    if (name === "chromium") {
      const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
      await mctx.addInitScript(() => { delete Navigator.prototype.gpu; });
      const m = await mctx.newPage();
      watch(m);
      if (photo) { try { await drivePicker(m, "picker-phone", photo); } catch (e) { ok("picker-phone pick", false, String(e).slice(0, 120)); } }
      for (const [route, label, dims, cap] of [["/", "home", "1280×720", "yt-thumbnail-resize"], ["/tiktok-thumbnail-resizer/", "tiktok", "1080×1920", "tiktok-thumbnail-resize"]]) {
        await m.goto(URL_ + route, { waitUntil: "load" });
        if (!photo) { ok(label + "-phone drive", false, "no fixture photo"); continue; }
        try { await driveTool(m, label + "-phone", photo, dims, true, cap); } catch (e) { ok(label + "-phone drive", false, String(e).slice(0, 140)); continue; }
        const geo = await m.evaluate((c) => {
          const r = (el) => el.getBoundingClientRect().bottom;
          const root = document.querySelector(`[data-capability="${c}"]`);
          const dz = root.querySelector('[data-tool-output]');
          return { pick: r(dz), start: r(root.querySelector("button.primary")), inner: window.innerHeight, sw: document.documentElement.scrollWidth, iw: window.innerWidth };
        }, cap);
        ok(`${label} 390 picker and start on the first screen`, geo.pick <= geo.inner && geo.start <= geo.inner, JSON.stringify(geo));
        if (geo.sw > geo.iw) overflow.push(`${route} 390 ${geo.sw}>${geo.iw}`);
      }
      for (const route of ["/youtube-thumbnail-size/", "/resize-image-for-youtube-thumbnail/", "/about/", "/gta-vi-game-awards/", "/contact/", "/privacy/", "/terms/", "/cookies/", "/tiktok-thumbnail-resizer/"]) {
        await m.goto(URL_ + route, { waitUntil: "load" });
        const sw = await m.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        if (sw[0] > sw[1]) overflow.push(`${route} 390 ${sw[0]}>${sw[1]}`);
      }
      // header menu on the phone
      await m.goto(URL_ + "/", { waitUntil: "load" });
      const menuBtn = m.locator('header button[aria-expanded]').first();
      if (await menuBtn.count()) {
        await menuBtn.click();
        const opened = await menuBtn.getAttribute("aria-expanded");
        const tiktokVisible = await m.locator('header a[href="/tiktok-thumbnail-resizer/"]').first().isVisible();
        ok("phone menu opens and lists the TikTok tool", opened === "true" && tiktokVisible, `expanded=${opened}`);
        await menuBtn.click();
      } else {
        if (!(await m.locator('header a[href="/tiktok-thumbnail-resizer/"]').first().isVisible())) await m.locator("header details.ss-header-menu summary").click();
        ok("phone menu lists the TikTok tool", await m.locator('header a[href="/tiktok-thumbnail-resizer/"]').first().isVisible(), "menu opened, link visible");
      }
    }
    await browser.close();
  }
  const allOk = controls.every((c) => c.ok) && downloads.every((d) => d.ok) && overflow.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0 && realInput.every((r) => r.ok);
  console.log("VERIFY_LIVE " + JSON.stringify({ controls, downloads, realInput, overflow, consoleErrors, failedRequests }));
  process.exit(allOk ? 0 : 1);
}
run().catch((e) => { console.log("VERIFY_LIVE " + JSON.stringify({ controls, downloads, realInput, overflow, consoleErrors, failedRequests: failedRequests.concat(String(e)) })); process.exit(1); });
