import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const libraryPrompts = sqliteTable("library_prompts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  categoryEn: text("category_en").notNull().default(""),
  language: text("language").notNull().default(""),
  aspect: text("aspect"),
  seconds: real("seconds"),
  needsReference: integer("needs_reference").notNull().default(0),
  author: text("author").notNull(),
  authorUrl: text("author_url").notNull().default(""),
  videoUrl: text("video_url"),
  posterUrl: text("poster_url"),
  date: text("date").notNull().default(""),
  url: text("url").notNull(),
  alsoPostedBy: text("also_posted_by").notNull().default("[]"),
  textStatus: text("text_status").notNull().default("excerpt"),
  promptText: text("prompt_text").notNull().default(""),
  fullLengthChars: integer("full_length_chars"),
  structure: text("structure"),
  usageNote: text("usage_note"),
  page: text("page").notNull().default(""),
  syncedAt: integer("synced_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const syncLogs = sqliteTable("sync_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  syncedAt: integer("synced_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
  total: integer("total").notNull().default(0),
  added: integer("added").notNull().default(0),
  succeeded: integer("succeeded").notNull().default(0),
  skipped: integer("skipped").notNull().default(0),
  note: text("note").notNull().default(""),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  idea: text("idea").notNull(),
  scriptText: text("script_text").notNull().default(""),
  artDirection: text("art_direction").notNull().default(""),
  aspect: text("aspect").notNull().default("9:16"),
  researchProduct: text("research_product").notNull().default(""),
  researchAudience: text("research_audience").notNull().default(""),
  researchPain: text("research_pain").notNull().default(""),
  researchAlternative: text("research_alternative").notNull().default(""),
  scriptApproved: integer("script_approved").notNull().default(0),
  masterPrompt: text("master_prompt").notNull().default(""),
  masterStatus: text("master_status").notNull().default("未开始"),
  isExample: integer("is_example").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const shots = sqliteTable("shots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  title: text("title").notNull().default(""),
  visual: text("visual").notNull().default(""),
  cameraMove: text("camera_move").notNull().default(""),
  durationSec: real("duration_sec").notNull().default(3),
  voiceover: text("voiceover").notNull().default(""),
  subtitle: text("subtitle").notNull().default(""),
  prompt: text("prompt").notNull().default(""),
  refNote: text("ref_note").notNull().default(""),
  firstFramePrompt: text("first_frame_prompt").notNull().default(""),
  firstFrameStatus: text("first_frame_status").notNull().default("未做"),
  reviewVerdict: text("review_verdict").notNull().default(""),
  reviewNote: text("review_note").notNull().default(""),
  status: text("status", { enum: ["待生成", "已排队", "生成中", "已完成", "待核实"] }).notNull().default("待生成"),
  modelTarget: text("model_target").notNull().default("Muse Video"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const projectAssets = sqliteTable("project_assets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  shotId: integer("shot_id"),
  kind: text("kind").notNull(), // ref | master | firstframe | product | frame | compare
  blobKey: text("blob_key").notNull(),
  selected: integer("selected").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const reviewRules = sqliteTable("review_rules", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  step: text("step").notNull(),
  ruleText: text("rule_text").notNull(),
  sourceLabel: text("source_label").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const reviewProgress = sqliteTable("review_progress", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  projectId: integer("project_id").notNull(),
  step: text("step").notNull(),
  cleanStreak: integer("clean_streak").notNull().default(0),
  delegated: integer("delegated").notNull().default(0),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const modelRewrites = sqliteTable("model_rewrites", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  shotId: integer("shot_id").notNull(),
  modelName: text("model_name").notNull(),
  rewrittenPrompt: text("rewritten_prompt").notNull(),
  paramsNote: text("params_note").notNull().default("待核实"),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});
