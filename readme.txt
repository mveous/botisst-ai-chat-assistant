=== Botisst - AI Chat Assistant ===
Contributors: deep7197, mveous
Tags: chatbot, ai chatbot, ai assistant, ai image generator, ai writing
Requires at least: 6.9
Tested up to: 7.2
Stable tag: 1.1.0
Requires PHP: 7.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

AI chatbot trained on your content, plus an AI toolkit: playground, image generator, AI workspace and Gutenberg copilot.

== Description ==

Botisst is an AI chatbot plugin for WordPress that lets you build an intelligent OpenAI and Gemini powered chatbot for your website. Train the chatbot using your own text, web pages, posts, pages, and products with built-in Retrieval-Augmented Generation (RAG). Botisst helps automate customer support, answer visitor questions, and provide instant AI assistance without relying on third-party chatbot platforms.

Botisst includes an advanced Retrieval-Augmented Generation (RAG) engine built right in. You can train the AI on your own content by adding text snippets, website URLs, and existing WordPress pages or posts. Your knowledge base is securely indexed and stored using either a built-in local SQLite vector database (zero configuration required) or Pinecone (for scalable cloud storage).

Beyond the chatbot, Botisst includes an **AI Toolkit** for site owners and editors: an AI Playground to test prompts and your knowledge base, an AI Image Generator that saves straight to the Media Library, an AI Workspace for AI chat inside WordPress admin, and an AI Copilot inside the block editor. Every tool reuses the same OpenAI or Gemini API keys, and AI Usage shows the requests, tokens, and estimated cost of each.

= Key Features =
* **Multiple LLM Providers**: Connect directly and securely to OpenAI or Google Gemini. Switch providers or models in seconds.
* **Train Your AI Chatbot (RAG)**: Feed the chatbot custom text snippets, website links, and your WordPress posts, pages, and products. The built-in Retrieval-Augmented Generation (RAG) engine scans and indexes knowledge to provide accurate answers.
* **Advanced Vector Databases**: Out-of-the-box support for a local SQLite vector store, or integrate with cloud services like Pinecone.
* **Modern AI Chat Widget**: Snappy, beautiful admin dashboard (with a live chat preview) and a performant, non-blocking floating front-end widget.
* **Elementor Page Builder Support**: Easily embed and customize your AI Assistant using the custom Elementor widget.
* **Flexible Shortcode Integration**: Use the `[botisst_ai]` shortcode to easily render the chat interface inline on any page or post.
* **Visitor Conversations**: Search, review, and export (CSV) visitor chat transcripts directly from the WordPress admin panel.
* **Context & Memory Optimization**: Smart backend token optimization that automatically keeps context history concise, saving you API costs.

= AI Toolkit =
* **AI Playground**: Test providers, models, parameters, and system prompts side by side. Use the prompt library, save presets, and query your knowledge base to see the retrieved sources, similarity scores, response time, tokens, and estimated cost.
* **AI Image Generator**: Create images from text or reference images, apply style presets, and edit images (instructions, variations, background replace/remove, inpainting, and outpainting where the model supports it). Keep a history and save any image to the Media Library with AI-written alt text.
* **AI Workspace**: A full AI chat inside WordPress admin with streaming replies, folders, pinning, favorites, archive, attachments, 12 preset assistants plus your own, WordPress content awareness, and export to TXT, Markdown, or JSON.
* **Gutenberg AI Copilot**: An editor sidebar, block toolbar action, and command palette actions for writing, rewriting, SEO suggestions, and image generation. Preview every result before inserting it.
* **AI Usage**: See requests, tokens, and estimated costs for the chatbot and every toolkit module.
* **Toolkit Settings**: Set conversation retention, turn on debug logging, and choose whether toolkit data is deleted on uninstall.

= Perfect For =

* AI chatbot for WordPress
* Customer support chatbot
* OpenAI chatbot
* Google Gemini chatbot
* AI website assistant
* Knowledge base chatbot
* FAQ chatbot
* WooCommerce chatbot

Train your WordPress AI chatbot using:

* WordPress Posts
* WordPress Pages
* Custom post types
* Text snippets
* Website URLs
* FAQs
* WooCommerce products

