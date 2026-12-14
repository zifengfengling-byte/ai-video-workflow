import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import type { Actions } from "../../server/src/actions";
import { api, type ApiResponse } from "./api";
import { fileToBase64 } from "@hatch/space-sdk/client";

const FIELDS = actionFields<typeof Actions>();

type Project = ApiResponse<typeof api, "listProjects">["projects"][number];
type Shot = ApiResponse<typeof api, "listShots">["shots"][number];
type LibPrompt = ApiResponse<typeof api, "listPrompts">["prompts"][number];
type Rewrite = ApiResponse<typeof api, "listRewrites">["rewrites"][number];
type Asset = ApiResponse<typeof api, "listAssets">["assets"][number];
type AssetKind = "ref" | "master" | "firstframe" | "product" | "frame" | "compare";
const REVIEW_STEPS = ["台词脚本", "定妆母图", "分镜", "首帧", "视频生成", "剪辑"];

function ImageUploadButton({ label, onFile, disabled }: { label: string; onFile: (f: File) => void; disabled?: boolean }) {
  return (
    <label className={`${btn} inline-block ${disabled ? "pointer-events-none opacity-50" : "cursor-pointer"}`}>{label}
      <input type="file" accept="image/*" className="hidden" aria-label={label} disabled={disabled}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />
    </label>
  );
}

function useAssetUpload(projectId: number, onToast: (m: string) => void) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (vars: { file: File; kind: AssetKind; shotId?: number | null }) => {
      const { dataBase64, mimeType } = await fileToBase64(vars.file);
      return api.uploadAsset({ projectId, shotId: vars.shotId ?? null, kind: vars.kind, dataBase64, mimeType });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", projectId] }); onToast("图片已上传"); },
    onError: (e) => onToast(e.message || "上传失败，请重试"),
  });
}

const MODELS = ["Muse Video", "Veo", "Kling", "Sora", "Wan", "混元"];
const ZONES = [
  { key: "library", label: "灵感与提示词库" },
  { key: "planner", label: "策划台" },
  { key: "canvas", label: "节点画布" },
  { key: "director", label: "批量与导演台" },
  { key: "finale", label: "成片区" },
] as const;
type ZoneKey = (typeof ZONES)[number]["key"];

async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    document.body.removeChild(ta); return ok;
  }
}
/* 把抽帧、定妆母图、产品图三张图真正拼成一张带标签的对比图（PNG）。
   三张图都是本空间自有 blob 地址（同源），canvas 导出不会被跨域污染。 */
