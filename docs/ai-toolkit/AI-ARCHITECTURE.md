# AI architecture

UI (React) -> REST `baca/v1/ai/*` -> `BACA_AI_REST` ->
* `BACA_AI_Service`: normalize -> adapter -> HTTP/SSE -> usage log
* `BACA_AI_Knowledge`: RAG engine + WordPress content, access-checked
* `BACA_AI_Images`: generate / edit / history / Media Library
* `BACA_AI_Copilot`: action catalogue and prompt builder
* `BACA_AI_Store`: prompts, presets, conversations, folders, assistants (per user)

* **Providers:** `BACA_AI_Provider_Adapter` (OpenAI, Google). Add providers with the `baca_ai_register_providers` filter; an adapter can return its own model list via `list_models()`.
* **Capabilities:** from SDK metadata (text/image/vision) plus per-model rules (`text_params()`, `BACA_AI_Images::model_capabilities()`). Unsupported parameters are dropped server-side and reported (`dropped_params`).
* **Keys:** only `BACA_Key_Store`; never sent to the browser; sent upstream in headers only.
* **Streaming:** cURL + SSE (`event: meta|delta|done|error`); the upstream request is aborted when the client disconnects; a stream that ends without a finish reason / `[DONE]` is reported as interrupted.
* **Cost:** per-1M-token table, filter `baca_ai_pricing`; unknown model or missing usage shows "Unavailable".
* **Context:** `fit_context()` drops the oldest turns (filter `baca_ai_context_budget`).
* **Rate limit:** per user per minute (setting).
* **Errors:** `BACA_AI_Exception` codes: invalid_api_key, missing_api_key, insufficient_credits, provider_rate_limited, rate_limited, model_not_found, bad_request, timeout, network_error, empty_response, content_blocked, stream_interrupted.
* **Hooks:** `baca_ai_module_enabled`, `baca_ai_module_capability`, `baca_ai_register_providers`, `baca_ai_pricing`, `baca_ai_image_cost`, `baca_ai_context_budget`, `baca_ai_stream_curl_options`.
