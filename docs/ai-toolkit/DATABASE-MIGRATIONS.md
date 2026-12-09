# Database

Schema version option `baca_ai_schema_version` (currently 2; v2 drops the removed Prompt library table `ai_prompts`); `dbDelta` runs on activation and on `init` when behind (idempotent, additive). New tables (prefix `baca_`): `ai_presets`, `ai_images`, `ai_conversations`, `ai_messages`, `ai_folders`, `ai_assistants`, `ai_usage` (no prompt text). Existing tables are untouched; one new key `ai` inside the existing settings option.

Retention: a daily cron purges conversations (not pinned/favorite), unsaved image history and usage rows older than N days; never Media Library items. Uninstall removes AI data only if the administrator opted in (`uninstall.php`).
