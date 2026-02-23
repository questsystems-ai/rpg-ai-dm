# RPG Auto-DM — Image Forge 🧙 Dev Briefing

## Stack
- Framework: Next.js 14 (App Router), TypeScript
- Image Gen API: fal.ai (FAL_KEY in .env.local)
- Database: Supabase
- Styling: Inline CSS-in-JS string injected via style tag in page component
- Fonts: Cinzel, Crimson Text, IBM Plex Mono (Google Fonts)

## Key Files
- app/playground/page.tsx — Main Image Forge UI ~1200 lines. Prompt builder, artist tabs, vibe picker, face graft, generation.
- app/api/playground/route.ts — Server-side fal.ai proxy. Image gen + optional two-phase face-swap.
- app/api/characters/route.ts — Fetches characters from Supabase for character picker.

## Architecture Notes
- Images are ephemeral, fal.ai CDN URLs only, never stored
- Face graft is two-phase: generate portrait then fal-ai/face-swap with user photo
- Artist system: 4 tabs (Fantasy/Grimdark/Sci-Fi/Misc), 35 artists, hybrid multi-select blending
- Vibe/tone: multiselect checkbox dropdown, keywords prepended to prompt
- Models currently wired: FLUX.1 Dev, FLUX.1 Schnell, SDXL

## Pending Work
- Add image models: FLUX1.1 Pro (fal-ai/flux-pro/v1.1), FLUX1.1 Pro Ultra (fal-ai/flux-pro/v1.1-ultra), SD 3.5 Large (fal-ai/stable-diffusion-v35-large), Recraft V3 (fal-ai/recraft/v3/text-to-image), Sana (fal-ai/sana), Imagen4 (fal-ai/imagen4/preview)
- Image-to-video animation panel: Kling 2.1 Pro (fal-ai/kling-video/v1.6/pro/image-to-video) or WAN 2.1 (fal-ai/wan-i2v). Character selection screen feel.
- New route: app/api/playground/animate/route.ts

## fal.ai Payload Notes
- FLUX family: { prompt, image_size: {width, height}, num_images, seed }
- SDXL: adds negative_prompt
- FLUX Pro: uses aspect_ratio string instead of pixel dims
- Recraft V3: adds style param (realistic_image, digital_illustration, etc.)
- Image-to-video: { image_url, prompt } returns video.url, long-running, use queue

## Env Vars
FAL_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY
