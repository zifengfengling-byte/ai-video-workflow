import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import * as schema from "./schema";

const doneRes = z.object({ ok: z.literal(true) });
const SOURCE_URL = "https://raw.githubusercontent.com/apimodels/muse-video-prompts/main/data/prompts.json";
const REPO_URL = "https://github.com/apimodels/muse-video-prompts";

// 上游 2026-11-20 改版后的字段：无 title（拆为 title_zh / title_en）、无 text_status
// （正文 text 已全部是完整全文），category 变为英文 slug（中文名在 category_zh），
// 新增 author_url / video_url / poster_url / chars。旧字段保留为可选以兼容。
type RawPrompt = {
id: string; title?: string; title_zh?: string | null; title_en?: string | null;
category: string; category_zh?: string; category_en?: string; language?: string;
aspect?: string | null; seconds?: number | null; needs_reference?: boolean;
author: string; author_url?: string; video_url?: string | null; poster_url?: string | null;
date?: string; url: string; also_posted_by?: Array<string | { author?: string; url?: string }>;
text_status?: string; prompt_source?: string; text?: string; chars?: number | null;
full_length_chars?: number | null;
structure?: string | null; usage_note?: string | null; page?: string;
};

function normalizeAlso(list?: Array<string | { author?: string; url?: string }>): string[] {
  if (!Array.isArray(list)) return [];
  return list.map((e) => (typeof e === "string" ? e : (e?.author ?? ""))).filter(Boolean);
}

// 标题：优先中文 title_zh，其次英文 title_en，再退回旧 title；都为空返回空串（该条跳过，绝不写 NULL）。
function resolveTitle(p: RawPrompt): string {
  for (const v of [p.title_zh, p.title_en, p.title]) {
    if (typeof v === "string" && v.trim()) return v.trim();
  }
  return "";
}

type SyncResult = { total: number; added: number; succeeded: number; skipped: number; syncedAt: string };

async function doSync(ctx: Ctx): Promise<SyncResult> {
const db = ctx.db<typeof schema>();
const before = await db.select({ c: sql<number>`count(*)`}).from(schema.libraryPrompts);
const beforeCount = before[0]?.c?? 0;
const res = await fetch(SOURCE_URL);
if (!res.ok) throw new Error(`同步失败：源返回 ${res.status}`);
const data = (await res.json()) as RawPrompt[];
if (!Array.isArray(data) || data.length === 0) throw new Error("同步失败：源数据为空");
const now = new Date();
let skipped = 0;
const skippedIds: string[] = [];
const stmts: BatchItem<"sqlite">[] = [];
for (const p of data) {
const title = resolveTitle(p);
if (!p.id || !title) { skipped++; if (p.id) skippedIds.push(p.id); continue; }
const category = (p.category_zh && p.category_zh.trim())? p.category_zh: p.category;
// 上游改版后 author 自带 "@" 前缀，入库时去掉，保持与旧数据一致的裸账号名。
const author = (p.author?? "").replace(/^@+/, "");
const text = p.text?? "";
// 上游已去掉 text_status，正文即完整全文；旧数据若带 text_status 则沿用。
const textStatus = p.text_status?? "full";
const fullLengthChars = typeof p.chars === "number"? p.chars: (p.full_length_chars?? (text? text.length: null));
const values = {
id: p.id, title, category, categoryEn: p.category_en?? "",
language: p.language?? "", aspect: p.aspect?? null,
seconds: typeof p.seconds === "number"? p.seconds: null,
needsReference: p.needs_reference? 1: 0, author, authorUrl: p.author_url?? "",
videoUrl: p.video_url?? null, posterUrl: p.poster_url?? null,
date: p.date?? "",
url: p.url, alsoPostedBy: JSON.stringify(normalizeAlso(p.also_posted_by)),
textStatus, promptText: text,
fullLengthChars, structure: p.structure?? null,
usageNote: p.usage_note?? null, page: p.page?? "", syncedAt: now,
};
stmts.push(
db.insert(schema.libraryPrompts).values(values).onConflictDoUpdate({
target: schema.libraryPrompts.id,
set: {
title: values.title, category: values.category, categoryEn: values.categoryEn,
language: values.language, aspect: values.aspect, seconds: values.seconds,
needsReference: values.needsReference, author: values.author, authorUrl: values.authorUrl,
videoUrl: values.videoUrl, posterUrl: values.posterUrl, date: values.date,
url: values.url, alsoPostedBy: values.alsoPostedBy,
textStatus: values.textStatus, promptText: values.promptText,
fullLengthChars: values.fullLengthChars, structure: values.structure,
usageNote: values.usageNote, page: values.page, syncedAt: now,
},
})
);
}
const [first,...rest] = stmts;
if (first) await db.batch([first,...rest]);
const succeeded = stmts.length;
const after = await db.select({ c: sql<number>`count(*)`}).from(schema.libraryPrompts);
const total = after[0]?.c?? 0;
const added = Math.max(0, total - beforeCount);
const note = skipped > 0? `跳过 ${skipped} 条（缺标题或编号）：${skippedIds.join("、")}`: "";
await db.insert(schema.syncLogs).values({ syncedAt: now, total, added, succeeded, skipped, note});
return { total, added, succeeded, skipped, syncedAt: now.toISOString()};
}

