# Data Plan

## Context provenance
- `请创建一个全中文的「AI 视频工作流空间」，分成五个可切换的区` (verbatim user request; defines the five zones and all-Chinese UI)
- `读取 https://github.com/apimodels/muse-video-prompts，按仓库实际数据建立分类和搜索。每条保留作者、原帖链接、时长与画幅，有复制按钮` (verbatim user request; library must use real repo data with author/url/seconds/aspect/copy)
- `先用一句示例创意演示分镜` (verbatim user request; one example idea seeded as a demo project/storyboard, clearly labeled as example)
- `模型参数无可靠来源就标待核实` (verbatim user request; model cards in 批量与导演台 must mark unverified params as 待核实, never invent specs)
- `视频片段留到对应模型执行，制作任务单里标明每一镜的执行入口` (verbatim user request; no fake video generation; task sheet lists per-shot execution entry)

## Tested sources
### GitHub repo apimodels/muse-video-prompts — data/prompts.json (primary library source)
**Used by**: `syncLibrary` (initial seed + daily refresh), `listPrompts` (search/filter)
**Test command**: `curl -sL "https://raw.githubusercontent.com/apimodels/muse-video-prompts/main/data/prompts.json" -o /tmp/prompts.json; python3 json load + counters`
**Sample output**: JSON array, 204 entries. Fields per entry: `id` (MV001…), `title` (Chinese, e.g. 午后居家·落地镜与黑猫), `category` + `category_en`, `language`, `aspect` (9:16×106, 16:9×40, null×52, 4:3×3, 3:4×3), `seconds` (10×125, null×25, 15×9, 30×5…), `needs_reference` (true×74), `author` (68 unique, e.g. beizhi606), `date`, `url` (verbatim X post URL e.g. https://x.com/beizhi606/status/2113504588393566336), `also_posted_by`, `text_status` (excerpt×128, full-short×54, full-invited×22), `text` (full or excerpt prompt text), `full_length_chars`, `structure`, `usage_note`, `page`. Categories (13, real counts): 男友 POV 39, 多镜头卡点（参考图模板）31, 自拍 / Vlog 28, 古风 / 历史 22, 舞蹈 14, 奇幻 / 动画 CG 14, 时尚人像 12, 一句话 / 对话式 12, 长视频 / 多段脚本 11, 纪实 / 风光 9, 转场 / 变装 5, 电影感 / 剧情 5, ASMR 2.
**Processing**: Server action fetches the raw JSON via fetch(), upserts by `id` into `library_prompts` table, preserves `url` byte-for-byte, maps null aspect/seconds to display `未注明`. Search filters title/text/author client+server side; category chips derived from real counts. Copyright note: excerpt entries stay excerpt + original-post link, matching repo licence rule.

### GitHub repo README / README.zh-CN.md (structure & writing-pattern notes)
**Used by**: library header stats, 镜头简报/镜头运动/视听模板 reference panels (grounded in README's 如何写提示词 section: 参考图模板结构 人物/道具/场景/光线/机位/分镜/风格/音频/参数/负面提示词, 男友POV 0–2/2–5/5–8/8–10秒分段, Format lock/Master/Clip, 手机真实感)
**Test command**: `curl -sL https://raw.githubusercontent.com/apimodels/muse-video-prompts/main/README.md | head -600` and same for README.zh-CN.md
**Sample output**: Confirms 204 prompts, 2026-09-17 to 2026-11-04, 68 creators, browsable versions at apimodels.app and GitHub Pages; category table matches prompts.json counts.
**Processing**: Templates section is authored from these documented patterns only, labeled as 写法模板 with repo source link https://github.com/apimodels/muse-video-prompts copied verbatim from user request.

### Upstream schema change (verified 2026-12-07)
**Test command**: same curl of data/prompts.json + python field audit.
**Sample output**: 205 entries (was 204). Breaking changes from the repo's 2026-11-20 commit: `title` field REMOVED → split into `title_zh` / `title_en`; `text_status` REMOVED (`prompt_source: "original"` ×205, `text` is now the complete full text for all entries — the 128 former excerpts are full text now); `category` changed from Chinese name to English slug (Chinese name now in `category_zh`, counts identical, 古风/历史 22→23); new fields `author_url` (e.g. https://x.com/beizhi606), `video_url` (video.twimg.com mp4), `poster_url` (pbs.twimg.com thumb), `chars` (= full text length); `author` now carries a leading "@" (stripped at sync to match the previously stored bare handles). All 205 entries have a non-empty title_zh; none lacks both titles.
**Processing**: `doSync` resolves title as title_zh → title_en → legacy title, trims, and SKIPS (counts, never aborts) any entry with no usable title or id — `library_prompts.title` never receives NULL. Category stored from `category_zh` (falls back to slug) so existing Chinese category chips/filters keep working. `text` stored in full; textStatus defaults to `"full"` when upstream omits text_status; fullLengthChars from `chars`. author_url/video_url/poster_url stored in new columns (migration 0003); poster URL is stored only, not rendered (remote CDN image). Every sync writes a `sync_logs` row (synced_at, total, added, succeeded, skipped, note) exposed via `getSyncStatus` and shown in the library header; `syncLibrary` response also returns succeeded/skipped/syncedAt. This fixed the daily 09:17 sync failing since 2026-11-20 with a NOT NULL constraint error on library_prompts.title (old code read the removed `title` field → undefined → NULL insert).

### GitHub repo Frio99/muse-ugc-skills — UGC templates & workflow (added 2026-12-07, 中量版升级)
**Used by**: `listUgcTemplates` (library UGC 模板 tab), 策划台 UGC 三步 (调研→台词脚本 / 定妆母图反推 / 每镜首帧), 成片区审片校准 (my-rules 规则 + 连续 2 条无新问题转自动审)
**Source URL (verbatim from user request)**: https://github.com/Frio99/muse-ugc-skills — MIT licence. Companion article: 0xEcho99's X post on the Muse UGC workflow.
**Test command**: `curl -sL https://raw.githubusercontent.com/Frio99/muse-ugc-skills/main/skills/muse-ugc-video/templates/prompts.md` plus SKILL.md, steps/1-script.md, steps/6-video.md, skills/photo-reverse-prompt/SKILL.md (also cloned read-only for the file tree).
**Sample output**: templates/prompts.md holds the 4 English template classes — 定妆母图调整 (sentence-replacement edits on the reverse prompt), 首帧 (A-roll 首帧 / 动作后一张 / B-roll 首帧), A-roll 视频 (PRODUCT LOCK + Yapper delivery + accent lock + "Say only the words in quotes"), B-roll 视频 (locked-off camera, one simple action, ambient sound). photo-reverse-prompt SKILL.md: reverse a real photo into a 350–450-word English prompt ordered photo/person/action/camera/environment, no subjective words (beautiful/perfect…), ends "Final image in vertical 9:16 format." steps/1-script.md: 语速 ≈ 20 chars/sec, single Muse clip ≲10s ⇒ ≲200 chars per segment. SKILL.md 审片校准： every user comment becomes a checkable rule in my-rules.md; a step with 2 consecutive clips and no new rule graduates to self-review; review compares extracted frames against the MASTER image and product image, never just the previous frame.
**Processing**: The 4 templates are stored verbatim-adapted as a server constant returned by `listUgcTemplates`, labelled in UI as 模板 (not X-tested prompts) with the source link + MIT note; the existing 205-prompt X library and its daily 09:17 sync are untouched. Reverse-prompt runs through `ctx.inference.complete` with the uploaded photo (vision), enforcing the 350–450-word / no-subjective-words rules in the instruction. Images the user uploads (reference photo, master candidates, first frames, product photo, review frames) are stored as owned blobs via `ctx.blobs` with only blob keys in `project_assets`. Deliberately NOT adopted (per user instruction): muse2api concurrency patch, Hypit install; the 5-zone structure and existing projects/shots are unchanged (new columns/tables only, migration 0004).

### 审片三图对比图：核查结论与修复（2026-12-07）
**User question (verbatim)**: `成片区/审片区里，每段视频抽帧、跟定妆母图和产品图拼成对比图的功能是不是真的能用？…看看有没有生成三图对比图，还是只能分别上传、没有拼接比对。`
**Finding**: 属实——修复前审片区只有三个独立上传位（抽帧/母图/产品图分别上传），页面用三列网格把三张独立 `<img>` 并排显示，没有任何把三张图拼成一张对比图的代码（无 canvas 合成、无服务端合成、无可下载的对比图文件）。
**Fix**: 客户端 canvas 合成——三张图都是本空间自有 blob（同源 `./blobs/<key>` 地址，canvas 导出不被跨域污染；服务端 `ctx.blobs` 无读字节接口，故不在服务端拼）。每镜三张齐全后点「生成三图对比图」：按 本镜抽帧｜定妆母图｜产品图 顺序 cover 裁切拼成一张带标题与标签条的 PNG，经 `uploadAsset` 以新 kind `compare` 存回 `project_assets`（schema 的 kind 是自由文本，无需迁移），在该镜下方整幅展示并提供下载链接；缺哪张图按钮禁用并明示缺项。重新生成会再存一张，展示取最新一张。

## Web-search sources
None — no web search needed; model parameter claims are intentionally NOT sourced, so 批量与导演台 marks specs 待核实 per user instruction instead of inventing them.

## Agent-task sources
None.

## Long-term data behavior
- **Refresh policy**: `syncLibrary` action fetches data/prompts.json from raw.githubusercontent.com and upserts by prompt id (insert new, update changed); runs once as post-submit seed and daily via cron (space_action). Manual 同步 button in library also calls it. Category counts recomputed from stored rows.
- **Growth**: library_prompts ~204 rows, grows only when upstream adds prompts. projects/shots/tasks are user-created, unbounded but user-paced.
- **Ordering**: library by id asc within category filter; shots by sort_order; projects by updated_at desc.
- **Time semantics**: prompt `date` is the X post date stored as text; project/shot timestamps are creation instants rendered viewer-local.

## Rejected approaches
- **Tried**: GitHub REST API `api.github.com/repos/apimodels/muse-video-prompts`
  **Why rejected**: Rate-limited (API rate limit exceeded for unauthenticated IP). Raw file URL works reliably and is the canonical data file the README points to.
- **Tried**: `git clone` of the repo
  **Why rejected**: TLS connection terminated in sandbox; raw.githubusercontent.com fetch is sufficient and is what the runtime action will use.
- **Imagery**: Imagery not needed — this is a text/workflow tool (prompts, storyboards, task sheets); no photographic subjects are depicted, and reference-image slots are user-provided links/notes, not sourced photos.