async function composeCompareImage(items: { label: string; url: string }[], heading: string): Promise<{ dataBase64: string; mimeType: string }> {
  const load = (url: string) => new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("有一张图加载失败，没能拼成对比图，请重试"));
    img.src = url;
  });
  const imgs = await Promise.all(items.map((it) => load(it.url)));
  const cellW = 360, cellH = 480, labelH = 42, headH = 58, pad = 16, gap = 12;
  const width = pad * 2 + cellW * items.length + gap * (items.length - 1);
  const height = pad * 2 + headH + cellH + labelH;
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  const g = canvas.getContext("2d");
  if (!g) throw new Error("当前浏览器不支持拼图");
  g.fillStyle = "#ffffff"; g.fillRect(0, 0, width, height);
  g.fillStyle = "#1c1917"; g.font = "600 26px sans-serif"; g.textBaseline = "middle"; g.textAlign = "left";
  const title = heading.length > 36 ? heading.slice(0, 36) + "…" : heading;
  g.fillText(title, pad, pad + headH / 2);
  items.forEach((it, idx) => {
    const img = imgs[idx];
    if (!img) return;
    const x = pad + idx * (cellW + gap);
    const y = pad + headH;
    const scale = Math.max(cellW / img.naturalWidth, cellH / img.naturalHeight);
    const sw = cellW / scale, sh = cellH / scale;
    const sx = (img.naturalWidth - sw) / 2, sy = (img.naturalHeight - sh) / 2;
    g.drawImage(img, sx, sy, sw, sh, x, y, cellW, cellH);
    g.fillStyle = "#f4f1ec"; g.fillRect(x, y + cellH, cellW, labelH);
    g.fillStyle = "#1c1917"; g.font = "500 22px sans-serif"; g.textAlign = "center";
    g.fillText(it.label, x + cellW / 2, y + cellH + labelH / 2);
    g.textAlign = "left";
  });
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("对比图导出失败，请重试");
  return fileToBase64(new File([blob], "compare.png", { type: "image/png" }));
}
function downloadText(filename: string, text: string) {
  const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function statusColor(s: string) {
  if (s === "已完成") return "var(--teal)";
  if (s === "生成中") return "var(--accent)";
  if (s === "待核实") return "#dc2626";
  return "var(--dim)";
}

const card = "rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]";
const btn = "rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm text-[var(--text)] active:opacity-70";
const btnAccent = "rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white active:opacity-80";
const inputCls = "w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)]";
const labelCls = "block text-xs font-medium text-[var(--dim)] mb-1";

export function App() {
  const [zone, setZone] = useState<ZoneKey>("planner");
  const [projectId, setProjectId] = useState<number | null>(null);
  const [toast, setToast] = useState("");

  const projectsQ = useQuery({ queryKey: ["projects"], queryFn: () => api.listProjects({}) });
  const projects = projectsQ.data?.projects ?? [];
  useEffect(() => {
    if (projectId == null && projects.length > 0) setProjectId(projects[0]!.id);
  }, [projects, projectId]);
  const project = projects.find((p) => p.id === projectId) ?? null;

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(""), 2600); };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 pt-safe backdrop-blur">
        <div className="mx-auto max-w-6xl px-3">
          <nav aria-label="工作区切换" className="flex flex-wrap gap-1 py-2">
            {ZONES.map((z, i) => (
              <button key={z.key} onClick={() => setZone(z.key)} aria-pressed={zone === z.key}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm ${zone === z.key ? "bg-[var(--accent)] font-semibold text-white" : "text-[var(--dim)]"}`}>
                <span className="font-mono2 mr-1 text-xs opacity-70">{i + 1}</span>{z.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-3 pb-16 pt-4">
        {zone !== "library" && (
          <ProjectBar projects={projects} projectId={projectId} onSelect={setProjectId} loading={projectsQ.isPending} onToast={showToast} />
        )}
        {zone === "library" && <LibraryZone onToast={showToast} onProjectCreated={(id) => { setProjectId(id); setZone("planner"); }} />}
        {zone === "planner" && <PlannerZone project={project} onToast={showToast} />}
        {zone === "canvas" && <CanvasZone project={project} onToast={showToast} />}
        {zone === "director" && <DirectorZone project={project} onToast={showToast} />}
        {zone === "finale" && <FinaleZone project={project} onToast={showToast} />}
      </main>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-full bg-[var(--text)] px-4 py-2 text-sm text-[var(--bg)] shadow-lg">{toast}</div>
      )}
    </div>
  );
}

/* ---------------- 项目选择条 ---------------- */
function ProjectBar({ projects, projectId, onSelect, loading, onToast }: { projects: Project[]; projectId: number | null; onSelect: (id: number) => void; loading: boolean; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState("");
  const [idea, setIdea] = useState("");
  const [titleError, setTitleError] = useState("");
  const [ideaError, setIdeaError] = useState("");
  const [aspect, setAspect] = useState("9:16");
  const createM = useMutation({
    mutationFn: () => api.createProject({ title: title.trim(), idea: idea.trim(), aspect }),
    onSuccess: (r) => { qc.invalidateQueries(); onSelect(r.id); setCreating(false); setTitle(""); setIdea(""); setTitleError(""); setIdeaError(""); onToast("项目已新建，去策划台生成分镜"); },
    onError: (e) => onToast(e.message || "创建失败，请重试"),
  });
  const submitCreate = () => {
    let ok = true;
    if (!title.trim()) { setTitleError("请先填写项目标题"); ok = false; } else setTitleError("");
    if (!idea.trim()) { setIdeaError("请先用一句话写下创意"); ok = false; } else setIdeaError("");
    if (ok) createM.mutate();
  };
  const delM = useMutation({
    mutationFn: (id: number) => api.deleteProject({ id }),
    onSuccess: () => { qc.invalidateQueries(); onToast("项目已删除"); },
  });
  const current = projects.find((p) => p.id === projectId);
  return (
    <section aria-label="当前项目" className={`${card} mb-4 p-3`}>
      <div className="flex flex-wrap items-center gap-2">
        <label className="text-sm font-medium" htmlFor="project-select">当前项目</label>
        <select id="project-select" aria-label="选择项目" value={projectId ?? ""} onChange={(e) => onSelect(Number(e.target.value))}
          className="min-h-9 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-sm sm:max-w-xs">
          {loading && <option value="">加载中…</option>}
          {projects.map((p) => <option key={p.id} value={p.id}>{p.title}{p.isExample ? "（示例）" : ""} · {p.shotCount} 镜</option>)}
        </select>
        <button className={btnAccent} onClick={() => setCreating(!creating)}>＋ 新建项目</button>
        {current && !current.isExample && (
          <button className={btn} aria-label="删除当前项目" onClick={() => { if (window.confirm(`删除项目「${current.title}」及其分镜？`)) delM.mutate(current.id); }}>删除</button>
        )}
      </div>
      {current && <p className="mt-2 text-sm text-[var(--dim)]">创意：{current.idea}｜画幅 {current.aspect}｜{current.shotCount} 镜 · 共 {current.totalDuration} 秒</p>}
      {creating && (
        <div className="mt-3 grid gap-2 border-t border-[var(--border)] pt-3">
          <div><label className={labelCls} htmlFor="np-title">项目标题</label><input id="np-title" {...FIELDS.createProject.title} className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="例如：雨夜便利店的一分钟" />{titleError && <p className="mt-1 text-xs text-[#b91c1c]">{titleError}</p>}</div>
          <div><label className={labelCls} htmlFor="np-idea">一句创意</label><textarea id="np-idea" {...FIELDS.createProject.idea} className={inputCls} rows={2} value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="用一句话说清：谁、在哪、做什么、什么情绪" />{ideaError && <p className="mt-1 text-xs text-[#b91c1c]">{ideaError}</p>}</div>
          <div className="flex items-center gap-2">
            <label className={labelCls} htmlFor="np-aspect">画幅</label>
            <select id="np-aspect" aria-label="画幅" value={aspect} onChange={(e) => setAspect(e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-sm">
              <option>9:16</option><option>16:9</option><option>1:1</option><option>4:3</option><option>3:4</option>
            </select>
            <button className={btnAccent} disabled={createM.isPending} onClick={submitCreate}>{createM.isPending ? "创建中…" : "创建并开始策划"}</button>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- 1. 灵感与提示词库 ---------------- */
const TEMPLATE_GROUPS = [
  {
    name: "镜头简报模板",
    desc: "来自仓库最常见的参考图模板写法：一张拼图参考图（左侧人物大头照、右侧服装三视图）+ 正文分段写死一致性。",
    items: [
      { t: "参考图模板十段式", b: "人物 / 道具 / 场景 / 光线 / 机位 / 分镜 / 风格 / 音频 / 参数 / 负面提示词。分镜按 0.3 秒一步写身体动作，切镜点对准音乐重拍。适合多镜头卡点类（仓库 31 条）。" },
      { t: "男友 POV 简报", b: "竖屏 9:16、10 秒一镜到底；镜头就是男友的眼睛，男友不入镜、最多露手或前臂；动作按 0–2 / 2–5 / 5–8 / 8–10 秒分段，配一句台词（仓库 39 条）。" },
      { t: "英文长片 Format Lock", b: "开头 Format lock 锁定画幅与源分辨率；Master 块把人物与服装一字不改写死、每段重复带上；再按 Clip 分段写镜头，每段附 Avoid 清单。最长 6 段、约 1 分钟。" },
      { t: "一句话指令", b: "只说想要什么、分镜交给 Muse 自己写（如「把这条推文的图片作参考图生成视频」）。这类只能在 Muse 应用内用，视频 API 做不到。" },
    ],
  },
  {
    name: "镜头运动模板",
    desc: "写分镜时直接套用的机位与运动措辞，仓库提示词中反复出现的真实写法。",
    items: [
      { t: "卡点甩镜转场", b: "手机甩镜转场，时机严格按秒执行；转场前后人物与参考图保持一致（见 MV002 等）。" },
      { t: "超低角度广角仰拍", b: "镜头贴地逐渐逼近脸部，适合开场建立人物气场（见 MV003 镜头 1）。" },
      { t: "一镜到底手持", b: "全程不切镜，手持轻晃 + 对焦呼吸，刻意保留手机拍摄的真实感。" },
      { t: "缓推 / 后拉收尾", b: "开场缓推建立场景，收尾后拉升起至全景，是剧情类最稳妥的首尾组合。" },
    ],
  },
  {
    name: "视听模板",
    desc: "声音与质感的成套写法：节奏锁、音频段与手机真实感。",
    items: [
      { t: "TEMPO LOCK 节奏锁", b: "舞蹈类必备：写明 BPM 与每个重拍的时间点，切镜与动作全部对齐重拍。" },
      { t: "音频段写法", b: "单独成段写：音乐风格、环境声、台词与语气；POV 类每 10 秒只给一句台词。" },
      { t: "手机真实感", b: "故意要手机镜头的毛病：手持晃动、对焦呼吸、降噪涂抹、平台压缩、720p；明确禁止 HDR、影棚精修与全程锐利的脸。" },
      { t: "系列连续性", b: "用参考图 + 一段从不改动的人物描述固定角色，每集只换剧情或场景（古风系列的真实做法）。" },
    ],
  },
];

function LibraryZone({ onToast, onProjectCreated }: { onToast: (m: string) => void; onProjectCreated: (id: number) => void }) {
  const qc = useQueryClient();
  const [tab, setTab] = useState<"lib" | "tpl" | "ugc">("lib");
  const ugcQ = useQuery({ queryKey: ["ugcTemplates"], queryFn: () => api.listUgcTemplates({}), enabled: tab === "ugc" });
  const [category, setCategory] = useState("全部");
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const libQ = useQuery({ queryKey: ["prompts", category, query], queryFn: () => api.listPrompts({ category, query, limit: 300 }) });
  const syncStatusQ = useQuery({ queryKey: ["syncStatus"], queryFn: () => api.getSyncStatus({}) });
  const syncM = useMutation({ mutationFn: () => api.syncLibrary({}), onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["prompts"] }); qc.invalidateQueries({ queryKey: ["syncStatus"] }); onToast(`同步完成：共 ${r.total} 条，新增 ${r.added} 条，成功 ${r.succeeded} 条${r.skipped ? `，跳过 ${r.skipped} 条（缺标题）` : ""}`); }, onError: (e) => onToast(e.message || "同步失败，请检查网络后重试") });
  const lastSync = syncStatusQ.data?.lastSync ?? null;
  const createM = useMutation({
    mutationFn: (p: LibPrompt) => api.createProject({ title: `参考 · ${p.title}`, idea: `参考提示词库「${p.title}」（${p.category}，作者 @${p.author}）的写法创作`, aspect: p.aspect ?? "9:16" }),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["projects"] }); onToast("已新建项目并带入策划台"); onProjectCreated(r.id); },
  });
  const prompts = libQ.data?.prompts ?? [];
  return (
    <section aria-label="灵感与提示词库">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="提示词库子区" className="flex rounded-lg border border-[var(--border)] overflow-hidden">
          <button role="tab" aria-selected={tab === "lib"} className={`px-3 py-2 text-sm ${tab === "lib" ? "bg-[var(--accent)] text-white font-medium" : "text-[var(--dim)]"}`} onClick={() => setTab("lib")}>提示词库</button>
          <button role="tab" aria-selected={tab === "tpl"} className={`px-3 py-2 text-sm ${tab === "tpl" ? "bg-[var(--accent)] text-white font-medium" : "text-[var(--dim)]"}`} onClick={() => setTab("tpl")}>镜头简报 · 运动 · 视听模板</button>
          <button role="tab" aria-selected={tab === "ugc"} className={`px-3 py-2 text-sm ${tab === "ugc" ? "bg-[var(--accent)] text-white font-medium" : "text-[var(--dim)]"}`} onClick={() => setTab("ugc")}>UGC 模板</button>
        </div>
        {tab === "lib" && <button className={btn} onClick={() => syncM.mutate()} disabled={syncM.isPending}>{syncM.isPending ? "同步中…" : "↻ 同步仓库更新"}</button>}
        <a className="text-sm text-[var(--accent)] underline" href="https://github.com/apimodels/muse-video-prompts" target="_blank" rel="noreferrer">数据来源：GitHub 仓库 apimodels/muse-video-prompts ↗</a>
      </div>

      {tab === "tpl" && (
        <div className="grid gap-4 lg:grid-cols-3">
          {TEMPLATE_GROUPS.map((g) => (
            <article key={g.name} className={`${card} p-4`}>
              <h2 className="text-base font-semibold">{g.name}</h2>
              <p className="mt-1 text-sm text-[var(--dim)]">{g.desc}</p>
              <div className="mt-3 grid gap-3">
                {g.items.map((it) => (
                  <div key={it.t} className="rounded-lg bg-[var(--surface2)] p-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium">{it.t}</h3>
                      <button className="shrink-0 text-xs text-[var(--accent)] underline" aria-label={`复制模板：${it.t}`} onClick={async () => onToast(await copyText(`${it.t}\n${it.b}`) ? "模板已复制" : "复制失败")}>复制</button>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed">{it.b}</p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {tab === "ugc" && (
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-[#fee2e2] px-2 py-0.5 text-xs text-[#b91c1c]">模板 · 不是 X 上的实测提示词</span>
            <span className="text-[var(--dim)]">来源：<a className="text-[var(--accent)] underline" href={ugcQ.data?.sourceUrl ?? "https://github.com/Frio99/muse-ugc-skills"} target="_blank" rel="noreferrer">Frio99/muse-ugc-skills ↗</a>（{ugcQ.data?.license ?? "MIT"} 协议）· 配套文章作者 @0xEcho99 的 UGC 工作流</span>
          </div>
          {ugcQ.isPending && <p className="text-sm text-[var(--dim)]">模板加载中…</p>}
          {ugcQ.data && (
            <>
              <article className={`${card} mb-4 p-4`}>
                <h2 className="text-base font-semibold">口播写法说明</h2>
                <p className="mt-1 text-sm leading-relaxed">{ugcQ.data.voiceNote}</p>
              </article>
              <div className="grid gap-4 lg:grid-cols-2">
                {ugcQ.data.templates.map((t) => (
                  <article key={t.key} className={`${card} p-4`}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-semibold">{t.name}</h3>
                      <button className="shrink-0 text-xs text-[var(--accent)] underline" aria-label={`复制 UGC 模板：${t.name}`} onClick={async () => onToast(await copyText(t.body) ? "模板已复制" : "复制失败")}>复制模板</button>
                    </div>
                    <p className="mt-1 text-sm text-[var(--dim)]">{t.desc}</p>
                    <div className="font-mono2 mt-2 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[var(--surface2)] p-3 text-xs leading-relaxed">{t.body}</div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {tab === "lib" && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input aria-label="搜索提示词" className={`${inputCls} sm:max-w-sm`} placeholder="搜索标题、正文、作者或编号（如 MV032）" value={query} onChange={(e) => setQuery(e.target.value)} />
            <span className="text-sm text-[var(--dim)]">
              {libQ.isPending ? "加载中…" : `共 ${libQ.data?.total ?? 0} 条 · ${libQ.data?.authorCount ?? 0} 位作者`}
              {lastSync ? ` · 上次同步 ${new Date(lastSync.syncedAt).toLocaleString("zh-CN")}：成功 ${lastSync.succeeded} 条 · 跳过 ${lastSync.skipped} 条${lastSync.note ? `（${lastSync.note}）` : ""}` : libQ.data?.lastSyncedAt ? ` · 同步于 ${new Date(libQ.data.lastSyncedAt).toLocaleString("zh-CN")}` : ""}
            </span>
          </div>
          <div className="mb-4 flex flex-wrap gap-1.5" role="group" aria-label="按分类筛选">
            <button className={`rounded-full px-3 py-1.5 text-sm ${category === "全部" ? "bg-[var(--accent)] text-white" : "border border-[var(--border)]"}`} onClick={() => setCategory("全部")}>全部</button>
            {(libQ.data?.categories ?? []).map((c) => (
              <button key={c.name} className={`rounded-full px-3 py-1.5 text-sm ${category === c.name ? "bg-[var(--accent)] text-white" : "border border-[var(--border)]"}`} onClick={() => setCategory(c.name)}>{c.name} · {c.count}</button>
            ))}
          </div>
          {libQ.isError && <p className="rounded-lg border border-[var(--border)] p-4 text-sm">提示词库暂时读不到，请点「同步仓库更新」重试。</p>}
          {!libQ.isPending && prompts.length === 0 && <p className="rounded-lg border border-[var(--border)] p-4 text-sm text-[var(--dim)]">没有匹配的提示词，换个关键词或分类试试。</p>}
          <div className="grid gap-3 md:grid-cols-2">
            {prompts.map((p) => (
              <article key={p.id} className={`${card} p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-semibold leading-snug"><span className="font-mono2 mr-1.5 text-xs text-[var(--dim)]">{p.id}</span>{p.title}</h3>
                  <span className="shrink-0 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent)]">{p.category}</span>
                </div>
                <p className="mt-1.5 text-xs text-[var(--dim)]">
                  作者 {p.authorUrl ? <a className="underline" href={p.authorUrl} target="_blank" rel="noreferrer">@{p.author}</a> : `@${p.author}`} · {p.date}
                  {p.seconds != null ? ` · ${p.seconds} 秒` : " · 时长未注明"}
                  {p.aspect ? ` · ${p.aspect}` : " · 画幅未注明"}
                  {p.needsReference ? " · 需参考图" : ""}
                  {p.textStatus === "excerpt" ? " · 节选（全文见原帖）" : " · 全文"}
                  {p.alsoPostedBy.length > 0 ? ` · 亦见于 ${p.alsoPostedBy.map((a) => "@" + a).join("、")}` : ""}
                </p>

                {p.structure && <p className="mt-1 text-xs text-[var(--dim)]">结构：{p.structure}</p>}
                <div className="font-mono2 mt-2 max-h-44 overflow-y-auto whitespace-pre-wrap rounded-lg bg-[var(--surface2)] p-3 text-xs leading-relaxed">
                  {expanded === p.id ? p.promptText : p.promptText.slice(0, 420) + (p.promptText.length > 420 ? "…" : "")}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <button className={btnAccent} aria-label={`复制提示词：${p.title}`} onClick={async () => onToast(await copyText(p.promptText) ? "提示词已复制" : "复制失败，请长按文本手动复制")}>复制提示词</button>
                  <button className={btn} onClick={() => setExpanded(expanded === p.id ? null : p.id)}>{expanded === p.id ? "收起" : "展开全文"}</button>
                  <a className={btn} href={p.url} target="_blank" rel="noreferrer">原帖 ↗</a>
                  {p.videoUrl && <a className={btn} href={p.videoUrl} target="_blank" rel="noreferrer">看视频 ↗</a>}
                  <button className={btn} aria-label={`以此条新建项目：${p.title}`} onClick={() => createM.mutate(p)}>带入策划台</button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* ---------------- 2. 策划台 ---------------- */
function PlannerZone({ project, onToast }: { project: Project | null; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const shotsQ = useQuery({ queryKey: ["shots", project?.id], queryFn: () => api.listShots({ projectId: project!.id }), enabled: !!project });
  const shots = shotsQ.data?.shots ?? [];
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selected = shots.find((s) => s.id === selectedId) ?? shots[0] ?? null;
  const genM = useMutation({
    mutationFn: () => api.generateStoryboard({ projectId: project!.id }),
    onSuccess: (r) => { qc.invalidateQueries(); setSelectedId(null); onToast(r.usedModel ? `已生成 ${r.shotCount} 镜分镜` : `已用结构模板生成 ${r.shotCount} 镜（模型暂不可用，可直接编辑）`); },
    onError: () => onToast("生成失败，请重试"),
  });
  const addM = useMutation({ mutationFn: () => api.createShot({ projectId: project!.id }), onSuccess: (r) => { qc.invalidateQueries({ queryKey: ["shots", project?.id] }); qc.invalidateQueries({ queryKey: ["projects"] }); setSelectedId(r.id); onToast("已新增一镜"); } });
  const exportM = useMutation({ mutationFn: () => api.exportMarkdown({ projectId: project!.id, kind: "storyboard" }), onSuccess: (r) => { downloadText(r.filename, r.markdown); onToast("Markdown 已导出"); } });

  if (!project) return <p className="text-sm text-[var(--dim)]">先在上方新建或选择一个项目。</p>;
  const total = shots.reduce((a, s) => a + s.durationSec, 0);
  let acc = 0;
  return (
    <section aria-label="策划台">
      <ProjectEditor key={project.id} project={project} onToast={onToast} />
      <UgcSteps key={`ugc-${project.id}`} project={project} shots={shots} onToast={onToast} />
      <div className="mb-3 flex flex-wrap gap-2">
        <button className={btnAccent} disabled={genM.isPending} onClick={() => genM.mutate()}>{genM.isPending ? "正在拆分镜…" : shots.length ? "↻ 重新生成分镜（覆盖）" : "✦ 把创意推进到分镜"}</button>
        <button className={btn} onClick={() => addM.mutate()}>＋ 手动加一镜</button>
        <button className={btn} disabled={!shots.length} onClick={() => exportM.mutate()}>导出 Markdown</button>
        <span className="self-center text-sm text-[var(--dim)]">{shots.length} 镜 · 总时长 {total} 秒 · 画幅 {project.aspect}</span>
      </div>

      {shots.length > 0 && (
        <div aria-label="分镜时间线" className="mb-4 flex h-10 w-full overflow-hidden rounded-lg border border-[var(--border)]">
          {shots.map((s, i) => {
            const start = acc; acc += s.durationSec;
            const w = total > 0 ? (s.durationSec / total) * 100 : 0;
            return (
              <button key={s.id} onClick={() => setSelectedId(s.id)} aria-label={`时间线镜头 ${i + 1}：${s.title}，${start}到${start + s.durationSec}秒`}
                className={`h-full border-r border-[var(--bg)] px-1 text-left text-[11px] leading-tight ${selected?.id === s.id ? "bg-[var(--accent)] text-white" : "bg-[var(--surface2)]"}`} style={{ width: `${w}%` }}>
                <span className="block truncate font-medium">{i + 1}. {s.title}</span><span className="opacity-80">{start}–{start + s.durationSec}s</span>
              </button>
            );
          })}
        </div>
      )}

      {shotsQ.isPending && <p className="text-sm text-[var(--dim)]">分镜加载中…</p>}
      {!shotsQ.isPending && shots.length === 0 && (
        <p className="rounded-lg border border-dashed border-[var(--border)] p-5 text-sm text-[var(--dim)]">还没有分镜。点「把创意推进到分镜」，会先写脚本与美术方向，再逐镜给出画面、镜头运动、时长、配音、字幕与提示词。</p>
      )}

      <div className="grid gap-3 lg:grid-cols-[1fr_1.2fr]">
        <ol className="grid content-start gap-2">
          {shots.map((s, i) => (
            <li key={s.id}>
              <button onClick={() => setSelectedId(s.id)} aria-label={`选择镜头 ${i + 1}：${s.title}`}
                className={`w-full rounded-[var(--radius)] border p-3 text-left ${selected?.id === s.id ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                <span className="flex items-center justify-between gap-2">
                  <span className="font-medium">镜头 {i + 1} · {s.title}</span>
                  <span className="font-mono2 text-xs" style={{ color: statusColor(s.status) }}>{s.status} · {s.durationSec}s · {s.modelTarget}</span>
                </span>
                <span className="mt-1 line-clamp-2 block text-sm text-[var(--dim)]">{s.visual}</span>
                <span className="mt-0.5 block text-xs text-[var(--dim)]">运镜：{s.cameraMove}｜配音：{s.voiceover || "无"}｜字幕：{s.subtitle || "无"}｜首帧：{s.firstFrameStatus}</span>
                <span className="font-mono2 mt-0.5 line-clamp-2 block text-xs text-[var(--dim)]">提示词：{s.prompt || "（待补）"}</span>
              </button>
            </li>
          ))}
        </ol>
        {selected && <ShotEditor key={selected.id} shot={selected} index={shots.findIndex((s) => s.id === selected.id)} onToast={onToast} />}
      </div>
    </section>
  );
}

/* ---------------- 策划台 UGC 三步：调研 → 定妆母图 → 首帧 ---------------- */
function UgcSteps({ project, shots, onToast }: { project: Project; shots: Shot[]; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const [research, setResearch] = useState({ product: project.researchProduct, audience: project.researchAudience, pain: project.researchPain, alternative: project.researchAlternative });
  const [masterPrompt, setMasterPrompt] = useState(project.masterPrompt);
  const [refImg, setRefImg] = useState<{ dataBase64: string; mimeType: string } | null>(null);
  const assetsQ = useQuery({ queryKey: ["assets", project.id], queryFn: () => api.listAssets({ projectId: project.id }) });
  const assets: Asset[] = assetsQ.data?.assets ?? [];
  const refs = assets.filter((a) => a.kind === "ref");
  const masters = assets.filter((a) => a.kind === "master");
  const selectedMaster = masters.find((a) => a.selected) ?? null;
  const uploadM = useAssetUpload(project.id, onToast);
  const briefM = useMutation({
    mutationFn: (vars: Parameters<typeof api.updateUgcBrief>[0]) => api.updateUgcBrief(vars),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["projects"] }); },
    onError: (e) => onToast(e.message || "保存失败，请重试"),
  });
  const saveResearch = () => briefM.mutate({ projectId: project.id, researchProduct: research.product, researchAudience: research.audience, researchPain: research.pain, researchAlternative: research.alternative }, { onSuccess: () => onToast("调研已保存") });
  const reverseM = useMutation({
    mutationFn: () => api.reverseMasterPrompt({ projectId: project.id, dataBase64: refImg!.dataBase64, mimeType: refImg!.mimeType }),
    onSuccess: (r) => { setMasterPrompt(r.prompt); qc.invalidateQueries({ queryKey: ["projects"] }); onToast(`反推完成：${r.wordCount} 词${r.wordCount < 350 || r.wordCount > 450 ? "（超出 350–450 词目标，可手动增删）" : ""}，请检查后确认母图`); },
    onError: (e) => onToast(e.message || "反推失败，请重试"),
  });
  const selectM = useMutation({ mutationFn: (id: number) => api.selectAsset({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["assets", project.id] }) });
  const delAssetM = useMutation({ mutationFn: (id: number) => api.deleteAsset({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["assets", project.id] }) });
  const onRefFile = async (f: File) => {
    try { const r = await fileToBase64(f); setRefImg({ dataBase64: r.dataBase64, mimeType: r.mimeType }); } catch { onToast("参考图读取失败"); }
    uploadM.mutate({ file: f, kind: "ref" });
  };
  const scriptChars = project.scriptText.replace(/\s/g, "").length;
  const wordCount = masterPrompt.trim() ? masterPrompt.trim().split(/\s+/).length : 0;
  const ffDone = shots.filter((s) => s.firstFrameStatus === "已确认").length;
  const gateOk = project.masterStatus === "已确认" && shots.length > 0 && ffDone === shots.length;
  const stepBadge = (ok: boolean, doing: boolean) => ok ? "已确认" : doing ? "进行中" : "未开始";
  return (
    <section aria-label="UGC 三步" className="mb-4 grid gap-3">
      <article className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">UGC 第 1 步 · 受众 / 痛点 / 替代品调研 → 台词脚本</h3>
          <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent)]">{stepBadge(project.scriptApproved, !!(research.product || research.audience))}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">先想清楚卖什么、卖给谁、他们现在用的替代品有什么不满，再写台词；画面里需要什么人、什么场景、拿什么东西，都从台词推出来。台词脚本写在上方「编辑脚本与美术方向」的脚本里。</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div><label className={labelCls} htmlFor="ugc-product">卖什么（产品 / 内容与卖点）</label><textarea id="ugc-product" className={inputCls} rows={2} value={research.product} onChange={(e) => setResearch({ ...research, product: e.target.value })} placeholder="例如：海藻冲饮条，主打方便、无腥味" /></div>
          <div><label className={labelCls} htmlFor="ugc-audience">卖给谁（地区、人群、平时刷什么）</label><textarea id="ugc-audience" className={inputCls} rows={2} value={research.audience} onChange={(e) => setResearch({ ...research, audience: e.target.value })} placeholder="例如：北美 25–40 岁、关注健康饮食的人" /></div>
          <div><label className={labelCls} htmlFor="ugc-pain">受众痛点（越具体越好）</label><textarea id="ugc-pain" className={inputCls} rows={2} value={research.pain} onChange={(e) => setResearch({ ...research, pain: e.target.value })} placeholder="例如：一股海腥味，放两周就发霉" /></div>
          <div><label className={labelCls} htmlFor="ugc-alt">现在用的替代品与不满</label><textarea id="ugc-alt" className={inputCls} rows={2} value={research.alternative} onChange={(e) => setResearch({ ...research, alternative: e.target.value })} placeholder="例如：在用玻璃罐海藻胶，冲泡麻烦、保存差" /></div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button className={btnAccent} disabled={briefM.isPending} onClick={saveResearch}>保存调研</button>
          <span className="text-xs text-[var(--dim)]">当前脚本约 {scriptChars} 字 · 按口播每秒约 20 个字符估算 ≈ {scriptChars ? Math.max(1, Math.round(scriptChars / 20)) : 0} 秒；单段台词控制在约 200 个字符 / 10 秒内。</span>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4" checked={project.scriptApproved} onChange={(e) => briefM.mutate({ projectId: project.id, scriptApproved: e.target.checked })} /> 台词脚本已确认，往下走</label>
        </div>
      </article>

      <article className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">UGC 第 2 步 · 定妆母图</h3>
          <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent)]">{project.masterStatus}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">上传一张真人参考图 → 反推成 350–450 词英文提示词（按照片、人物、动作、拍摄与环境写，禁用 beautiful、perfect 这类主观词）→ 拿提示词到生图工具生成 2–3 张母图传回来，点选最真的一张确认。后面所有镜头的人脸都只从这张母图出发。</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <ImageUploadButton label="上传真人参考图" onFile={onRefFile} />
          <button className={btnAccent} disabled={!refImg || reverseM.isPending} onClick={() => reverseM.mutate()}>{reverseM.isPending ? "反推中…" : "反推母图提示词"}</button>
          {!refImg && <span className="text-xs text-[var(--dim)]">先上传参考图（本次打开内有效），再点反推。</span>}
        </div>
        {refs.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {refs.map((a) => <img key={a.id} src={a.url} alt="真人参考图" className="h-24 w-auto rounded-lg border border-[var(--border)] object-cover" />)}
          </div>
        )}
        <div className="mt-3">
          <label className={labelCls} htmlFor="ugc-master-prompt">定妆母图提示词（英文）{wordCount ? ` · 当前 ${wordCount} 词` : ""}</label>
          <textarea id="ugc-master-prompt" className={`${inputCls} font-mono2`} rows={6} value={masterPrompt} onChange={(e) => setMasterPrompt(e.target.value)} placeholder="反推结果会写到这里，也可以按「UGC 模板 · 定妆母图」的改法手动调整" />
          <div className="mt-2 flex flex-wrap gap-2">
            <button className={btn} disabled={briefM.isPending} onClick={() => briefM.mutate({ projectId: project.id, masterPrompt, masterStatus: project.masterStatus === "已确认" ? "已确认" : "待确认" }, { onSuccess: () => onToast("母图提示词已保存") })}>保存提示词</button>
            <button className={btn} onClick={async () => onToast(await copyText(masterPrompt) ? "母图提示词已复制，去生图工具生成 2–3 张" : "复制失败")}>复制提示词去生图</button>
          </div>
        </div>
        <div className="mt-3 border-t border-[var(--border)] pt-3">
          <p className="text-sm font-medium">母图候选（{masters.length}/3）<span className="ml-2 text-xs font-normal text-[var(--dim)]">点图片选定最真的一张</span></p>
          <div className="mt-2 flex flex-wrap items-start gap-2">
            {masters.map((a, i) => (
              <figure key={a.id} className="text-center">
                <button onClick={() => selectM.mutate(a.id)} aria-label={`选定母图候选 ${i + 1}`} className={`block overflow-hidden rounded-lg border-2 ${a.selected ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
                  <img src={a.url} alt={`定妆母图候选 ${i + 1}`} className="h-36 w-auto object-cover" />
                </button>
                <figcaption className="mt-1 text-xs text-[var(--dim)]">{a.selected ? "✓ 已选定" : `候选 ${i + 1}`} <button className="underline" aria-label={`删除母图候选 ${i + 1}`} onClick={() => delAssetM.mutate(a.id)}>删除</button></figcaption>
              </figure>
            ))}
            {masters.length < 3 && <ImageUploadButton label="＋ 上传母图候选" onFile={(f) => uploadM.mutate({ file: f, kind: "master" })} />}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {project.masterStatus !== "已确认"
              ? <button className={btnAccent} disabled={!selectedMaster || briefM.isPending} onClick={() => briefM.mutate({ projectId: project.id, masterStatus: "已确认" }, { onSuccess: () => onToast("定妆母图已确认，后面所有镜头从它出发") })}>确认这张母图</button>
              : <button className={btn} onClick={() => briefM.mutate({ projectId: project.id, masterStatus: "待确认" })}>母图已确认 · 退回重选</button>}
            {!selectedMaster && <span className="self-center text-xs text-[var(--dim)]">先点选一张候选图，才能确认母图。</span>}
          </div>
        </div>
      </article>

      <article className={`${card} p-4`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">UGC 第 3 步 · 每镜首帧</h3>
          <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent)]">{shots.length ? `${ffDone}/${shots.length} 已确认` : "暂无分镜"}</span>
        </div>
        <p className="mt-1 text-sm text-[var(--dim)]">每个分镜都要有一张从母图出发的首帧图：在下方选中镜头，在编辑区生成首帧提示词、上传首帧图并确认。首帧不要拿上一段视频的截帧续做，人脸会越漂越远。</p>
        {shots.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {shots.map((s, i) => <li key={s.id} className="rounded-full border border-[var(--border)] px-2.5 py-1 text-xs">镜头 {i + 1} · {s.title}：<span style={{ color: s.firstFrameStatus === "已确认" ? "var(--teal)" : "var(--accent)" }}>{s.firstFrameStatus}</span></li>)}
          </ul>
        )}
        <p className={`mt-3 rounded-lg p-3 text-sm ${gateOk ? "bg-[var(--accent-soft)]" : "bg-[var(--surface2)]"}`}>
          {gateOk ? "✓ 母图与全部首帧都已确认，可以去成片区按任务单生成视频了。" : "生成视频前先确认：定妆母图已确认 + 每一镜首帧已确认，两样都齐了再去生成，角色才不会漂。"}
        </p>
      </article>
    </section>
  );
}

function ProjectEditor({ project, onToast }: { project: Project; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(project.title);
  const [idea, setIdea] = useState(project.idea);
  const [script, setScript] = useState(project.scriptText);
  const [art, setArt] = useState(project.artDirection);
  const saveM = useMutation({
    mutationFn: () => api.updateProject({ id: project.id, title, idea, scriptText: script, artDirection: art }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["projects"] }); onToast("项目已保存"); },
  });
  return (
    <div className={`${card} mb-4 p-3`}>
      <button className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-left" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="font-semibold">{project.title}{project.isExample && <span className="ml-2 inline-block rounded-full bg-[var(--accent-soft)] px-2 py-0.5 align-middle text-xs text-[var(--accent)]">示例演示</span>}</span>
        <span className="ml-auto text-sm text-[var(--accent)]">{open ? "收起" : "编辑脚本与美术方向"}</span>
      </button>
      <p className="mt-1 text-sm text-[var(--dim)]">创意：{project.idea}</p>
      {open && (
        <div className="mt-3 grid gap-3">
          <div><label className={labelCls} htmlFor="pe-title">标题</label><input id="pe-title" className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div><label className={labelCls} htmlFor="pe-idea">一句创意</label><textarea id="pe-idea" className={inputCls} rows={2} value={idea} onChange={(e) => setIdea(e.target.value)} /></div>
          <div><label className={labelCls} htmlFor="pe-script">脚本</label><textarea id="pe-script" className={inputCls} rows={5} value={script} onChange={(e) => setScript(e.target.value)} placeholder="开场 / 发展 / 高潮 / 收尾" /></div>
          <div><label className={labelCls} htmlFor="pe-art">美术方向</label><textarea id="pe-art" className={inputCls} rows={3} value={art} onChange={(e) => setArt(e.target.value)} placeholder="光线、色彩、质感、人物造型一致性…" /></div>
          <div><button className={btnAccent} disabled={saveM.isPending} onClick={() => saveM.mutate()}>{saveM.isPending ? "保存中…" : "保存项目"}</button></div>
        </div>
      )}
    </div>
  );
}

function ShotEditor({ shot, index, onToast }: { shot: Shot; index: number; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ title: shot.title, visual: shot.visual, cameraMove: shot.cameraMove, durationSec: String(shot.durationSec), voiceover: shot.voiceover, subtitle: shot.subtitle, prompt: shot.prompt, refNote: shot.refNote, status: shot.status, modelTarget: shot.modelTarget, firstFramePrompt: shot.firstFramePrompt, firstFrameStatus: shot.firstFrameStatus });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const assetsQ = useQuery({ queryKey: ["assets", shot.projectId], queryFn: () => api.listAssets({ projectId: shot.projectId }) });
  const ffAssets = (assetsQ.data?.assets ?? []).filter((a) => a.kind === "firstframe" && a.shotId === shot.id);
  const uploadM = useAssetUpload(shot.projectId, onToast);
  const selectM = useMutation({ mutationFn: (id: number) => api.selectAsset({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["assets", shot.projectId] }) });
  const delAssetM = useMutation({ mutationFn: (id: number) => api.deleteAsset({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["assets", shot.projectId] }) });
  const ffGenM = useMutation({
    mutationFn: () => api.generateFirstFramePrompt({ shotId: shot.id }),
    onSuccess: (r) => { setF((prev) => ({ ...prev, firstFramePrompt: r.prompt, firstFrameStatus: "待确认" })); qc.invalidateQueries({ queryKey: ["shots"] }); onToast(r.usedModel ? "首帧提示词已生成（待确认）" : "已用首帧模板拼出提示词（模型暂不可用，待确认）"); },
    onError: () => onToast("首帧提示词生成失败，请重试"),
  });
  const saveM = useMutation({
    mutationFn: () => api.updateShot({ id: shot.id, title: f.title, visual: f.visual, cameraMove: f.cameraMove, durationSec: Number(f.durationSec) || 3, voiceover: f.voiceover, subtitle: f.subtitle, prompt: f.prompt, refNote: f.refNote, status: f.status, modelTarget: f.modelTarget, firstFramePrompt: f.firstFramePrompt, firstFrameStatus: f.firstFrameStatus }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["shots"] }); qc.invalidateQueries({ queryKey: ["projects"] }); onToast(`镜头 ${index + 1} 已保存`); },
  });
  const delM = useMutation({ mutationFn: () => api.deleteShot({ id: shot.id }), onSuccess: () => { qc.invalidateQueries(); onToast("镜头已删除"); } });
  return (
    <article className={`${card} h-fit p-4`} aria-label={`编辑镜头 ${index + 1}`}>
      <h3 className="font-semibold">编辑镜头 {index + 1}</h3>
      <div className="mt-3 grid gap-3">
        <div><label className={labelCls} htmlFor="se-title">镜头名</label><input id="se-title" className={inputCls} value={f.title} onChange={set("title")} /></div>
        <div><label className={labelCls} htmlFor="se-visual">画面</label><textarea id="se-visual" className={inputCls} rows={3} value={f.visual} onChange={set("visual")} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls} htmlFor="se-cam">镜头运动</label><input id="se-cam" className={inputCls} value={f.cameraMove} onChange={set("cameraMove")} /></div>
          <div><label className={labelCls} htmlFor="se-dur">时长（秒）</label><input id="se-dur" className={inputCls} type="number" min={0.5} step={0.5} value={f.durationSec} onChange={set("durationSec")} /></div>
        </div>
        <div><label className={labelCls} htmlFor="se-vo">配音 / 台词</label><input id="se-vo" className={inputCls} value={f.voiceover} onChange={set("voiceover")} placeholder="无则留空" /></div>
        <div><label className={labelCls} htmlFor="se-sub">字幕</label><input id="se-sub" className={inputCls} value={f.subtitle} onChange={set("subtitle")} placeholder="无则留空" /></div>
        <div><label className={labelCls} htmlFor="se-ref">参考图说明</label><input id="se-ref" className={inputCls} value={f.refNote} onChange={set("refNote")} placeholder="例如：与上一镜共用人物参考图" /></div>
        <div><label className={labelCls} htmlFor="se-prompt">提示词</label><textarea id="se-prompt" className={`${inputCls} font-mono2`} rows={4} value={f.prompt} onChange={set("prompt")} /></div>
        <div className="rounded-lg border border-[var(--border)] p-3">
          <p className="text-sm font-medium">首帧（从定妆母图出发）</p>
          <div className="mt-2"><label className={labelCls} htmlFor="se-ffprompt">首帧提示词（英文）</label><textarea id="se-ffprompt" className={`${inputCls} font-mono2`} rows={3} value={f.firstFramePrompt} onChange={set("firstFramePrompt")} placeholder="点下方按钮按 UGC 首帧模板生成，或手动填写" /></div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button className={btn} disabled={ffGenM.isPending} onClick={() => ffGenM.mutate()}>{ffGenM.isPending ? "生成中…" : "✦ 生成首帧提示词"}</button>
            <button className={btn} onClick={async () => onToast(await copyText(f.firstFramePrompt) ? "首帧提示词已复制，去生图工具出图" : "复制失败")}>复制</button>
            <ImageUploadButton label="上传首帧图" onFile={(file) => uploadM.mutate({ file, kind: "firstframe", shotId: shot.id })} />
            <label className="text-sm" htmlFor="se-ffstatus">首帧状态</label>
            <select id="se-ffstatus" className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-sm" value={f.firstFrameStatus} onChange={set("firstFrameStatus")}><option>未做</option><option>待确认</option><option>已确认</option></select>
          </div>
          {ffAssets.length > 0 && (
            <div className="mt-2 flex flex-wrap items-start gap-2">
              {ffAssets.map((a, i) => (
                <figure key={a.id} className="text-center">
                  <button onClick={() => selectM.mutate(a.id)} aria-label={`选定镜头 ${index + 1} 的首帧图 ${i + 1}`} className={`block overflow-hidden rounded-lg border-2 ${a.selected ? "border-[var(--accent)]" : "border-[var(--border)]"}`}>
                    <img src={a.url} alt={`镜头 ${index + 1} 首帧图 ${i + 1}`} className="h-28 w-auto object-cover" />
                  </button>
                  <figcaption className="mt-1 text-xs text-[var(--dim)]">{a.selected ? "✓ 采用中" : `首帧 ${i + 1}`} <button className="underline" aria-label={`删除镜头 ${index + 1} 的首帧图 ${i + 1}`} onClick={() => delAssetM.mutate(a.id)}>删除</button></figcaption>
                </figure>
              ))}
            </div>
          )}
          <p className="mt-2 text-xs text-[var(--dim)]">首帧图选定并把状态改成「已确认」、点「保存这一镜」后才算数；母图未确认时先回上方第 2 步确认母图。</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className={labelCls} htmlFor="se-status">状态</label>
            <select id="se-status" className={inputCls} value={f.status} onChange={set("status")}><option>待生成</option><option>已排队</option><option>生成中</option><option>已完成</option><option>待核实</option></select></div>
          <div><label className={labelCls} htmlFor="se-model">目标模型</label>
            <select id="se-model" className={inputCls} value={f.modelTarget} onChange={set("modelTarget")}>{MODELS.map((m) => <option key={m}>{m}</option>)}</select></div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btnAccent} disabled={saveM.isPending} onClick={() => saveM.mutate()}>{saveM.isPending ? "保存中…" : "保存这一镜"}</button>
          <button className={btn} onClick={async () => onToast(await copyText(f.prompt) ? "本镜提示词已复制" : "复制失败")}>复制提示词</button>
          <button className={btn} aria-label={`删除镜头 ${index + 1}`} onClick={() => { if (window.confirm("删除这一镜？")) delM.mutate(); }}>删除本镜</button>
        </div>
      </div>
    </article>
  );
}

