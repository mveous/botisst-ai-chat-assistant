# AI Image Generator

`admin.php?page=baca-images`. Models are discovered from the provider; features follow the model.

| Kind | Generate | Edit / reference | Mask | Transparent | Seed |
|---|---|---|---|---|---|
| OpenAI gpt-image-* | yes (1:1, 3:2, 2:3, quality, png/jpeg/webp, n<=10) | yes | yes | yes | no |
| OpenAI dall-e-3 / 2 | yes | no | no | no | no |
| Gemini image models | yes (10 ratios) | yes (prompt-based) | no | no | yes |
| Imagen | yes (5 ratios, n<=4) | no | no | no | no |

Upscaling is not offered: none of the supported provider APIs provide it. The negative prompt is a prompt-level "Avoid:" clause (no native field exists). Styles are editable prompt wording. Cancel stops waiting; the provider may still bill the request.

Storage: history files live in `uploads/botisst-ai/` (unguessable names); "Save to Media Library" creates a real attachment (title/alt/caption/description, optionally AI-written). Deleting history never deletes attachments.