async function ensureSeed(ctx: Ctx) {
const db = ctx.db<typeof schema>();
const existing = await db.select({ c: sql<number>`count(*)`}).from(schema.projects);
if ((existing[0]?.c?? 0) > 0) return;
const now = new Date();
const idea = "清晨的海边小镇，女孩推开面包房的木门，蒸汽与第一缕阳光一起涌出来，她提着纸袋走向码头，把热面包分给等船的老人和孩子";
const proj = await db.insert(schema.projects).values({
title: "示例 · 海边小镇的清晨面包房",
idea,
scriptText: "天还没全亮，小镇在薄雾里醒来。\n面包房木门被推开，暖光与蒸汽涌出，女孩提着纸袋走过石板路。\n码头上，她把热面包分给等船的老人和孩子，笑声惊起海鸥。\n第一班船离岸，女孩站在码头尽头挥手，阳光落在海面上。",
artDirection: "暖金色清晨光，低饱和胶片质感；主色：麦黄、雾蓝、海盐白；镜头语言克制，多用手持轻晃与自然光，拒绝影棚感；人物服装：米色针织开衫 + 帆布围裙，全片一致。",
aspect: "16:9", isExample: 1, createdAt: now, updatedAt: now,
}).returning({ id: schema.projects.id});
const pid = proj[0]?.id;
if (!pid) return;
const demoShots = [
{ title: "雾中小镇苏醒", visual: "航拍缓推：薄雾笼罩的海边小镇，屋顶与灯塔在晨雾中若隐若现，海面泛着灰蓝微光", cameraMove: "无人机缓慢前推 + 轻微下降", durationSec: 4, voiceover: "", subtitle: "清晨五点，小镇还没醒", prompt: "Cinematic aerial slow push-in over a misty seaside town at dawn, rooftops and a lighthouse emerging from fog, grey-blue sea shimmer, soft golden horizon light, film grain, 16:9", refNote: "无参考图，纯文本生成", modelTarget: "Muse Video"},
{ title: "推开面包房木门", visual: "女孩从店内推开木门，蒸汽与暖黄灯光一起涌出，门上铜铃轻响，她眯眼迎向第一缕阳光", cameraMove: "固定机位轻微手持，门开瞬间小幅后拉", durationSec: 3, voiceover: "", subtitle: "第一炉面包，出炉了", prompt: "A girl pushes open the wooden door of a small bakery from inside, steam and warm yellow light spilling out, brass bell ringing, she squints into the first sunlight, handheld subtle shake, photorealistic, warm film tone", refNote: "建议备一张人物参考图锁定长相与围裙造型", modelTarget: "Muse Video"},
{ title: "提着纸袋过石板路", visual: "跟拍女孩提着牛皮纸袋走过湿润的石板路，纸袋口冒着热气，路边渔摊正在支棚", cameraMove: "侧面跟移跟拍，与人物同速", durationSec: 4, voiceover: "", subtitle: "", prompt: "Tracking side shot following a girl carrying a paper bag of warm bread along wet cobblestone street at dawn, steam rising from the bag, fishermen setting up stalls, natural light, shallow depth of field", refNote: "与上一镜共用人物参考图", modelTarget: "Kling"},
{ title: "码头分面包", visual: "码头长椅旁，女孩把热面包分给等船的老人和抱孩子的母亲，孩子咬下一口笑起来，海鸥被笑声惊起", cameraMove: "中景缓慢环绕 30 度", durationSec: 5, voiceover: "", subtitle: "趁热吃，船还要一会儿", prompt: "On a harbour pier, a girl shares warm bread with an elderly man and a mother holding a child waiting for the ferry, the child laughs after a bite, seagulls startle into flight, slow 30-degree arc camera move, golden morning light", refNote: "群像镜头，注意手部与食物一致性", modelTarget: "Veo"},
{ title: "挥手送船离岸", visual: "第一班船缓缓离岸，女孩站在码头尽头挥手，晨光铺满海面，镜头拉远成小镇全景收尾", cameraMove: "缓慢后拉 + 升起至全景", durationSec: 4, voiceover: "", subtitle: "明天见", prompt: "The first ferry departs the pier, a girl waves from the end of the dock, morning sun glittering across the sea, camera slowly pulls back and rises into a wide establishing shot of the seaside town, emotional closing frame", refNote: "无参考图，纯文本生成", modelTarget: "Muse Video"},
];
const stmts: BatchItem<"sqlite">[] = demoShots.map((s, i) =>
db.insert(schema.shots).values({
projectId: pid, sortOrder: i, title: s.title, visual: s.visual, cameraMove: s.cameraMove,
durationSec: s.durationSec, voiceover: s.voiceover, subtitle: s.subtitle, prompt: s.prompt,
refNote: s.refNote, status: "待生成" as const, modelTarget: s.modelTarget, createdAt: now, updatedAt: now,
})
);
const [f,...r] = stmts;
if (f) await db.batch([f,...r]);
}

const promptRow = z.object({
id: z.string(), title: z.string(), category: z.string(), categoryEn: z.string(),
language: z.string(), aspect: z.string().nullable(), seconds: z.number().nullable(),
needsReference: z.boolean(), author: z.string(), authorUrl: z.string(),
videoUrl: z.string().nullable(), posterUrl: z.string().nullable(),
date: z.string(), url: z.string(),
alsoPostedBy: z.array(z.string()), textStatus: z.string(), promptText: z.string(),
fullLengthChars: z.number().nullable(), structure: z.string().nullable(),
usageNote: z.string().nullable(), page: z.string(),
});
const syncLogRow = z.object({
syncedAt: z.string(), total: z.number(), added: z.number(),
succeeded: z.number(), skipped: z.number(), note: z.string(),
});
const shotRow = z.object({
id: z.number(), projectId: z.number(), sortOrder: z.number(), title: z.string(),
visual: z.string(), cameraMove: z.string(), durationSec: z.number(), voiceover: z.string(),
subtitle: z.string(), prompt: z.string(), refNote: z.string(), status: z.string(), modelTarget: z.string(),
firstFramePrompt: z.string(), firstFrameStatus: z.string(), reviewVerdict: z.string(), reviewNote: z.string(),
});
const projectRow = z.object({
id: z.number(), title: z.string(), idea: z.string(), scriptText: z.string(),
artDirection: z.string(), aspect: z.string(), isExample: z.boolean(),
researchProduct: z.string(), researchAudience: z.string(), researchPain: z.string(), researchAlternative: z.string(),
scriptApproved: z.boolean(), masterPrompt: z.string(), masterStatus: z.string(),
createdAt: z.string(), updatedAt: z.string(), shotCount: z.number(), totalDuration: z.number(),
});

function toShot(s: typeof schema.shots.$inferSelect) {
return { id: s.id, projectId: s.projectId, sortOrder: s.sortOrder, title: s.title, visual: s.visual, cameraMove: s.cameraMove, durationSec: s.durationSec, voiceover: s.voiceover, subtitle: s.subtitle, prompt: s.prompt, refNote: s.refNote, status: s.status as string, modelTarget: s.modelTarget, firstFramePrompt: s.firstFramePrompt, firstFrameStatus: s.firstFrameStatus, reviewVerdict: s.reviewVerdict, reviewNote: s.reviewNote};
}