/* ---------------- 3. 节点画布 ---------------- */
function CanvasZone({ project, onToast }: { project: Project | null; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const shotsQ = useQuery({ queryKey: ["shots", project?.id], queryFn: () => api.listShots({ projectId: project!.id }), enabled: !!project });
  const shots = shotsQ.data?.shots ?? [];
  const reorderM = useMutation({ mutationFn: (ids: number[]) => api.reorderShots({ orderedIds: ids }), onSuccess: () => qc.invalidateQueries({ queryKey: ["shots", project?.id] }) });
  const exportM = useMutation({ mutationFn: () => api.exportMarkdown({ projectId: project!.id, kind: "cliplist" }), onSuccess: (r) => { downloadText(r.filename, r.markdown); onToast("片段清单已导出"); } });
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir; if (j < 0 || j >= shots.length) return;
    const ids = shots.map((s) => s.id); const t = ids[i]!; ids[i] = ids[j]!; ids[j] = t;
    reorderM.mutate(ids);
  };
  if (!project) return <p className="text-sm text-[var(--dim)]">先在上方新建或选择一个项目。</p>;
  const total = shots.reduce((a, s) => a + s.durationSec, 0);
  let acc = 0;
  return (
    <section aria-label="节点画布">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <p className="text-sm text-[var(--dim)]">每个节点 = 一镜的「提示词 + 参考图 + 片段任务」。用 ↑ ↓ 调整顺序，时间线结构随之更新。</p>
        <button className={btnAccent} disabled={!shots.length} onClick={() => exportM.mutate()}>导出片段清单</button>
      </div>
      {shots.length === 0 && <p className="rounded-lg border border-dashed border-[var(--border)] p-5 text-sm text-[var(--dim)]">暂无节点。先到策划台生成分镜，这里会自动长出节点链。</p>}
      <div className="relative mx-auto max-w-2xl">
        {shots.map((s, i) => (
          <div key={s.id} className="relative pb-5 pl-8">
            {i < shots.length - 1 && <span aria-hidden className="absolute bottom-0 left-[13px] top-8 w-0.5 bg-[var(--border)]" />}
            <span aria-hidden className="absolute left-[5px] top-3 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--accent)] text-[10px] font-bold text-white">{i + 1}</span>
            <article className={`${card} p-3`}>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-medium">{s.title} <span className="font-mono2 text-xs text-[var(--dim)]">{s.durationSec}s · {s.modelTarget} · {s.status}</span></h3>
                <span className="flex shrink-0 gap-1">
                  <button className={btn} aria-label={`上移节点：${s.title}`} disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                  <button className={btn} aria-label={`下移节点：${s.title}`} disabled={i === shots.length - 1} onClick={() => move(i, 1)}>↓</button>
                </span>
              </div>
              <div className="mt-2 grid gap-2 text-sm sm:grid-cols-3">
                <div className="rounded-lg bg-[var(--surface2)] p-2"><p className="text-xs text-[var(--dim)]">提示词节点</p><p className="font-mono2 mt-0.5 line-clamp-3 text-xs leading-relaxed">{s.prompt || "（待补）"}</p>
                  <button className="mt-1 text-xs text-[var(--accent)] underline" aria-label={`复制节点提示词：${s.title}`} onClick={async () => onToast(await copyText(s.prompt) ? "已复制" : "复制失败")}>复制</button></div>
                <div className="rounded-lg bg-[var(--surface2)] p-2"><p className="text-xs text-[var(--dim)]">参考图节点</p><p className="mt-0.5 text-xs leading-relaxed">{s.refNote || "无参考图，纯文本生成"}</p></div>
                <div className="rounded-lg bg-[var(--surface2)] p-2"><p className="text-xs text-[var(--dim)]">片段任务节点</p><p className="mt-0.5 text-xs leading-relaxed">{s.visual}<br />运镜：{s.cameraMove}</p></div>
              </div>
            </article>
          </div>
        ))}
      </div>
      {shots.length > 0 && (
        <div className="mx-auto max-w-2xl">
          <h3 className="mb-1.5 text-sm font-medium">时间线结构（总 {total} 秒）</h3>
          <div aria-label="时间线结构" className="flex h-12 w-full overflow-hidden rounded-lg border border-[var(--border)]">
            {shots.map((s, i) => { const start = acc; acc += s.durationSec; const w = total > 0 ? (s.durationSec / total) * 100 : 0; return (
              <div key={s.id} className="flex h-full flex-col justify-center border-r border-[var(--bg)] bg-[var(--surface2)] px-1.5" style={{ width: `${w}%` }}>
                <span className="truncate text-[11px] font-medium">{i + 1}. {s.title}</span>
                <span className="font-mono2 text-[10px] text-[var(--dim)]">{start}–{start + s.durationSec}s</span>
              </div> ); })}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------------- 4. 批量与导演台 ---------------- */
const MODEL_CARDS = MODELS.map((m) => ({
  name: m,
  fit: m === "Muse Video" ? "与提示词库同源写法：参考图模板、POV 分段、聊天式指令" : m === "Veo" ? "画面描述细腻的剧情/群像镜头" : m === "Kling" ? "运镜与动作幅度明确的镜头" : m === "Sora" ? "长镜头叙事与物理细节" : m === "Wan" ? "中文提示词友好的通用镜头" : "中文提示词与国风题材镜头",
  params: "待核实",
}));

function DirectorZone({ project, onToast }: { project: Project | null; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const shotsQ = useQuery({ queryKey: ["shots", project?.id], queryFn: () => api.listShots({ projectId: project!.id }), enabled: !!project });
  const rewritesQ = useQuery({ queryKey: ["rewrites", project?.id], queryFn: () => api.listRewrites({ projectId: project!.id }), enabled: !!project });
  const shots = shotsQ.data?.shots ?? [];
  const rewrites: Rewrite[] = rewritesQ.data?.rewrites ?? [];
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [model, setModel] = useState("Muse Video");
  const [busy, setBusy] = useState(false);
  const toggle = (id: number) => setPicked((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const batchRewrite = async () => {
    const ids = shots.filter((s) => picked.has(s.id)).map((s) => s.id);
    if (!ids.length) { onToast("先勾选要改写的镜头"); return; }
    setBusy(true);
    let ok = 0;
    for (const id of ids) { try { await api.rewriteForModel({ shotId: id, modelName: model }); ok++; } catch { /* continue */ } }
    setBusy(false);
    qc.invalidateQueries({ queryKey: ["rewrites", project?.id] }); qc.invalidateQueries({ queryKey: ["shots", project?.id] });
    onToast(`已为 ${ok}/${ids.length} 镜生成 ${model} 版提示词`);
  };
  if (!project) return <p className="text-sm text-[var(--dim)]">先在上方新建或选择一个项目。</p>;
  return (
    <section aria-label="批量与导演台">
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {MODEL_CARDS.map((c) => (
          <article key={c.name} className={`${card} p-3`}>
            <h3 className="font-medium">{c.name}</h3>
            <p className="mt-0.5 text-sm text-[var(--dim)]">适合：{c.fit}</p>
            <p className="mt-1 text-xs"><span className="rounded-full bg-[#fee2e2] px-2 py-0.5 text-[#b91c1c]">参数{c.params}</span> <span className="text-[var(--dim)]">时长上限 / 画幅 / 参考图用法无可靠来源，执行前请到官方页面核对</span></p>
          </article>
        ))}
      </div>

      <div className={`${card} p-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">待处理镜头（{picked.size} 已选）</h3>
          <button className={btn} onClick={() => setPicked(new Set(shots.map((s) => s.id)))}>全选</button>
          <button className={btn} onClick={() => setPicked(new Set())}>清空</button>
          <label className="text-sm" htmlFor="dir-model">改写为</label>
          <select id="dir-model" aria-label="目标模型" value={model} onChange={(e) => setModel(e.target.value)} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-sm">
            {MODELS.map((m) => <option key={m}>{m}</option>)}
          </select>
          <button className={btnAccent} disabled={busy || !shots.length} onClick={batchRewrite}>{busy ? "改写中…" : `批量改写为 ${model} 提示词`}</button>
        </div>
        <ul className="mt-3 grid gap-1.5">
          {shots.map((s, i) => (
            <li key={s.id}>
              <label className="flex cursor-pointer items-start gap-2.5 rounded-lg bg-[var(--surface2)] p-2.5">
                <input type="checkbox" className="mt-1 h-4 w-4" checked={picked.has(s.id)} onChange={() => toggle(s.id)} aria-label={`选择镜头 ${i + 1}：${s.title}`} />
                <span className="min-w-0">
                  <span className="block text-sm font-medium">镜头 {i + 1} · {s.title} <span className="font-mono2 text-xs" style={{ color: statusColor(s.status) }}>{s.status}</span> <span className="text-xs text-[var(--dim)]">当前目标：{s.modelTarget}</span></span>
                  <span className="font-mono2 line-clamp-2 block text-xs text-[var(--dim)]">{s.prompt}</span>
                </span>
              </label>
            </li>
          ))}
          {shots.length === 0 && <li className="text-sm text-[var(--dim)]">暂无镜头，先到策划台生成分镜。</li>}
        </ul>
      </div>

      {rewrites.length > 0 && (
        <div className="mt-4 grid gap-3">
          <h3 className="font-semibold">改写结果（{rewrites.length}）</h3>
          {rewrites.map((r) => (
            <article key={r.id} className={`${card} p-3`}>
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-medium">{r.shotTitle} → {r.modelName} 版 <span className="font-mono2 text-xs text-[var(--dim)]">{new Date(r.createdAt).toLocaleString("zh-CN")}</span></h4>
                <button className={btn} aria-label={`复制改写提示词：${r.shotTitle} ${r.modelName}`} onClick={async () => onToast(await copyText(r.rewrittenPrompt) ? "改写提示词已复制" : "复制失败")}>复制</button>
              </div>
              <p className="font-mono2 mt-1.5 whitespace-pre-wrap rounded-lg bg-[var(--surface2)] p-2.5 text-xs leading-relaxed">{r.rewrittenPrompt}</p>
              <p className="mt-1 text-xs text-[#b91c1c]">{r.paramsNote}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

/* ---------------- 审片校准（成片区内） ---------------- */
function ReviewPanel({ project, shots, onToast }: { project: Project; shots: Shot[]; onToast: (m: string) => void }) {
  const qc = useQueryClient();
  const assetsQ = useQuery({ queryKey: ["assets", project.id], queryFn: () => api.listAssets({ projectId: project.id }) });
  const reviewQ = useQuery({ queryKey: ["review", project.id], queryFn: () => api.getReviewState({ projectId: project.id }) });
  const assets: Asset[] = assetsQ.data?.assets ?? [];
  const master = assets.find((a) => a.kind === "master" && a.selected) ?? null;
  const products = assets.filter((a) => a.kind === "product");
  const product = products.find((a) => a.selected) ?? products[0] ?? null;
  const rules = reviewQ.data?.rules ?? [];
  const progress = reviewQ.data?.progress ?? [];
  const uploadM = useAssetUpload(project.id, onToast);
  const selectM = useMutation({ mutationFn: (id: number) => api.selectAsset({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["assets", project.id] }) });
  const compareM = useMutation({
    mutationFn: async (vars: { shot: Shot; index: number; items: { label: string; url: string }[] }) => {
      const { dataBase64, mimeType } = await composeCompareImage(vars.items, `审片对比 · 镜头 ${vars.index + 1} · ${vars.shot.title}`);
      return api.uploadAsset({ projectId: project.id, shotId: vars.shot.id, kind: "compare", dataBase64, mimeType });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["assets", project.id] }); onToast("三图对比图已生成：抽帧、母图、产品图拼成了一张图"); },
    onError: (e) => onToast(e.message || "对比图生成失败，请重试"),
  });
  const [drafts, setDrafts] = useState<Record<number, { verdict: string; note: string }>>({});
  const [newRule, setNewRule] = useState({ step: "视频生成", text: "" });
  const [ruleError, setRuleError] = useState("");
  const saveShotM = useMutation({
    mutationFn: (vars: { id: number; verdict: string; note: string }) => api.updateShot({ id: vars.id, reviewVerdict: vars.verdict, reviewNote: vars.note }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["shots", project.id] }); onToast("审片结论已保存"); },
  });
  const addRuleM = useMutation({
    mutationFn: (vars: { step: string; ruleText: string; sourceLabel: string }) => api.addReviewRule({ projectId: project.id, step: vars.step, ruleText: vars.ruleText, sourceLabel: vars.sourceLabel }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["review", project.id] }); onToast("已记成一条规则，该步回到人工确认"); },
    onError: (e) => onToast(e.message || "记录失败，请重试"),
  });
  const delRuleM = useMutation({ mutationFn: (id: number) => api.deleteReviewRule({ id }), onSuccess: () => qc.invalidateQueries({ queryKey: ["review", project.id] }) });
  const cleanM = useMutation({
    mutationFn: (step: string) => api.recordCleanReview({ projectId: project.id, step }),
    onSuccess: (r, step) => { qc.invalidateQueries({ queryKey: ["review", project.id] }); onToast(r.delegated ? `「${step}」连续 ${r.cleanStreak} 条无新问题，已交给自动审片` : `已记录：${step} 连续无新问题 ${r.cleanStreak} 条`); },
  });
  const draftOf = (s: Shot) => drafts[s.id] ?? { verdict: s.reviewVerdict || "未审", note: s.reviewNote };
  const setDraft = (s: Shot, patch: Partial<{ verdict: string; note: string }>) => setDrafts((d) => ({ ...d, [s.id]: { ...draftOf(s), ...patch } }));
  const progOf = (step: string) => progress.find((p) => p.step === step) ?? { cleanStreak: 0, delegated: false };
  return (
    <article className={`${card} mt-4 p-4`} aria-label="审片校准">
      <h3 className="font-semibold">审片校准（抽帧对比母图与产品图）</h3>
      <p className="mt-1 text-sm text-[var(--dim)]">每段视频回来后抽几帧传上来，和定妆母图、产品图并排比：人脸和母图是不是同一个人、产品有没有变形或镜像，一眼能看出来。三张都齐了，点「生成三图对比图」会把抽帧、母图、产品图真正拼成一张带标签的图存下来，可以下载带走。审片标准是跟母图比，不只是跟上一帧比。你每提一条意见就记成一条规则；某一步连续 2 条片子没被挑出新问题，这一步就交给自动审片，只报结果。</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium">产品图</span>
        {product && <img src={product.url} alt="产品图" className="h-16 w-auto rounded-lg border border-[var(--border)] object-cover" />}
        <ImageUploadButton label={product ? "换一张产品图" : "上传产品图"} onFile={(f) => uploadM.mutate({ file: f, kind: "product" })} />
        {!master && <span className="text-xs text-[#b91c1c]">还没有选定的定妆母图，先到策划台第 2 步选定并确认。</span>}
      </div>

      <div className="mt-3 grid gap-3">
        {shots.map((s, i) => {
          const frames = assets.filter((a) => a.kind === "frame" && a.shotId === s.id);
          const frame = frames.find((a) => a.selected) ?? frames[frames.length - 1] ?? null;
          const compares = assets.filter((a) => a.kind === "compare" && a.shotId === s.id);
          const compare = compares[compares.length - 1] ?? null;
          const missing: string[] = [];
          if (!frame) missing.push("本镜抽帧");
          if (!master) missing.push("定妆母图");
          if (!product) missing.push("产品图");
          const composing = compareM.isPending && compareM.variables?.shot.id === s.id;
          const d = draftOf(s);
          return (
            <div key={s.id} className="rounded-lg bg-[var(--surface2)] p-3">
              <p className="text-sm font-medium">镜头 {i + 1} · {s.title} <span className="font-mono2 text-xs" style={{ color: statusColor(s.status) }}>{s.status}</span>{s.reviewVerdict && <span className="ml-2 text-xs text-[var(--dim)]">上次审片：{s.reviewVerdict}{s.reviewNote ? ` · ${s.reviewNote}` : ""}</span>}</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <figure>{master ? <img src={master.url} alt="定妆母图（审片基准）" className="aspect-[3/4] w-full rounded-lg border border-[var(--border)] object-cover" /> : <div className="flex aspect-[3/4] w-full items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--dim)]">母图未选定</div>}<figcaption className="mt-1 text-center text-xs text-[var(--dim)]">定妆母图</figcaption></figure>
                <figure>{product ? <img src={product.url} alt="产品图（审片基准）" className="aspect-[3/4] w-full rounded-lg border border-[var(--border)] object-cover" /> : <div className="flex aspect-[3/4] w-full items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--dim)]">产品图未上传</div>}<figcaption className="mt-1 text-center text-xs text-[var(--dim)]">产品图</figcaption></figure>
                <figure>
                  {frame ? <button onClick={() => selectM.mutate(frame.id)} aria-label={`镜头 ${i + 1} 抽帧`} className="block w-full"><img src={frame.url} alt={`镜头 ${i + 1} 视频抽帧`} className="aspect-[3/4] w-full rounded-lg border border-[var(--border)] object-cover" /></button>
                    : <div className="flex aspect-[3/4] w-full items-center justify-center rounded-lg border border-dashed border-[var(--border)] text-xs text-[var(--dim)]">还没传抽帧</div>}
                  <figcaption className="mt-1 text-center text-xs text-[var(--dim)]">本镜抽帧{frames.length > 1 ? `（共 ${frames.length} 张，点图切换采用）` : ""}</figcaption>
                </figure>
              </div>
              {frames.length > 1 && (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {frames.map((a, fi) => <button key={a.id} onClick={() => selectM.mutate(a.id)} aria-label={`采用镜头 ${i + 1} 的抽帧 ${fi + 1}`} className={`overflow-hidden rounded border-2 ${a.selected ? "border-[var(--accent)]" : "border-transparent"}`}><img src={a.url} alt={`镜头 ${i + 1} 抽帧 ${fi + 1}`} className="h-12 w-auto object-cover" /></button>)}
                </div>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <button className={btnAccent} disabled={missing.length > 0 || composing} aria-label={`生成镜头 ${i + 1} 的三图对比图`}
                  onClick={() => { if (frame && master && product) compareM.mutate({ shot: s, index: i, items: [{ label: "本镜抽帧", url: frame.url }, { label: "定妆母图", url: master.url }, { label: "产品图", url: product.url }] }); }}>
                  {composing ? "正在拼图…" : compare ? "重新生成三图对比图" : "生成三图对比图"}
                </button>
                {missing.length > 0 && <span className="text-xs text-[var(--dim)]">三张都齐了才能拼成一张：还缺{missing.join("、")}</span>}
                {compare && <a className="text-sm text-[var(--accent)] underline" href={compare.url} download={`镜头${i + 1}-${s.title}-三图对比.png`}>下载对比图</a>}
              </div>
              {compare && (
                <figure className="mt-2">
                  <img src={compare.url} alt={`镜头 ${i + 1} 三图对比图：本镜抽帧、定妆母图与产品图拼成一张`} className="w-full rounded-lg border border-[var(--border)]" />
                  <figcaption className="mt-1 text-center text-xs text-[var(--dim)]">三图对比图（已拼成一张：本镜抽帧 · 定妆母图 · 产品图）</figcaption>
                </figure>
              )}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <ImageUploadButton label="上传抽帧" onFile={(f) => uploadM.mutate({ file: f, kind: "frame", shotId: s.id })} />
                <label className="text-sm" htmlFor={`rv-verdict-${s.id}`}>结论</label>
                <select id={`rv-verdict-${s.id}`} className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-sm" value={d.verdict} onChange={(e) => setDraft(s, { verdict: e.target.value })}>
                  <option>未审</option><option>通过</option><option>人脸走样</option><option>产品走样</option><option>台词或口音问题</option><option>动作或手部穿帮</option><option>其他问题</option>
                </select>
                <input {...FIELDS.addReviewRule.ruleText} aria-label={`镜头 ${i + 1} 审片意见`} className="min-w-40 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-sm" placeholder="意见，如：她看起来太精致了" value={d.note} onChange={(e) => setDraft(s, { note: e.target.value })} />
                <button className={btn} disabled={saveShotM.isPending} onClick={() => saveShotM.mutate({ id: s.id, verdict: d.verdict === "未审" ? "" : d.verdict, note: d.note })}>保存结论</button>
                <button className={btn} disabled={!d.note.trim() && d.verdict === "通过"} onClick={() => addRuleM.mutate({ step: "视频生成", ruleText: d.note.trim() || d.verdict, sourceLabel: `镜头「${s.title}」` })}>记为规则</button>
              </div>
            </div>
          );
        })}
        {shots.length === 0 && <p className="text-sm text-[var(--dim)]">暂无分镜，先到策划台生成分镜。</p>}
      </div>

      <div className="mt-4 border-t border-[var(--border)] pt-3">
        <h4 className="text-sm font-semibold">审片规则与各步校准进度</h4>
        <ul className="mt-2 grid gap-1.5">
          {REVIEW_STEPS.map((step) => {
            const p = progOf(step);
            return (
              <li key={step} className="flex flex-wrap items-center gap-2 rounded-lg bg-[var(--surface2)] px-2.5 py-2 text-sm">
                <span className="font-medium">{step}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs ${p.delegated ? "bg-[var(--accent)] text-white" : "bg-[var(--surface)] text-[var(--dim)]"}`}>{p.delegated ? "已交自动审片" : `人工确认中 · 连续无新问题 ${p.cleanStreak}/2 条`}</span>
                <button className={btn} onClick={() => cleanM.mutate(step)}>本步本片无新问题 ✓</button>
                <span className="text-xs text-[var(--dim)]">这一部片子在「{step}」没被挑出新问题时点它；攒满 2 条自动转自审。一旦记新规则，该步计数清零、退回人工。</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="text-sm" htmlFor="rule-step">新规则属于</label>
          <select id="rule-step" className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-sm" value={newRule.step} onChange={(e) => setNewRule({ ...newRule, step: e.target.value })}>{REVIEW_STEPS.map((s) => <option key={s}>{s}</option>)}</select>
          <input {...FIELDS.addReviewRule.ruleText} aria-label="新审片规则" className="min-w-52 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-sm" placeholder="把意见写成能逐条检查的规则，如：人物不能有精修感，皮肤要有自然纹理和小瑕疵" value={newRule.text} onChange={(e) => setNewRule({ ...newRule, text: e.target.value })} />
          <button className={btnAccent} onClick={() => { if (!newRule.text.trim()) { setRuleError("先把规则写下来"); return; } setRuleError(""); addRuleM.mutate({ step: newRule.step, ruleText: newRule.text.trim(), sourceLabel: "手动记录" }, { onSuccess: () => setNewRule({ ...newRule, text: "" }) }); }}>＋ 记一条规则</button>
        </div>
        {ruleError && <p className="mt-1 text-xs text-[#b91c1c]">{ruleError}</p>}
        <ul className="mt-2 grid gap-1.5">
          {rules.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border)] px-2.5 py-2 text-sm">
              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[var(--accent)]">{r.step}</span>
              <span className="flex-1">{r.ruleText}</span>
              {r.sourceLabel && <span className="text-xs text-[var(--dim)]">{r.sourceLabel} · {new Date(r.createdAt).toLocaleDateString("zh-CN")}</span>}
              <button className="text-xs text-[var(--accent)] underline" aria-label={`删除规则：${r.ruleText}`} onClick={() => delRuleM.mutate(r.id)}>删除</button>
            </li>
          ))}
          {rules.length === 0 && <li className="text-sm text-[var(--dim)]">暂无规则。审片时每提一条意见就记一条，规则会写进制作任务单，生成与审片时逐条对照。</li>}
        </ul>
      </div>
    </article>
  );
}

/* ---------------- 5. 成片区 ---------------- */
function FinaleZone({ project, onToast }: { project: Project | null; onToast: (m: string) => void }) {
  const shotsQ = useQuery({ queryKey: ["shots", project?.id], queryFn: () => api.listShots({ projectId: project!.id }), enabled: !!project });
  const shots = shotsQ.data?.shots ?? [];
  const [wantComfy, setWantComfy] = useState(false);
  const exportM = useMutation({
    mutationFn: (kind: "tasksheet" | "comfy") => api.exportMarkdown({ projectId: project!.id, kind }),
    onSuccess: (r) => { downloadText(r.filename, r.markdown); onToast("已导出：" + r.filename); },
  });
  if (!project) return <p className="text-sm text-[var(--dim)]">先在上方新建或选择一个项目。</p>;
  const total = shots.reduce((a, s) => a + s.durationSec, 0);
  const done = shots.filter((s) => s.status === "已完成").length;
  const entryOf = (m: string) => m === "Muse Video" ? "Muse 应用 / apimodels.app 的 Muse Video API" : `${m} 官方生成入口`;
  return (
    <section aria-label="成片区">
      <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[{ k: "镜头总数", v: `${shots.length}` }, { k: "总时长", v: `${total} 秒` }, { k: "已完成片段", v: `${done} / ${shots.length}` }, { k: "画幅", v: project.aspect }].map((s) => (
          <div key={s.k} className={`${card} p-3 text-center`}><p className="font-mono2 text-xl font-semibold">{s.v}</p><p className="text-xs text-[var(--dim)]">{s.k}</p></div>
        ))}
      </div>
      <p className="mb-3 rounded-lg bg-[var(--accent-soft)] p-3 text-sm">视频片段不在本空间内生成：按下方每一镜的执行入口到对应模型执行，回来在策划台把状态改成「已完成」，进度会自动汇总到这里。</p>

      <div className="grid gap-3 lg:grid-cols-2">
        <article className={`${card} p-4`}>
          <h3 className="font-semibold">分镜与生成入口汇总</h3>
          <ul className="mt-2 grid gap-2">
            {shots.map((s, i) => (
              <li key={s.id} className="rounded-lg bg-[var(--surface2)] p-2.5 text-sm">
                <span className="font-medium">镜头 {i + 1} · {s.title}</span>
                <span className="font-mono2 ml-2 text-xs" style={{ color: statusColor(s.status) }}>{s.status}</span>
                <span className="mt-0.5 block text-xs text-[var(--dim)]">关键帧/参考图：{s.refNote || "待准备"}｜执行入口：{entryOf(s.modelTarget)}</span>
                <button className="mt-1 text-xs text-[var(--accent)] underline" aria-label={`复制成片区提示词：${s.title}`} onClick={async () => onToast(await copyText(s.prompt) ? "提示词已复制，去执行入口粘贴生成" : "复制失败")}>复制提示词去生成</button>
              </li>
            ))}
            {shots.length === 0 && <li className="text-sm text-[var(--dim)]">暂无分镜。</li>}
          </ul>
        </article>
        <article className={`${card} p-4`}>
          <h3 className="font-semibold">字幕汇总</h3>
          <ul className="mt-2 grid gap-1.5 text-sm">
            {shots.filter((s) => s.subtitle).map((s) => <li key={s.id} className="rounded-lg bg-[var(--surface2)] px-2.5 py-2">「{s.title}」{s.subtitle}</li>)}
            {shots.every((s) => !s.subtitle) && <li className="text-[var(--dim)]">暂无字幕，在策划台逐镜补充。</li>}
          </ul>
          <h3 className="mt-4 font-semibold">配音汇总</h3>
          <ul className="mt-2 grid gap-1.5 text-sm">
            {shots.filter((s) => s.voiceover).map((s) => <li key={s.id} className="rounded-lg bg-[var(--surface2)] px-2.5 py-2">「{s.title}」{s.voiceover}</li>)}
            {shots.every((s) => !s.voiceover) && <li className="text-[var(--dim)]">暂无配音台词。</li>}
          </ul>
        </article>
      </div>

      <ReviewPanel project={project} shots={shots} onToast={onToast} />

      <div className={`${card} mt-4 p-4`}>
        <h3 className="font-semibold">导出交付物</h3>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button className={btnAccent} disabled={!shots.length} onClick={() => exportM.mutate("tasksheet")}>导出制作任务单（Markdown）</button>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4" checked={wantComfy} onChange={(e) => setWantComfy(e.target.checked)} /> 需要 ComfyUI 任务清单</label>
          {wantComfy && <button className={btn} disabled={!shots.length} onClick={() => exportM.mutate("comfy")}>导出 ComfyUI 准备任务清单</button>}
        </div>
        <p className="mt-2 text-xs text-[var(--dim)]">制作任务单逐镜写明：画面、运镜、时长、配音、字幕、关键帧、执行入口、状态与各模型版提示词。ComfyUI 清单只列准备项与核对项，未经核实的节点参数一律标「待核实」。</p>
      </div>
    </section>
  );
}
