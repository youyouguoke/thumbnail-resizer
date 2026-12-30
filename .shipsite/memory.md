# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
- 2026-12-30 · Do not recreate any GTA VI / Game Awards page or related copy. — owner's words: "删掉网站中和gta-vi-game-awards相关的页面和内容" — why: Owner asked to delete it from the site. (from dijiang:turn_030685e2d30d43469505)

## Never do
_(none yet)_

## Product decisions
- 2026-12-19 · Thumbnail Resizer 的方向定为 Viewfinder Grey：中性观察灰底（#f1f2f4）、墨色 16:9 取景框与洋红四角标记是全站唯一标志物，强调色 #c8125f，Chivo 标题、Figtree 正文；实心按钮用 var(--on-accent)。 — why: 访客要在下载前看清自己图的颜色，满屏色场会让缩略图失真；竞品都用紫色，取景框是只有本站有的物件。 (from run_56a985fd-71d-design)

## Open issues
- 2026-12-29 · QA keeps finding: real-use-run:yt-thumbnail-resize: no tool surface [data-capability="yt-thumbnail-resize"] on /, in Chromium — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_8720f5f7-ee3-infra-qa)
- 2026-12-29 · QA keeps finding: real-use-regressed:yt-thumbnail-resize:run: the live version's real-use run of this tool passed and this change fails it. Put that run back. — why: it blocked 2 QA rounds; fix its cause, and check an earlier fix did not bring it back [seen 2×] (from run_8720f5f7-ee3-infra-qa)

## Lessons
- 2026-12-24 · check_design reads the components spec (secondary button, not-ready primary, text input, select, slider states) from the prose section, not from a top-level `components` or `design_system.components` field; and tool-vari — why: Thumbnail Resizer design run: three rounds spent on the components finding (variant_defaults and two components objects all ignored) and on ai-baby-god/ai-blog-image capabilities the gate refused; prose + yt-thumbnail-resize passed clean. (from run_d0bba1b2-202-design)
- 2026-12-19 · 设计契约整份文档过长会在 JSON 中途被截断（后半的 home_screen_prompt、asset_plan 等丢失）；用 changes 分批补齐。首页工具用 data-split 时取景框高度上限 420px、右列 320px，才能让下载按钮留在 1440×900 首屏内；进度条放右列，不压在图上。 — why: Thumbnail Resizer 设计阶段首次渲染：两半上下堆叠，按钮落到 1089px；空态 img 盖住投放文案。 (from run_56a985fd-71d-design)
- 2026-12-11 · On this site the 32px-wide phone paragraphs come from the steps list's grid (number column beside the text); the fix belongs in the shared mobile rule in recipe-styles.ts, not per page. Post-launch "worth fixing" notes f — why: Five of eight findings were the same steps-grid cause, and all record_fix calls were refused with "item is one of A1…A30". (from run_b5e9cf44-fce)
- 2026-12-11 · Clarity event calls live in lib/shipsite-events.ts, which only ships when components/SiteEvents.tsx is mounted in app/layout.tsx; unmounted, the live scripts carry no clarity("event", …). — why: The live site loaded Clarity but its scripts never called an event, because the component was never in the tree; mounting it fixed it. (from run_f07968cc-247)
- 2026-12-10 · Accent-filled buttons must use var(--on-accent) for their ink: --accent-ink does not exist as a token, and referencing it makes buttons inherit dim ink #a7b5ac over #ff5346 (1.49:1), failing text-invisible on every route — why: Turn-3 build check failed / and /youtube-thumbnail-size/ text-invisible keys; fixing the three shared rules in app/globals.css to var(--on-accent) measured 5.73:1. (from run_6429738c-e99)
- 2026-12-10 · 本工作区无图片生成 key：asset_plan 图槽须用 ai-generated-original + 内联 generated_svg 落地 PNG，open-collection/图库槽会被资产 gate 拒收。 — why: Thumbnail Resizer 设计阶段：image_generation=unavailable，只有浏览器栅格化 SVG 可用；纯图库方案无法通过验收。 (from run_59de94ba-8b8-design)