const UGC_SOURCE_URL = "https://github.com/Frio99/muse-ugc-skills";
const UGC_TEMPLATES = [
{
key: "master", name: "定妆母图（模板）",
desc: "在反推提示词的基础上改定妆母图：直接替换原提示词里对应的句子，不是在末尾追加「请修改」。母图是全片人脸的唯一出发点。",
body: `【动作和道具】把描述手里拿着东西、正在做某事的句子，换成：
"<her/his> arms and hands stay relaxed below the lower edge of the frame so nothing covers the face, looking directly into the lens with a relaxed, mid-sentence conversational expression, lips slightly parted as if casually talking to a friend."

【穿搭】在描述人物的段落里加一句：
"<She/He> wears <一件和人设相符的日常衣服，写清颜色、材质、版型>."
例：She wears a simple pale cream ribbed cotton tank top sitting naturally across her collarbone.

【场景】把背景描述换成视频场景，保留原图的光线方向和一两样特色物件：
"Behind <her/him>, <保留的物件，比如 bright window light through white horizontal blinds>; <新场景的描述，比如 the soft-focus edge of a lived-in home kitchen corner with plain white cabinets and a small potted plant>."

【换脸】把五官描述改成另一组特征（换脸型、眉形、眼睛颜色、发色深浅），同时删掉任何会让人联想到原图本人的细节。生成时只用文字，不传参考图。

最后确认提示词结尾是：Final image in vertical 9:16 format.`,
},
{
key: "firstframe", name: "首帧（模板）",
desc: "每镜一张首帧，全部从定妆母图出发改图，不拿上一段视频的截帧续做。含 A-roll 首帧、动作后一张、B-roll 首帧三种。",
body: `【A-roll 首帧】参考图：第一张定妆母图，第二张产品图。
Edit the first reference image. Keep the same <woman/man>: identical face, eye color, eyebrows, skin texture, hair, and outfit. Change only: <这一段的动作和手里的东西>, <景别，比如 medium close-up from chest up>, <场景细节>. <如果有产品：She holds the product from the second reference image, exactly the same shape, colors, and un-mirrored packaging text, at a natural real-world size.> Candid iPhone front-camera photo, natural light, realistic skin texture, eyes open and looking at the lens, relaxed neutral expression. Only one hand visible; the other arm is out of frame holding the phone. No text, no captions, no watermark. Vertical 9:16.
例：Change only: she lifts an open, unbranded glass jar of sea moss gel at chest height, about 20 cm from her face, in the same sunlit kitchen with white blinds.

【动作的后一张】参考图：前一张首帧。
Edit the first reference image. Keep EVERYTHING identical: the same person, face, outfit, hand position, camera angle, lighting, and the exact same product size and proportions in the same hand. The only change: <动作完成后的状态>.
例：The only change: the top seal strip of the stick packet is now fully cut off, showing a clean open edge with the silver inner foil visible.

【B-roll 首帧】参考图按需：母图 / 产品图 / 已定稿的场景首帧。
Candid handheld smartphone photo, real UGC look. <画面内容和构图>. <如果有人物身体：Same outfit and body as the first reference image; head out of frame.> <如果有产品：The product from the reference image, exactly the same shape, colors, and un-mirrored text.> Same lighting and surfaces as <已定稿的场景>. Natural light, slight imperfections. No text, no watermark. Vertical 9:16.`,
},
{
key: "aroll", name: "口播 A-roll（模板）",
desc: "人物对着镜头说话的视频提示词：从首帧这一帧开始、动作与台词对位、产品锁定、Yapper 快语速、口音写明、只说引号里的话。",
body: `Vertical 9:16 candid iPhone front-camera selfie video starting exactly from the reference image <in the same 场景>. <动作：在说到哪句话时做什么，写具体>. <如果有产品：PRODUCT LOCK: The <产品外观，形状、颜色、包装文字> keeps the exact same size, colors, and crisp un-mirrored text the whole time, no morphing.> <She/He> talks fast, energetic rapid-fire Yapper delivery, zero pauses between sentences, lively natural expressions and conversational emphasis. <She/He> keeps <her/his> eyes on the lens, lips perfectly synced. <She/He> speaks with a natural <口音，比如 upbeat young California American> accent; <American, absolutely not British>. The video is about <N> seconds long. Say only the words in quotes. No music, no captions, no on-screen text, natural room ambience. <She/He> says, clearly and completely: "<这段台词原文>"

例（剪开冲饮条那段）：While speaking the first sentence, she cleanly closes the kitchen scissors to snip the top seal strip off the slim stick packet; the strip drops away naturally, then she lowers the scissors out of frame and holds up the open packet while gesturing with her free hand as she keeps talking.

语气可以换：不想要快语速的，把 Yapper 那句换成 calm, warm, natural conversational pace。`,
},
{
key: "broll", name: "补充 B-roll（模板）",
desc: "没有台词的补充画面：动作越简单越好、只做一次；有产品就加产品锁定；留自然环境声，不要配音和字幕。",
body: `Vertical 9:16 candid handheld smartphone B-roll footage starting exactly from the reference image. <固定机位还是轻微手持：Locked-off phone camera with very slight natural sway, no zoom.> <动作，越简单越好，只做一次>. <如果有产品：PRODUCT LOCK: The <产品外观，形状、颜色、包装文字> keeps the exact same size, colors, and crisp un-mirrored text the whole time, no morphing.> Natural human anatomy, no morphing. The video is about <N> seconds long. No speech, no music, no captions, no on-screen text, <自然的环境声，比如 subtle ice clink ambient sound>.

例：Her hand gently swirls the glass of iced golden drink so the ice cubes clink and shift in the sunlight, then lets go.`,
},
];

