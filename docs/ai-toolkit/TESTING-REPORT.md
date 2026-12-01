# Testing report (honest status)

Environment: Local WP 7.1.5, PHP 8.2.35, MySQL 8.4.

* **PHP integration (live WordPress, REST dispatch): 54/54 pass.** Permissions, isolation, settings validation, module toggle, prompts, conversations/folders/assistants, input validation, retrieval ACL, Copilot permission. It found and I fixed one fatal (`is_numeric` used as a validate callback under PHP 8).
* **Provider/streaming (local mock OpenAI-compatible server through the real adapter + cURL): 39/39 pass.** Incremental SSE, usage, parameter gating, o-series request shape, 401/402/404/429, empty/length, truncated stream (bug found and fixed), timeouts (blocking and stream), rate limit, context trimming, redaction.
* **HTTP (nginx/PHP-FPM):** SSE arrives progressively (24-335 ms), blocking chat works, CSRF and unauthenticated requests are rejected.
* ESLint on new code: clean except stylistic JSDoc / nested-ternary rules (the existing code base has 84 problems). Production build: OK.

**Not verified:**
* Live provider calls: the Google key on the dev site is rejected (401 "API key not valid") and there is no OpenAI key, so real text/stream/image/edit output from OpenAI or Gemini is untested.
* The React UIs were not exercised in a browser (browser login was not permitted in the test session). The Gutenberg integration (selection replace, undo/redo, toolbar, command palette) is untested.
* No PHPUnit/Playwright suites, WP Plugin Check, PHPCS, multisite, Elementor/WooCommerce/caching-plugin runs, or PHP 7.4 / older WordPress runs.