### How to Get Your API Keys
To get started, you'll need an API key from one of the supported providers:
**OpenAI:** [Get your OpenAI API key here](https://platform.openai.com/api-keys)
**Google Gemini:** [Get your Gemini API key here](https://aistudio.google.com/app/apikey)

== Installation ==

Setting up Botisst takes less than 5 minutes:
1. **Upload & Install**: Search for "Botisst" in your WordPress admin under *Plugins > Add New*, or upload the plugin folder directly to `/wp-content/plugins/`.
2. **Activate**: Click **Activate** on your Plugins screen.
3. **Run Setup Wizard**: Upon activation, you will automatically be redirected to the quick Setup Wizard.
4. **Configure Requirements**: Follow the guided steps to link your OpenAI or Google Gemini API key and choose your database.
5. **Launch!**: Once setup is complete, customize how the chatbot looks, turn on **Enable Site-wide Chatbot** under *Display Rules*, and you're good to go!
6. **Explore the AI Toolkit**: Open *Botisst > AI Toolkit* to use the Playground, Image Generator, and Workspace, or open any post in the block editor to use the AI Copilot.

= Why Choose Botisst? =
Unlike many AI chatbot plugins, Botisst connects directly to your own OpenAI or Google Gemini account. There are no monthly platform fees, no external chatbot service, and no vendor lock-in. Your AI chatbot runs entirely on your own API keys while giving you full control over costs, privacy, and customization.

== Frequently Asked Questions ==

= Do I need a paid subscription to use this? =
No monthly fees! You only pay for what you use directly through your OpenAI or Google Gemini developer accounts. Both use pay-as-you-go pricing, and Google Gemini also offers a free tier.

= Can I put the chat inside a page instead of a floating bubble? =
Absolutely. Just paste the `[botisst_ai]` shortcode anywhere on a page or post, and the chat interface will load inline right where you put it.

= Where is my data sent? =
Your chat messages are sent directly to the AI provider you configure (OpenAI or Google Gemini) to generate responses. Botisst does not route your requests through its own or any other intermediary servers. If you choose Pinecone as your vector database, your knowledge base content (as embeddings) is also stored with Pinecone. AI Toolkit prompts, attachments and images are sent to the provider you choose in the same way.

= Do the AI Toolkit tools need a separate API key? =
No. The Playground, Image Generator, Workspace, and Gutenberg Copilot all reuse the OpenAI or Gemini API key you added for the chatbot.

= Which models can edit images? =
Image editing needs an image model that supports it, such as OpenAI image models (masks, inpainting) or a Gemini image model. Botisst detects each model's capabilities and only shows the options it supports.

= Are generated images added to my Media Library automatically? =
No. Images are only saved to the Media Library when you click save.

= How can I track what the AI costs me? =
Open *Botisst > AI Usage* to see requests, tokens, and estimated costs for the chatbot and every AI Toolkit module.

### A Friendly Disclaimer
Because our chatbot uses language models (like OpenAI and Gemini), it might occasionally write things that aren't 100% accurate. We recommend keeping an eye on your prompt instructions and double-checking important info.

### Privacy & Terms
If you'd like to learn more about how OpenAI and Google handle data, check out their official terms:
* [OpenAI Privacy Policy](https://openai.com/policies/row-privacy-policy/)
* [OpenAI Terms of Use](https://openai.com/policies/row-terms-of-use/)
* [Google Gemini Privacy Policy](https://safety.google/intl/en_in/products/gemini/)
* [Google Gemini API Terms](https://ai.google.dev/gemini-api/terms)

== Screenshots ==

1. Botisst Setup Wizard.
2. Botisst Settings Dashboard.
3. Botisst Chat Widget on front-end.
4. AI Playground.
5. AI Image Generator.
6. AI Workspace.
7. Gutenberg AI Copilot in the block editor.

== Changelog ==

= 1.1.0 =
* New: AI Playground – test providers, models, parameters, system prompts, prompt library, saved presets and your knowledge base (with retrieved sources, similarity scores, timing, tokens and estimated cost).
* New: AI Image Generator – text-to-image, reference images, editing (instructions, variations, background replace/remove, inpainting, outpainting where the model supports it), style presets, history, and one-click save to the Media Library with AI alt text.
* New: AI Workspace – AI chat inside WordPress admin with streaming, folders, pinning, favorites, archive, export (TXT/Markdown/JSON), assistants (12 presets + custom), attachments and WordPress content awareness.
* New: Gutenberg AI Copilot – sidebar, block toolbar action and command-palette actions for writing, SEO suggestions and image generation, with preview-before-insert.
* New: Shared AI service layer (provider adapters, capability detection, SSE streaming, usage tracking, rate limiting, standardized errors). Reuses the API keys you already added.
* New: AI Usage page – requests, tokens and estimated cost for the chatbot and every toolkit module.
* New: Toolkit Settings – conversation retention, debug logging and optional data cleanup on uninstall.
* New: Visitor Conversations – search and export chat transcripts to CSV.
* Improved: Botisst admin menu now has sub-pages (existing URLs keep working).
* Improved: Redesigned plugin dashboard, setup wizard and admin notices.

= 1.0.2 =
* Improved: Minor code improvements.

= 1.0.1 =
* Improved: Add setting to change bot placeholder.

= 1.0.0 =
* Initial stable release.
* React-based UI overhaul.