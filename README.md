# PESPL website

Marketing site + enquiry form for PESPL (BIODRUM® STP / ETP / WTP).

**Stack:** React 19 · TypeScript · Vite · React Router · Tailwind CSS v4 · shadcn/ui (Radix) · Supabase · deployed on Vercel.

```
api/enquiry.ts          Vercel Function — validates + stores enquiries (service-role key, server only)
src/routes.tsx          Route table (every page is lazy-loaded)
src/routes/*.tsx        Pages
src/components/site/    Layout, header/footer, form, error boundary, motion helpers
src/lib/data.ts         Tiny Suspense data cache (replaces TanStack Query)
src/lib/public-data.ts  Supabase reads for public pages (RLS exposes published rows only)
src/lib/assets.ts       Image/PDF helpers + repair of legacy /__l5e/ URLs stored in the database
src/content/            Bundled site copy (Phase 1 content)
supabase/migrations/    Database schema + seed (unchanged)
scripts/fetch-assets.mjs  One-off: download images/PDFs from the old Lovable site into /public
```

## 1. Local setup

```bash
npm install
cp .env.example .env        # then fill in SUPABASE_SERVICE_ROLE_KEY (see below)
npm run assets:fetch -- https://YOUR-APP.lovable.app   # one-time, see "Images" below
npm run dev                 # http://localhost:5173  (site + public pages)
```

The enquiry form posts to `/api/enquiry`, which `vite dev` does not run. To test the form locally use:

```bash
npx vercel dev              # runs the site and the /api function together
```

Checks: `npm run typecheck` · `npm run lint` · `npm test` · `npm run build`

## 2. Images and PDFs (important)

The Lovable export contained only small pointer files (`*.asset.json`), **not the real images**.
Pages now load them from `public/images`, `public/images/web` and `public/docs`.

* While the old Lovable site is still online, run once:
  `npm run assets:fetch -- https://YOUR-APP.lovable.app` (safe to re-run; it skips files you already have and lists any it could not download).
* Anything that fails can be dropped in manually using the filenames in `scripts/assets-manifest.json`.
* Image URLs saved *inside the database* (`/__l5e/assets-v1/<id>/<file>`) are repaired automatically at read time by `src/lib/assets.ts`, so no data migration is needed.

## 3. Deploy to Vercel

1. Push this folder to a Git repo and **Import Project** in Vercel (framework preset: *Vite* — detected from `vercel.json`).
2. Add **Environment Variables** (Production + Preview):

| Name | Value | Exposed to browser? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | your Supabase project URL | yes (public) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` key | yes (public, protected by RLS) |
| `SUPABASE_URL` | same project URL | no |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → *service_role / secret* key | **no — never prefix with `VITE_`** |

3. Deploy. `vercel.json` already contains the SPA fallback rewrite, security headers and cache rules.

## 4. Blogs, AI assistant and Google Analytics

**Blogs.** `/blogs` and `/blogs/:slug`. Starter articles live in `src/content/blogs.ts`. Optional: run `supabase/migrations/20261127010000_blog_posts.sql`, then add rows to `blog_posts` with `publication_status = 'published'`; they are merged over the bundled articles by slug. Body format: blank line between paragraphs, `## ` for headings, `- ` for bullet lines.

**AI assistant.** Floating chat button on every page. Without any setup it answers from built-in site knowledge (`src/lib/bot-knowledge.ts`), free and instant. To switch on Claude-powered answers, add `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`) in Vercel environment variables; `api/chat.ts` is rate limited and the widget falls back to the built-in answers if the call fails. The assistant has no microphone or voice features.

**Google Analytics (free).** Create a GA4 property, copy the Measurement ID (`G-XXXXXXXXXX`) and set `VITE_GA4_ID` in Vercel (or `site_settings.analytics.ga4_id` in Supabase). Page views are sent on every route change, plus `blog_view`, `chat_open`, `chat_message` and `click_whatsapp` events. Use `VITE_GTM_ID` instead if you manage tags in Google Tag Manager.

## 5. Project notes (carried over)

* Public copy lives in `src/content/site.ts` (draft) and `src/content/official.ts` (from pesplworld.com). Pages should read through those modules instead of hard-coding text.
* Unverified claims stay out of public copy until PESPL approves them. See `roadmap.md` for the open items.
* Settings from the `site_settings` table are merged over built-in defaults, and contact details always come from `src/content/site.ts`.
* SEO is client-side (`useSeo` sets title/meta per route). If search-engine indexing of product pages becomes a priority, add prerendering (e.g. `vite-react-ssg`) later.