export const Actions = {
syncLibrary: defineAction({
description: "从 GitHub 仓库同步最新提示词库，新增或更新条目，缺标题的单条跳过不中断，并返回总数、新增数、成功数与跳过数。",
request: z.object({}),
response: z.object({ total: z.number(), added: z.number(), succeeded: z.number(), skipped: z.number(), syncedAt: z.string(), repoUrl: z.string()}),
async handler(ctx) {
const r = await doSync(ctx);
      await ensureSeed(ctx);
ctx.invalidateQueries();
return {...r, repoUrl: REPO_URL};
},
}),

getSyncStatus: defineAction({
description: "读取最近一次提示词库同步的结果（成功条数、跳过条数、总数与同步时间）。",
request: z.object({}),
response: z.object({ lastSync: syncLogRow.nullable()}),
async handler(ctx) {
const db = ctx.db<typeof schema>();
const rows = await db.select().from(schema.syncLogs).orderBy(desc(schema.syncLogs.id)).limit(1);
const r = rows[0];
return { lastSync: r? { syncedAt: r.syncedAt.toISOString(), total: r.total, added: r.added, succeeded: r.succeeded, skipped: r.skipped, note: r.note}: null};
},
}),

listPrompts: defineAction({
description: "按分类与关键词列出灵感提示词库条目，含作者、原帖链接、时长与画幅。",
request: z.object({
category: z.string().default("全部"),
query: z.string().default(""),
limit: z.number().int().min(1).max(300).default(300),
}),
response: z.object({
prompts: z.array(promptRow),
categories: z.array(z.object({ name: z.string(), count: z.number()})),
total: z.number(), authorCount: z.number(), lastSyncedAt: z.string().nullable(),
}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
let rows = await db.select().from(schema.libraryPrompts).orderBy(asc(schema.libraryPrompts.id));
if (rows.length === 0) {
try { await doSync(ctx); rows = await db.select().from(schema.libraryPrompts).orderBy(asc(schema.libraryPrompts.id));} catch { /* honest empty state */}
}
const catMap = new Map<string, number>();
const authors = new Set<string>();
let lastSynced: Date | null = null;
for (const r of rows) { catMap.set(r.category, (catMap.get(r.category)?? 0) + 1); authors.add(r.author); if (!lastSynced || r.syncedAt > lastSynced) lastSynced = r.syncedAt;}
const categories = [...catMap.entries()].map(([name, count]) => ({ name, count})).sort((a, b) => b.count - a.count);
let filtered = rows;
if (args.category!== "全部") filtered = filtered.filter((r) => r.category === args.category);
const q = args.query.trim().toLowerCase();
if (q) filtered = filtered.filter((r) => r.title.toLowerCase().includes(q) || r.promptText.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.id.toLowerCase().includes(q));
const total = filtered.length;
const prompts = filtered.slice(0, args.limit).map((r) => {
let also: string[] = [];
try { also = JSON.parse(r.alsoPostedBy) as string[];} catch { also = [];}
return { id: r.id, title: r.title, category: r.category, categoryEn: r.categoryEn, language: r.language, aspect: r.aspect, seconds: r.seconds, needsReference: r.needsReference === 1, author: r.author, authorUrl: r.authorUrl, videoUrl: r.videoUrl, posterUrl: r.posterUrl, date: r.date, url: r.url, alsoPostedBy: also, textStatus: r.textStatus, promptText: r.promptText, fullLengthChars: r.fullLengthChars, structure: r.structure, usageNote: r.usageNote, page: r.page};
});
return { prompts, categories, total, authorCount: authors.size, lastSyncedAt: lastSynced? lastSynced.toISOString(): null};
},
}),

listProjects: defineAction({
description: "列出全部策划项目，含镜头数与总时长。",
request: z.object({}),
response: z.object({ projects: z.array(projectRow)}),
async handler(ctx) {
await ensureSeed(ctx);
const db = ctx.db<typeof schema>();
const projs = await db.select().from(schema.projects).orderBy(desc(schema.projects.updatedAt));
const allShots = await db.select().from(schema.shots);
return { projects: projs.map((p) => {
const ss = allShots.filter((s) => s.projectId === p.id);
return { id: p.id, title: p.title, idea: p.idea, scriptText: p.scriptText, artDirection: p.artDirection, aspect: p.aspect, isExample: p.isExample === 1, researchProduct: p.researchProduct, researchAudience: p.researchAudience, researchPain: p.researchPain, researchAlternative: p.researchAlternative, scriptApproved: p.scriptApproved === 1, masterPrompt: p.masterPrompt, masterStatus: p.masterStatus, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(), shotCount: ss.length, totalDuration: ss.reduce((a, s) => a + s.durationSec, 0)};
})};
},
}),

createProject: defineAction({
description: "新建一个策划项目，只需标题与一句创意。",
request: z.object({ title: z.string().min(1), idea: z.string().min(1), aspect: z.string().default("9:16")}),
response: z.object({ id: z.number()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const now = new Date();
const r = await db.insert(schema.projects).values({ title: args.title, idea: args.idea, aspect: args.aspect, createdAt: now, updatedAt: now}).returning({ id: schema.projects.id});
const row = r[0]; if (!row) throw new Error("新建失败");
ctx.invalidateQueries();
return { id: row.id};
},
}),

updateProject: defineAction({
description: "更新项目的标题、创意、脚本或美术方向。",
request: z.object({ id: z.number(), title: z.string().optional(), idea: z.string().optional(), scriptText: z.string().optional(), artDirection: z.string().optional(), aspect: z.string().optional()}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
const set: Record<string, unknown> = { updatedAt: new Date()};
if (args.title!== undefined) set.title = args.title;
if (args.idea!== undefined) set.idea = args.idea;
if (args.scriptText!== undefined) set.scriptText = args.scriptText;
if (args.artDirection!== undefined) set.artDirection = args.artDirection;
if (args.aspect!== undefined) set.aspect = args.aspect;
await db.update(schema.projects).set(set).where(eq(schema.projects.id, args.id));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

deleteProject: defineAction({
description: "删除一个项目及其全部分镜。",
request: z.object({ id: z.number()}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
await db.delete(schema.projectAssets).where(eq(schema.projectAssets.projectId, args.id));
await db.delete(schema.reviewRules).where(eq(schema.reviewRules.projectId, args.id));
await db.delete(schema.reviewProgress).where(eq(schema.reviewProgress.projectId, args.id));
await db.delete(schema.shots).where(eq(schema.shots.projectId, args.id));
await db.delete(schema.projects).where(eq(schema.projects.id, args.id));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

generateStoryboard: defineAction({
description: "把一句创意用模型推进为脚本、美术方向与分镜，写入指定项目。",
request: z.object({ projectId: z.number()}),
response: z.object({ ok: z.literal(true), shotCount: z.number(), usedModel: z.boolean()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const projs = await db.select().from(schema.projects).where(eq(schema.projects.id, args.projectId));
const proj = projs[0]; if (!proj) throw new Error("项目不存在");
const genSchema = z.object({
scriptText: z.string(),
artDirection: z.string(),
shots: z.array(z.object({
title: z.string(), visual: z.string(), cameraMove: z.string(),
durationSec: z.number(), voiceover: z.string(), subtitle: z.string(),
prompt: z.string(), refNote: z.string(), modelTarget: z.string(),
})).min(3).max(8),
});
let usedModel = true;
let gen: z.infer<typeof genSchema>;
try {
gen = await ctx.inference.complete(
`你是一位短片导演兼分镜师。把下面这句创意发展成可直接用于 AI 视频生成的制作方案。画幅为 ${proj.aspect}。\n\n创意：${proj.idea}\n\n要求：scriptText 写四段（开场/发展/高潮/收尾）的简短脚本；artDirection 写光线、色彩、质感、人物造型一致性要求；shots 给 4-6 个镜头，每镜含：title 镜头名、visual 画面内容（具体、可拍）、cameraMove 镜头运动、durationSec 时长秒数（单镜 2-6 秒）、voiceover 配音台词（没有就空字符串）、subtitle 字幕（没有就空字符串）、prompt 可直接粘贴到视频模型的英文提示词（带画幅与质感词）、refNote 参考图说明、modelTarget 从 Muse Video / Veo / Kling / Sora / Wan / 混元 中选最合适的一个。全部中文填写说明字段，只有 prompt 用英文。`,
{ schema: genSchema}
);
} catch {
usedModel = false;
gen = {
scriptText: `围绕「${proj.idea}」建立场景与主角。\n主角行动推进，环境细节展开。\n情绪或动作达到顶点。\n画面收束，留下余味。`,
artDirection: "待导演细化：请补充光线、色彩与质感方向（模型生成暂不可用时给出的结构模板，可直接编辑）。",
shots: [
{ title: "建立镜头", visual: `呈现创意的核心场景：${proj.idea}`, cameraMove: "缓慢前推", durationSec: 4, voiceover: "", subtitle: "", prompt: `Establishing shot for: ${proj.idea}, cinematic, ${proj.aspect}`, refNote: "无参考图", modelTarget: "Muse Video"},
{ title: "主角行动", visual: "主角进入画面并开始核心动作", cameraMove: "跟拍", durationSec: 4, voiceover: "", subtitle: "", prompt: "Main character in action, tracking shot, cinematic natural light", refNote: "建议备人物参考图", modelTarget: "Muse Video"},
{ title: "高潮特写", visual: "关键瞬间特写，情绪拉满", cameraMove: "缓慢推近至特写", durationSec: 3, voiceover: "", subtitle: "", prompt: "Emotional close-up climax moment, shallow depth of field, film grain", refNote: "与上一镜共用参考图", modelTarget: "Kling"},
{ title: "收尾全景", visual: "拉远至全景，故事收束", cameraMove: "后拉升起", durationSec: 4, voiceover: "", subtitle: "", prompt: "Wide closing shot, camera pulls back and rises, golden light", refNote: "无参考图", modelTarget: "Muse Video"},
],
};
}
const now = new Date();
await db.update(schema.projects).set({ scriptText: gen.scriptText, artDirection: gen.artDirection, updatedAt: now}).where(eq(schema.projects.id, args.projectId));
await db.delete(schema.shots).where(eq(schema.shots.projectId, args.projectId));
const validModels = ["Muse Video", "Veo", "Kling", "Sora", "Wan", "混元"];
const stmts: BatchItem<"sqlite">[] = gen.shots.map((s, i) =>
db.insert(schema.shots).values({
projectId: args.projectId, sortOrder: i, title: s.title, visual: s.visual, cameraMove: s.cameraMove,
durationSec: Math.min(15, Math.max(1, s.durationSec)), voiceover: s.voiceover, subtitle: s.subtitle,
prompt: s.prompt, refNote: s.refNote, status: "待生成" as const,
modelTarget: validModels.includes(s.modelTarget)? s.modelTarget: "Muse Video",
createdAt: now, updatedAt: now,
})
);
const [f,...r] = stmts;
if (f) await db.batch([f,...r]);
ctx.invalidateQueries();
return { ok: true as const, shotCount: gen.shots.length, usedModel};
},
}),

listShots: defineAction({
description: "按顺序列出某项目的全部分镜。",
request: z.object({ projectId: z.number()}),
response: z.object({ shots: z.array(shotRow)}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const rows = await db.select().from(schema.shots).where(eq(schema.shots.projectId, args.projectId)).orderBy(asc(schema.shots.sortOrder), asc(schema.shots.id));
return { shots: rows.map(toShot)};
},
}),

createShot: defineAction({
description: "在项目末尾新增一镜空白分镜。",
request: z.object({ projectId: z.number()}),
response: z.object({ id: z.number()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const existing = await db.select().from(schema.shots).where(eq(schema.shots.projectId, args.projectId));
const now = new Date();
const r = await db.insert(schema.shots).values({ projectId: args.projectId, sortOrder: existing.length, title: `镜头 ${existing.length + 1}`, createdAt: now, updatedAt: now}).returning({ id: schema.shots.id});
const row = r[0]; if (!row) throw new Error("新增失败");
ctx.invalidateQueries();
return { id: row.id};
},
}),

updateShot: defineAction({
description: "编辑一镜的画面、镜头运动、时长、配音、字幕、提示词、状态或目标模型。",
request: z.object({
id: z.number(), title: z.string().optional(), visual: z.string().optional(), cameraMove: z.string().optional(),
durationSec: z.number().optional(), voiceover: z.string().optional(), subtitle: z.string().optional(),
prompt: z.string().optional(), refNote: z.string().optional(), status: z.string().optional(), modelTarget: z.string().optional(),
firstFramePrompt: z.string().optional(), firstFrameStatus: z.string().optional(), reviewVerdict: z.string().optional(), reviewNote: z.string().optional(),
}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
const set: Record<string, unknown> = { updatedAt: new Date()};
const fields = ["title", "visual", "cameraMove", "durationSec", "voiceover", "subtitle", "prompt", "refNote", "status", "modelTarget", "firstFramePrompt", "firstFrameStatus", "reviewVerdict", "reviewNote"] as const;
for (const f of fields) if (args[f]!== undefined) set[f] = args[f];
await db.update(schema.shots).set(set).where(eq(schema.shots.id, args.id));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

deleteShot: defineAction({
description: "删除一镜分镜。",
request: z.object({ id: z.number()}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
await db.delete(schema.modelRewrites).where(eq(schema.modelRewrites.shotId, args.id));
await db.delete(schema.shots).where(eq(schema.shots.id, args.id));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

reorderShots: defineAction({
description: "按给定的镜头 id 顺序重排分镜。",
request: z.object({ orderedIds: z.array(z.number())}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
if (args.orderedIds.length === 0) return { ok: true as const};
const stmts: BatchItem<"sqlite">[] = args.orderedIds.map((id, i) =>
db.update(schema.shots).set({ sortOrder: i, updatedAt: new Date()}).where(eq(schema.shots.id, id))
);
const [f,...r] = stmts;
if (f) await db.batch([f,...r]);
ctx.invalidateQueries();
return { ok: true as const};
},
}),

rewriteForModel: defineAction({
description: "把一镜的创意与原提示词改写成指定视频模型的提示词并保存。",
request: z.object({ shotId: z.number(), modelName: z.string()}),
response: z.object({ id: z.number(), rewrittenPrompt: z.string(), paramsNote: z.string()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const rows = await db.select().from(schema.shots).where(eq(schema.shots.id, args.shotId));
const shot = rows[0]; if (!shot) throw new Error("镜头不存在");
const outSchema = z.object({ rewrittenPrompt: z.string(), styleNotes: z.string()});
let rewritten = "";
let note = "参数待核实：本次未取得该模型的官方参数文档，时长、画幅与参考图用法请在执行前到模型官方页面核对。";
try {
const out = await ctx.inference.complete(
`把下面这镜视频的画面与原提示词，改写成适合「${args.modelName}」直接粘贴使用的提示词。保留画面核心信息，补齐镜头运动、光线、质感与负面约束的表达；只输出改写结果，不要解释各家参数规格（无可靠来源的参数不要编造）。\n\n画面：${shot.visual}\n镜头运动：${shot.cameraMove}\n时长：${shot.durationSec} 秒\n原提示词：${shot.prompt}`,
{ schema: outSchema}
);
rewritten = out.rewrittenPrompt;
if (out.styleNotes) note = `改写说明：${out.styleNotes}｜参数待核实：时长上限、画幅与参考图用法请在执行前到 ${args.modelName} 官方页面核对。`;
} catch {
rewritten = `${shot.prompt} | camera: ${shot.cameraMove}, duration ${shot.durationSec}s, cinematic quality, consistent character, no watermark, no distortion`;
note = "参数待核实：模型改写暂不可用，已用原提示词 + 镜头参数拼接，请人工检查后再执行；时长上限与画幅请到官方页面核对。";
}
const r = await db.insert(schema.modelRewrites).values({ shotId: args.shotId, modelName: args.modelName, rewrittenPrompt: rewritten, paramsNote: note}).returning({ id: schema.modelRewrites.id});
const row = r[0]; if (!row) throw new Error("保存失败");
await db.update(schema.shots).set({ modelTarget: args.modelName, updatedAt: new Date()}).where(eq(schema.shots.id, args.shotId));
ctx.invalidateQueries();
return { id: row.id, rewrittenPrompt: rewritten, paramsNote: note};
},
}),

listRewrites: defineAction({
description: "列出全部分镜的各模型改写结果。",
request: z.object({ projectId: z.number()}),
response: z.object({ rewrites: z.array(z.object({ id: z.number(), shotId: z.number(), shotTitle: z.string(), modelName: z.string(), rewrittenPrompt: z.string(), paramsNote: z.string(), createdAt: z.string()}))}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const shotsInProj = await db.select().from(schema.shots).where(eq(schema.shots.projectId, args.projectId));
const titleMap = new Map(shotsInProj.map((s) => [s.id, s.title]));
const all = await db.select().from(schema.modelRewrites).orderBy(desc(schema.modelRewrites.id));
return { rewrites: all.filter((r) => titleMap.has(r.shotId)).map((r) => ({ id: r.id, shotId: r.shotId, shotTitle: titleMap.get(r.shotId)?? "", modelName: r.modelName, rewrittenPrompt: r.rewrittenPrompt, paramsNote: r.paramsNote, createdAt: r.createdAt.toISOString()}))};
},
}),

updateUgcBrief: defineAction({
description: "保存项目的 UGC 调研（卖什么、卖给谁、痛点、替代品不满）、脚本确认状态与定妆母图提示词/状态。",
request: z.object({
projectId: z.number(),
researchProduct: z.string().optional(), researchAudience: z.string().optional(),
researchPain: z.string().optional(), researchAlternative: z.string().optional(),
scriptApproved: z.boolean().optional(), masterPrompt: z.string().optional(), masterStatus: z.string().optional(),
}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
const set: Record<string, unknown> = { updatedAt: new Date()};
if (args.researchProduct!== undefined) set.researchProduct = args.researchProduct;
if (args.researchAudience!== undefined) set.researchAudience = args.researchAudience;
if (args.researchPain!== undefined) set.researchPain = args.researchPain;
if (args.researchAlternative!== undefined) set.researchAlternative = args.researchAlternative;
if (args.scriptApproved!== undefined) set.scriptApproved = args.scriptApproved? 1: 0;
if (args.masterPrompt!== undefined) set.masterPrompt = args.masterPrompt;
if (args.masterStatus!== undefined) set.masterStatus = args.masterStatus;
await db.update(schema.projects).set(set).where(eq(schema.projects.id, args.projectId));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

reverseMasterPrompt: defineAction({
description: "把用户上传的真人参考图反推成 350–450 词的英文定妆母图提示词（照片/人物/动作/拍摄/环境，禁用主观形容词），存入项目并置为待确认。",
request: z.object({ projectId: z.number(), dataBase64: z.string().min(1), mimeType: z.string()}),
response: z.object({ prompt: z.string(), wordCount: z.number()}),
async handler(ctx, args) {
if (args.mimeType!== "image/jpeg" && args.mimeType!== "image/png") throw new Error("参考图只支持 JPG 或 PNG");
const outSchema = z.object({ prompt: z.string()});
const out = await ctx.inference.complete(
`Reverse-engineer the uploaded reference photo into a single English image-generation prompt that could recreate this exact photo: the same person, the same look, the same phone-photo feel, the same room. This is a restoration task — accuracy over creativity.

Rules:
- Write 350 to 450 English words, in natural paragraphs, no title, no list, no notes — only the prompt itself.
- Order: (1) the photo as a whole and its framing, (2) the person — face shape and feature proportions, eyes and eyebrows, nose, lips, expression, freckles/moles/natural asymmetry; hair colour and roots, parting, texture, how strands fall; build and clothing (cut, neckline, fabric, fit), accessories and their exact positions; skin texture and makeup, (3) pose and action — head angle, gaze direction, hand positions, contact with props/furniture, (4) camera and environment — camera height, distance and angle, front-camera selfie / mirror selfie / handheld feel, composition and crop, background layout and main objects, light direction, contrast, shadow softness, colour temperature, and the small imperfections that make it look real (flyaway hair, slight blur, fabric wrinkles, clutter).
- Describe only what is visible, in concrete positive terms. Do NOT guess camera model, exact age, identity, ethnicity, unreadable text, covered clothing, or anything outside the frame. Keep asymmetry and real proportions; do not beautify.
- Forbidden subjective words: beautiful, perfect, stunning, gorgeous, flawless, attractive, pretty, lovely, amazing, ideal. Do not use any of them.
- Compose for vertical 9:16, keeping the subject's size and distance from the camera as in the original.
- End with the exact sentence: Final image in vertical 9:16 format.`,
{ schema: outSchema, images: [{ dataBase64: args.dataBase64, mimeType: args.mimeType as "image/jpeg" | "image/png", caption: "真人参考图（定妆母图反推用）"}]}
);
const prompt = out.prompt.trim();
const wordCount = prompt.split(/\s+/).filter(Boolean).length;
const db = ctx.db<typeof schema>();
await db.update(schema.projects).set({ masterPrompt: prompt, masterStatus: "待确认", updatedAt: new Date()}).where(eq(schema.projects.id, args.projectId));
ctx.invalidateQueries();
return { prompt, wordCount};
},
}),

uploadAsset: defineAction({
description: "上传一张项目图片（真人参考图、定妆母图候选、首帧、产品图、审片抽帧或三图对比图），存为自有文件并返回记录。",
request: z.object({
projectId: z.number(), shotId: z.number().nullable().default(null),
kind: z.enum(["ref", "master", "firstframe", "product", "frame", "compare"]),
dataBase64: z.string().min(1), mimeType: z.string(),
}),
response: z.object({ id: z.number(), url: z.string()}),
async handler(ctx, args) {
if (!args.mimeType.startsWith("image/")) throw new Error("只能上传图片文件");
const bytes = Buffer.from(args.dataBase64, "base64");
const ext = args.mimeType === "image/png"? "png": args.mimeType === "image/webp"? "webp": "jpg";
const key = `ugc/${args.projectId}/${args.kind}${args.shotId? `-${args.shotId}`: ""}-${Date.now()}.${ext}`;
await ctx.blobs.put(key, bytes, { contentType: args.mimeType});
const db = ctx.db<typeof schema>();
const r = await db.insert(schema.projectAssets).values({ projectId: args.projectId, shotId: args.shotId, kind: args.kind, blobKey: key}).returning({ id: schema.projectAssets.id});
const row = r[0]; if (!row) throw new Error("上传失败");
const url = await ctx.blobs.getUrl(key);
ctx.invalidateQueries();
return { id: row.id, url};
},
}),

listAssets: defineAction({
description: "列出某项目的全部图片素材（参考图、母图候选、首帧、产品图、抽帧、三图对比图），含可显示的地址与选中状态。",
request: z.object({ projectId: z.number()}),
response: z.object({ assets: z.array(z.object({ id: z.number(), shotId: z.number().nullable(), kind: z.string(), url: z.string(), selected: z.boolean(), createdAt: z.string()}))}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const rows = await db.select().from(schema.projectAssets).where(eq(schema.projectAssets.projectId, args.projectId)).orderBy(asc(schema.projectAssets.id));
const assets = await Promise.all(rows.map(async (a) => ({ id: a.id, shotId: a.shotId, kind: a.kind, url: await ctx.blobs.getUrl(a.blobKey), selected: a.selected === 1, createdAt: a.createdAt.toISOString()})));
return { assets};
},
}),

selectAsset: defineAction({
description: "在同组图片里选定一张（如选定最真的一张定妆母图、或某镜采用的首帧）。",
request: z.object({ id: z.number()}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
const rows = await db.select().from(schema.projectAssets).where(eq(schema.projectAssets.id, args.id));
const a = rows[0]; if (!a) throw new Error("图片不存在");
const all = await db.select().from(schema.projectAssets).where(eq(schema.projectAssets.projectId, a.projectId));
const group = all.filter((x) => x.kind === a.kind && (x.shotId?? 0) === (a.shotId?? 0));
const stmts: BatchItem<"sqlite">[] = group.map((x) => db.update(schema.projectAssets).set({ selected: x.id === a.id? 1: 0}).where(eq(schema.projectAssets.id, x.id)));
const [f,...r] = stmts;
if (f) await db.batch([f,...r]);
ctx.invalidateQueries();
return { ok: true as const};
},
}),

deleteAsset: defineAction({
description: "删除一张项目图片素材记录。",
request: z.object({ id: z.number()}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
await db.delete(schema.projectAssets).where(eq(schema.projectAssets.id, args.id));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

generateFirstFramePrompt: defineAction({
description: "按 UGC 首帧模板，为一镜从项目定妆母图出发写英文首帧提示词并存入该镜，状态置为待确认。",
request: z.object({ shotId: z.number()}),
response: z.object({ prompt: z.string(), usedModel: z.boolean()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const srows = await db.select().from(schema.shots).where(eq(schema.shots.id, args.shotId));
const shot = srows[0]; if (!shot) throw new Error("镜头不存在");
const prows = await db.select().from(schema.projects).where(eq(schema.projects.id, shot.projectId));
const proj = prows[0];
const master = proj?.masterPrompt?? "";
const outSchema = z.object({ prompt: z.string()});
let usedModel = true;
let prompt = "";
try {
const out = await ctx.inference.complete(
`Write ONE English first-frame image prompt for a UGC video shot, following this template exactly in spirit:

"Edit the first reference image. Keep the same person: identical face, eye color, eyebrows, skin texture, hair, and outfit. Change only: <this shot's action and what is in the hands>, <shot size>, <scene details>. Candid iPhone front-camera photo, natural light, realistic skin texture, eyes open and looking at the lens, relaxed neutral expression. No text, no captions, no watermark. Vertical 9:16."

If the shot has no on-camera person (pure product/scene B-roll), use instead: "Candid handheld smartphone photo, real UGC look. <content and composition>. Same lighting and surfaces as the master scene. Natural light, slight imperfections. No text, no watermark. Vertical 9:16."

Character master prompt (the first reference image is generated from this; keep the person consistent with it):
${master || "(no master prompt yet — describe a consistent everyday person based on the shot)"}

This shot:
- Title: ${shot.title}
- Visual: ${shot.visual}
- Camera: ${shot.cameraMove}
- Voiceover line (context only): ${shot.voiceover || "none"}
- Aspect: ${proj?.aspect?? "9:16"} (if the project aspect is not 9:16, end with that aspect instead)

Output only the prompt itself. Do not use subjective words like beautiful or perfect.`,
{ schema: outSchema}
);
prompt = out.prompt.trim();
} catch {
usedModel = false;
prompt = master
? `Edit the first reference image. Keep the same person: identical face, eye color, eyebrows, skin texture, hair, and outfit. Change only: ${shot.visual}; camera: ${shot.cameraMove}. Candid iPhone front-camera photo, natural light, realistic skin texture, eyes open and looking at the lens, relaxed neutral expression. No text, no captions, no watermark. Vertical 9:16.`
: `Candid handheld smartphone photo, real UGC look. ${shot.visual}. Camera: ${shot.cameraMove}. Natural light, slight imperfections. No text, no watermark. Vertical 9:16.`;
}
await db.update(schema.shots).set({ firstFramePrompt: prompt, firstFrameStatus: "待确认", updatedAt: new Date()}).where(eq(schema.shots.id, args.shotId));
ctx.invalidateQueries();
return { prompt, usedModel};
},
}),

addReviewRule: defineAction({
description: "把用户的一条审片意见记成一条可检查的规则（记规则的同时，该步的连续无问题计数清零、回到人工确认）。",
request: z.object({ projectId: z.number(), step: z.string().min(1), ruleText: z.string().min(1), sourceLabel: z.string().default("")}),
response: z.object({ id: z.number()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const r = await db.insert(schema.reviewRules).values({ projectId: args.projectId, step: args.step, ruleText: args.ruleText, sourceLabel: args.sourceLabel}).returning({ id: schema.reviewRules.id});
const row = r[0]; if (!row) throw new Error("记录失败");
const prog = await db.select().from(schema.reviewProgress).where(eq(schema.reviewProgress.projectId, args.projectId));
const mine = prog.find((p) => p.step === args.step);
if (mine) await db.update(schema.reviewProgress).set({ cleanStreak: 0, delegated: 0, updatedAt: new Date()}).where(eq(schema.reviewProgress.id, mine.id));
else await db.insert(schema.reviewProgress).values({ projectId: args.projectId, step: args.step, cleanStreak: 0, delegated: 0});
ctx.invalidateQueries();
return { id: row.id};
},
}),

deleteReviewRule: defineAction({
description: "删除一条审片规则。",
request: z.object({ id: z.number()}),
response: z.object({ ok: z.literal(true)}),
async handler(ctx, args): Promise<z.infer<typeof doneRes>> {
const db = ctx.db<typeof schema>();
await db.delete(schema.reviewRules).where(eq(schema.reviewRules.id, args.id));
ctx.invalidateQueries();
return { ok: true as const};
},
}),

recordCleanReview: defineAction({
description: "记录某一步本条片子审片没有挑出新问题：连续计数 +1；连续 2 条无新问题后该步转为自动审片。",
request: z.object({ projectId: z.number(), step: z.string().min(1)}),
response: z.object({ cleanStreak: z.number(), delegated: z.boolean()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const prog = await db.select().from(schema.reviewProgress).where(eq(schema.reviewProgress.projectId, args.projectId));
const mine = prog.find((p) => p.step === args.step);
let streak = 1;
if (mine) {
streak = mine.cleanStreak + 1;
await db.update(schema.reviewProgress).set({ cleanStreak: streak, delegated: streak >= 2? 1: mine.delegated, updatedAt: new Date()}).where(eq(schema.reviewProgress.id, mine.id));
} else {
await db.insert(schema.reviewProgress).values({ projectId: args.projectId, step: args.step, cleanStreak: 1, delegated: 0});
}
ctx.invalidateQueries();
return { cleanStreak: streak, delegated: streak >= 2};
},
}),

getReviewState: defineAction({
description: "读取某项目的审片规则与各步校准进度（连续无问题条数、是否已交给自动审片）。",
request: z.object({ projectId: z.number()}),
response: z.object({
rules: z.array(z.object({ id: z.number(), step: z.string(), ruleText: z.string(), sourceLabel: z.string(), createdAt: z.string()})),
progress: z.array(z.object({ step: z.string(), cleanStreak: z.number(), delegated: z.boolean()})),
}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const rules = await db.select().from(schema.reviewRules).where(eq(schema.reviewRules.projectId, args.projectId)).orderBy(asc(schema.reviewRules.id));
const prog = await db.select().from(schema.reviewProgress).where(eq(schema.reviewProgress.projectId, args.projectId));
return {
rules: rules.map((r) => ({ id: r.id, step: r.step, ruleText: r.ruleText, sourceLabel: r.sourceLabel, createdAt: r.createdAt.toISOString()})),
progress: prog.map((p) => ({ step: p.step, cleanStreak: p.cleanStreak, delegated: p.delegated === 1})),
};
},
}),

listUgcTemplates: defineAction({
description: "列出 UGC 模板分类的 4 类英文模板（定妆母图、首帧、口播 A-roll、补充 B-roll）与口播写法说明，来源 Frio99/muse-ugc-skills（MIT）。",
request: z.object({}),
response: z.object({
sourceUrl: z.string(), license: z.string(),
templates: z.array(z.object({ key: z.string(), name: z.string(), desc: z.string(), body: z.string()})),
voiceNote: z.string(),
}),
async handler() {
return {
sourceUrl: UGC_SOURCE_URL, license: "MIT",
templates: UGC_TEMPLATES,
voiceNote: "口播写法（Yapper 风格）：按美式口语写，快语速、连珠炮、句与句之间不停顿，表情和语气自然随意，不要生硬的固定动作；眼睛看镜头、嘴型对上台词。语速按每秒约 20 个字符（含空格）估算：Muse 单段视频最长约 10 秒，所以每段台词控制在约 200 个字符以内，还要给开头动作留一点时间，超了就删词或拆成两段。第一句就进正题，前两秒要有钩子，不要「Hi guys」这类开场。不想要快语速时，把模板里的 Yapper 那句换成 calm, warm, natural conversational pace。",
};
},
}),

exportMarkdown: defineAction({
description: "导出指定项目的策划稿 Markdown（脚本、美术方向与全部分镜）。",
request: z.object({ projectId: z.number(), kind: z.enum(["storyboard", "cliplist", "tasksheet", "comfy"])}),
response: z.object({ markdown: z.string(), filename: z.string()}),
async handler(ctx, args) {
const db = ctx.db<typeof schema>();
const projs = await db.select().from(schema.projects).where(eq(schema.projects.id, args.projectId));
const proj = projs[0]; if (!proj) throw new Error("项目不存在");
const rows = await db.select().from(schema.shots).where(eq(schema.shots.projectId, args.projectId)).orderBy(asc(schema.shots.sortOrder), asc(schema.shots.id));
const rewrites = await db.select().from(schema.modelRewrites);
const rules = await db.select().from(schema.reviewRules).where(eq(schema.reviewRules.projectId, args.projectId)).orderBy(asc(schema.reviewRules.id));
const total = rows.reduce((a, s) => a + s.durationSec, 0);
const entryOf = (s: typeof schema.shots.$inferSelect) => s.modelTarget === "Muse Video"? "Muse 应用 / apimodels.app 的 Muse Video API": `${s.modelTarget} 官方生成入口`;
let md = "";
let filename = "";
if (args.kind === "storyboard") {
filename = `${proj.title}-分镜策划.md`;
md = `# ${proj.title}\n\n- 创意：${proj.idea}\n- 画幅：${proj.aspect}\n- 镜头数：${rows.length}｜总时长：${total} 秒\n\n## 脚本\n\n${proj.scriptText || "（待补充）"}\n\n## 美术方向\n\n${proj.artDirection || "（待补充）"}\n\n## 分镜\n\n` +
rows.map((s, i) => `### 镜头 ${i + 1} · ${s.title}（${s.durationSec} 秒）\n\n- 画面：${s.visual}\n- 镜头运动：${s.cameraMove}\n- 配音：${s.voiceover || "无"}\n- 字幕：${s.subtitle || "无"}\n- 参考图：${s.refNote || "无"}\n- 执行入口：${entryOf(s)}\n- 状态：${s.status}\n\n提示词：\n\n\`\`\`\n${s.prompt}\n\`\`\`\n`).join("\n");
} else if (args.kind === "cliplist") {
filename = `${proj.title}-片段清单.md`;
md = `# 片段清单 · ${proj.title}\n\n画幅 ${proj.aspect}｜共 ${rows.length} 段｜总时长 ${total} 秒\n\n| 顺序 | 片段 | 时长 | 镜头运动 | 目标模型 | 状态 |\n| --- | --- | --- | --- | --- | --- |\n` +
rows.map((s, i) => `| ${i + 1} | ${s.title} | ${s.durationSec}s | ${s.cameraMove} | ${s.modelTarget} | ${s.status} |`).join("\n") +
"\n\n" + rows.map((s, i) => `## 片段 ${i + 1} · ${s.title}\n\n- 参考图：${s.refNote || "无"}\n- 提示词：${s.prompt}\n`).join("\n");
} else if (args.kind === "tasksheet") {
filename = `${proj.title}-制作任务单.md`;
md = `# 制作任务单 · ${proj.title}\n\n- 创意：${proj.idea}\n- 画幅：${proj.aspect}｜镜头：${rows.length}｜总时长：${total} 秒\n- 说明：视频片段不在本空间内生成，每镜到对应执行入口执行后回填状态。\n\n## UGC 前置（调研 → 母图 → 首帧）\n\n- 卖什么：${proj.researchProduct || "（未填）"}\n- 卖给谁：${proj.researchAudience || "（未填）"}\n- 受众痛点：${proj.researchPain || "（未填）"}\n- 替代品与不满：${proj.researchAlternative || "（未填）"}\n- 台词脚本已确认：${proj.scriptApproved === 1 ? "是" : "否"}\n- 定妆母图状态：${proj.masterStatus}（全片人脸只从选定的母图出发；母图与每镜首帧都经确认后才生成视频）\n\n定妆母图提示词：\n\n\`\`\`\n${proj.masterPrompt || "（尚未反推）"}\n\`\`\`\n\n## 审片规则（跟母图比，不只跟上一帧比）\n\n${rules.length ? rules.map((r) => `- [${r.step}] ${r.ruleText}${r.sourceLabel ? `（来自：${r.sourceLabel}）` : ""}`).join("\n") : "（暂无规则；在成片区审片时逐条记录）"}\n\n## 字幕汇总\n\n${rows.filter((s) => s.subtitle).map((s, i) => `- 镜头「${s.title}」：${s.subtitle}`).join("\n") || "（暂无字幕）"}\n\n## 逐镜任务\n\n` +
rows.map((s, i) => {
const rw = rewrites.filter((r) => r.shotId === s.id);
return `### 任务 ${i + 1} · ${s.title}\n\n- 画面：${s.visual}\n- 镜头运动：${s.cameraMove}｜时长：${s.durationSec} 秒\n- 配音：${s.voiceover || "无"}｜字幕：${s.subtitle || "无"}\n- 关键帧/参考图：${s.refNote || "待准备"}\n- 首帧状态：${s.firstFrameStatus}${s.firstFramePrompt ? `\n- 首帧提示词：${s.firstFramePrompt}` : ""}\n- 执行入口：${entryOf(s)}\n- 当前状态：${s.status}\n- 基础提示词：${s.prompt}\n${rw.length? rw.map((r) => `- ${r.modelName} 版提示词：${r.rewrittenPrompt}（${r.paramsNote}）`).join("\n"): "- 模型改写：尚未在导演台生成"}\n`;
}).join("\n");
} else {
filename = `${proj.title}-ComfyUI任务清单.md`;
md = `# ComfyUI 准备任务清单 · ${proj.title}\n\n> 用途：在 ComfyUI 中逐镜准备关键帧与图生视频任务时对照执行；参数以本地工作流为准，本清单不预设未经核实的节点参数。\n\n## 通用准备\n\n- [] 画幅统一为 ${proj.aspect}，逐镜核对输出尺寸（待核实：按本地工作流设置）\n- [] 人物参考图/关键帧按镜头 refNote 备齐并编号\n- [] 字幕文本单独成表，合成阶段统一烧录\n\n## 逐镜清单\n\n` +
rows.map((s, i) => `### ${i + 1}. ${s.title}\n\n- [] 关键帧：${s.refNote || "由提示词文生图得到首帧"}\n- [] 提示词：${s.prompt}\n- [] 镜头运动目标：${s.cameraMove}｜目标时长：${s.durationSec} 秒（帧数按工作流帧率换算，待核实）\n- [] 输出命名：shot_${String(i + 1).padStart(2, "0")}_${s.title}\n`).join("\n");
}
return { markdown: md, filename};
},
}),
} satisfies ActionsModule;
