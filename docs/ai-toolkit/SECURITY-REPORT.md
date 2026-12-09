# Security report

Verified by automated tests (see TESTING-REPORT):
* anonymous and subscriber users are blocked on every AI route; admin-only settings/usage;
* CSRF: cookie authentication without a nonce is rejected (401);
* settings values are clamped/whitelisted;
* cross-user access to conversations, folders, assistants, prompts, exports and search returns 404;
* retrieval never returns private, draft or password-protected content to unauthorised users;
* attachments are validated from decoded content (finfo), size-capped, executables rejected;
* API keys never appear in responses; error text is redacted (`sk-`, `AIza`, Bearer); keys travel in headers only;
* provider URLs are fixed constants (no user-supplied URLs, so no SSRF surface);
* AI output is rendered through a React AST (no `dangerouslySetInnerHTML`, only http/https/mailto links); HTML conversion escapes text;
* retrieved or pasted content is delimited as untrusted data in prompts; AI output is never executed;
* prepared SQL; usage log stores no prompt text; per-user rate limit.

Known limits: provider keys stay in the existing plaintext option (pre-existing design); history image URLs are unguessable but not access-controlled; prompt injection cannot be fully prevented, so the AI has no write tools by design.
