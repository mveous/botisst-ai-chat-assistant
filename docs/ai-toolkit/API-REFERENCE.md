# REST API (`/wp-json/baca/v1/ai/...`)

Auth: cookie + `X-WP-Nonce`. Permission = module enabled and the configured capability.

* `GET bootstrap`; `GET|POST settings` (admin); `GET usage` (admin)
* `POST chat` (JSON, or SSE when `stream:true`); `POST retrieve`; `GET chatbot-config`
* `GET|POST prompts`, `PUT|DELETE prompts/{id}`, `POST prompts/import`
* `GET|POST presets`, `DELETE presets/{id}`
* `POST images/generate`, `GET images/history`, `GET|POST images/styles`, `POST images/enhance`, `POST images/{id}/favorite|save|describe|featured`, `DELETE images/{id}`
* `GET|POST conversations`, `GET|PATCH|DELETE conversations/{id}`, `POST conversations/{id}/duplicate|title`, `GET conversations/{id}/export?format=txt|md|json`
* `GET|POST folders`, `PATCH|DELETE folders/{id}`; `GET|POST assistants`, `PATCH|DELETE assistants/{id}`
* `GET content/search`, `GET content/{id}`
* `GET copilot/config`, `POST copilot/run`

SSE events: `meta` (sources, retrieval, ids), `delta {text}`, `done {text, usage, cost, duration_ms, finish}`, `error {code, message}`.
