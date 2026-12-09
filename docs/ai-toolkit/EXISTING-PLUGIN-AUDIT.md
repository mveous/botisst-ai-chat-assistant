# Existing plugin audit (Botisst 1.0.2)

**Stack:** PHP singleton (`BACA_Chat_Assistant`), min PHP 7.4; React admin dashboard + frontend widget built with `@wordpress/scripts` (webpack entries `admin/baca-dashboard`, `frontend/baca-frontend`); gulp zip task; `.distignore`.

**AI layer:** `wordpress/wp-ai-client` + `ai-provider-for-openai` / `-google` (bundled under `includes/ai-providers`). On WordPress 7.x the core `wp_ai_client_prompt` / `php-ai-client` is used. Providers are registered on `init`. **No streaming** existed; the chatbot makes blocking calls (`BACA_Chat_Controller::call_ai_api`).

**Keys and models:** `BACA_Key_Store::get_provider_key()` (core connector options on WP 7, `wp_ai_client_provider_credentials` otherwise) and `get_models()` (SDK model directory, cached 1 h).

**Settings:** one option `baca_chat_assistant_settings` (`models`, `chatbot`, `display`, `rag`, `mcp_servers`), autoload off. REST namespace `baca/v1`; admin routes use `manage_options`; public `/chat` uses the `read` capability or a REST nonce plus a per-IP rate limit.

**RAG:** `BACA_RAG_Engine` -> `BACA_Embedding_Manager`, `BACA_Retriever` -> vector DB factory (SQLite / Pinecone). Tables `baca_rag_documents`, `baca_rag_chunks`, `baca_embeddings`, `baca_rag_metadata`; chat sessions in `baca_sessions`.

**UI:** single-page React dashboard with hash tabs; CSS tokens `--baca-*`; classes such as `baca-btn`, `baca-toggle`, `baca-instructions-card`.

**Free/Pro:** none, everything is free.

**Reused:** key store, SDK model directory and provider registry, RAG engine/retriever, settings option, REST conventions, dashboard design tokens.
**Gaps filled:** streaming, image generation/editing, per-user conversations, module toggles, editor integration.
