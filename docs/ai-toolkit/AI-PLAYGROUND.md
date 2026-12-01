# AI Playground

Botisst -> AI Playground (`admin.php?page=baca-playground`). Three collapsible panels:
* Configuration: provider/model, parameters (only shown if the model supports them), knowledge settings, presets.
* Chat: streaming, stop, regenerate, edit and resend, copy, Markdown/code/tables, attachments (button, drag-drop, paste), full screen.
* Analytics: provider/model, tokens, estimated cost, response time, retrieval time, sources with scores, sanitized error.

Knowledge sources: vector index, live WordPress content (any public post type, including WooCommerce products), chatbot knowledge text (admins only). Limit and similarity threshold are configurable; every chunk is access-checked. "Test retrieval" and "Compare with / without knowledge" are included.

Prompt library: 10 built-in templates, custom CRUD, duplicate, search, categories, JSON import/export. Presets and "Load chatbot config".
