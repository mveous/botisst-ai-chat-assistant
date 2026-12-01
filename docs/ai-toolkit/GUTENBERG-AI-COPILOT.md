# Gutenberg AI Copilot

Loaded only on post-editor screens for users with the Copilot capability. Entry points: sidebar (`PluginSidebar`), block toolbar AI menu (`editor.BlockEdit` filter), command palette (`@wordpress/commands`).

20 writing actions, 10 SEO helpers, 10 tones + custom, language, explicit context checkboxes (selection, block, title, excerpt, post, knowledge): only ticked context is sent. Results are previewed; actions: replace selection/block, insert before/after/as new blocks, copy, regenerate, discard. Markdown -> escaped HTML -> `wp.blocks.rawHandler`; invalid blocks are dropped. Edits use block-editor dispatch, so undo/redo applies. It never replaces the whole post or publishes. SEO plugin fields are never overwritten (guidance only); core title/excerpt/slug are applied only on an explicit click. Images reuse `ai/images/*` and save to the Media Library (Image block, Cover block, featured image).
