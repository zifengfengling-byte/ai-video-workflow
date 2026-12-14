DROP TABLE IF EXISTS entries;
--> statement-breakpoint
CREATE TABLE library_prompts (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  category_en TEXT NOT NULL DEFAULT '',
  language TEXT NOT NULL DEFAULT '',
  aspect TEXT,
  seconds REAL,
  needs_reference INTEGER NOT NULL DEFAULT 0,
  author TEXT NOT NULL,
  date TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  also_posted_by TEXT NOT NULL DEFAULT '[]',
  text_status TEXT NOT NULL DEFAULT 'excerpt',
  prompt_text TEXT NOT NULL DEFAULT '',
  full_length_chars INTEGER,
  structure TEXT,
  usage_note TEXT,
  page TEXT NOT NULL DEFAULT '',
  synced_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  idea TEXT NOT NULL,
  script_text TEXT NOT NULL DEFAULT '',
  art_direction TEXT NOT NULL DEFAULT '',
  aspect TEXT NOT NULL DEFAULT '9:16',
  is_example INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE shots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  project_id INTEGER NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL DEFAULT '',
  visual TEXT NOT NULL DEFAULT '',
  camera_move TEXT NOT NULL DEFAULT '',
  duration_sec REAL NOT NULL DEFAULT 3,
  voiceover TEXT NOT NULL DEFAULT '',
  subtitle TEXT NOT NULL DEFAULT '',
  prompt TEXT NOT NULL DEFAULT '',
  ref_note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT '待生成',
  model_target TEXT NOT NULL DEFAULT 'Muse Video',
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE model_rewrites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  shot_id INTEGER NOT NULL,
  model_name TEXT NOT NULL,
  rewritten_prompt TEXT NOT NULL,
  params_note TEXT NOT NULL DEFAULT '待核实',
  created_at INTEGER NOT NULL
);
