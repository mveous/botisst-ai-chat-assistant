# Implementation plan

1. Shared layer (`includes/ai/`): settings, versioned schema, provider adapters, service, knowledge, REST, loader.
2. Playground, then Images, Workspace, Copilot (each a separate webpack entry, loaded only on its own screen).
3. Dashboard "AI Toolkit" tab (module toggles, defaults, limits, permissions, usage).
4. Tests: PHP integration harness against live WordPress (REST dispatch), mock SSE provider, HTTP-level SSE/CSRF check, ESLint, production build.
5. Docs, readme/changelog, release ZIP through the existing gulp task.

Decisions: direct HTTPS adapters for text (the bundled SDK has no streaming and sends `max_tokens`, which o-series/gpt-5 models reject); the SDK is still used for model/capability discovery. Image calls use the official REST APIs (generations/edits, Gemini `generateContent`, Imagen `predict`).
