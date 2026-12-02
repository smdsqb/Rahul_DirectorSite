# Brungi Rahul — Director's Slate

The personal portfolio + lesson platform for **Brungi Rahul**, assistant director.

- **Home** — cinematic portfolio: animated clapperboard hero, current production teaser (title sealed until release), about section, stats.
- **Set Notes** — Rahul's free text lessons on scriptwriting, directing and production. (They're *notes*, never "blogs".)
- **The Cutting Room** — the paid tier: deep-dive lessons shown locked with a blurred preview until memberships are switched on.
- **Rahul AI** — a Groq-powered AI chat available on every page. It answers filmmaking questions in Rahul's voice and refuses to give out Studio credentials.
- **The Studio** — Rahul's private posting room. **There is no link or lock icon anywhere on the site.** It exists only at a secret URL (see below).
- **Google AdSense** — loads and renders on every view **except the homepage**, as requested. Placeholders show until the AdSense IDs are configured.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion and Prisma (SQLite). Ships with a `vercel.json` ready for Vercel.

## Quick start (local)

```bash
bun install
bun run db:push      # create the SQLite database from the Prisma schema
bun scripts/seed.ts  # optional: starter lessons
bun run dev          # http://localhost:3000
```

## Environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | What it does |
| --- | --- |
| `DATABASE_URL` | SQLite file path, e.g. `file:./db/custom.db` |
| `STUDIO_PASSWORD` | **Change this before launch.** Password for the Studio login form. |
| `NEXT_PUBLIC_STUDIO_KEY` | Secret key for the private Studio URL (see below). Change before launch. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Your AdSense publisher ID, e.g. `ca-pub-1234567890123456`. |
| `NEXT_PUBLIC_ADSENSE_SLOT` | (Optional) ad unit slot ID. |
| `GROQ_API_KEY` | Free key from [console.groq.com](https://console.groq.com) — powers Rahul AI. |
| `GROQ_MODEL` | (Optional) Groq model, defaults to `llama-3.3-70b-versatile`. |

## Studio access (private — no visible link)

The Studio is **unlisted**: no lock icon, no button, no footer link. Nobody browsing
the site can discover it. Rahul opens it by visiting the secret URL directly:

```
https://yoursite.com/?key=YOUR_NEXT_PUBLIC_STUDIO_KEY
```

1. Set `NEXT_PUBLIC_STUDIO_KEY` to something only you know (default: `slate-entry-2025` — **change both it and `STUDIO_PASSWORD` before launch**).
2. Bookmark `https://yoursite.com/?key=your-secret-key`.
3. Visit it, enter the `STUDIO_PASSWORD`, and publish.
4. The key is wiped from the address bar immediately after entry.

## Rahul AI (Groq)

1. Create a free account at [console.groq.com](https://console.groq.com) → **API Keys** → **Create API Key** (starts with `gsk_`).
2. Put it in `GROQ_API_KEY`.
3. A floating sparkle button appears bottom-right on every page. It uses the free `llama-3.3-70b-versatile` model and speaks as Rahul — helpful on craft questions (blocking, call sheets, scriptwriting), refuses admin/password questions.

## Deploying on Vercel

The repo includes a `vercel.json` (Next.js framework preset + 30s function timeout for the API routes).

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project → Import** the repo. Vercel auto-detects Next.js; no build settings needed.
3. **Settings → Environment Variables** — add: `DATABASE_URL`, `STUDIO_PASSWORD`, `NEXT_PUBLIC_STUDIO_KEY`, `NEXT_PUBLIC_ADSENSE_CLIENT` (when ready), `GROQ_API_KEY`.
4. Deploy.

### Important: the database on Vercel

SQLite is a *file*, and Vercel's serverless filesystem is read-only — so on Vercel
the site renders fine but **publishing notes from the Studio won't persist** (and
the seed lessons won't be there). The public pages degrade gracefully (empty note
lists, no crashes).

To have the Studio really work in production, move to a free managed database:

- **Vercel Postgres (Neon)** — in your Vercel project → **Storage → Create Database → Postgres**. Then change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma`, set `DATABASE_URL` to the `POSTGRES_PRISMA_URL` Vercel gives you, run `bun run db:push` locally against that URL, and redeploy.
- **Turso (libSQL)** — SQLite-compatible and free-tier friendly; see [turso.tech](https://turso.tech) + Prisma's libSQL adapter.

Ask for the migration and it's a ~15 minute change.

## Custom domain

Recommended: **directedbyrahul.com** (professional, memorable, and the site is already branded "Director's Slate"). Alternatives: `rahulsslate.com`, `brungirahul.com`.

1. Buy the domain at any registrar (Cloudflare, Namecheap, GoDaddy…).
2. In Vercel → your project → **Settings → Domains** → add the domain.
3. Vercel shows the DNS records to set — usually an `A` record `76.76.21.21` for the apex and a `CNAME` `cname.vercel-dns.com` for `www`. Add them at your registrar, wait for propagation (minutes to a few hours), and HTTPS is provisioned automatically.

## Google AdSense — step by step

1. **Sign up** at [adsense.google.com](https://adsense.google.com) with the Google account you want paid.
2. **Add your site**: AdSense → **Sites → Add site** → enter `https://yourdomain.com`. Do this *after* the site is live on its custom domain — `*.vercel.app` preview domains are usually rejected.
3. **Verify ownership**: AdSense shows you a `<script>` snippet (or a `ads.txt` file). Two ways:
   - Easiest: paste the `ca-pub-…` ID into `NEXT_PUBLIC_ADSENSE_CLIENT` in Vercel and redeploy — the site then loads the official AdSense script itself, which satisfies verification.
   - Or add the `ads.txt` line (`google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`) via Vercel → project → create a `public/ads.txt` file with that single line, commit and redeploy.
4. **Wait for review**: Google reviews the site (a few days up to ~2 weeks). Requirements: real content (your Set Notes help a lot), a custom domain, working navigation, and a privacy policy page. **Add a privacy policy** — AdSense requires one; create a simple one mentioning Google AdSense and cookies.
5. **Create ad units**: once approved, AdSense → **Ads → By ad unit → Display ads**. Create one unit, copy its slot ID (a number like `1234567890`) into `NEXT_PUBLIC_ADSENSE_SLOT`. The site's `AdSlot` component renders real ads wherever the placeholder boxes currently appear — on Set Notes, The Cutting Room and the Studio, never on the homepage.
6. **Get paid**: add your bank details in AdSense → **Payments**. Note Google's payout threshold is $100; for Indian publishers, identity/address verification is required before the first payout.

## Payments (The Cutting Room)

The membership flow currently shows an honest "door is being built" dialog and collects interest via a waitlist toast. Wire up Razorpay or Stripe in `src/components/site/PremiumView.tsx`, then unlock full lesson bodies for members.

## Project layout

```
vercel.json              Vercel deployment config
src/app/                 page shell, layout, API routes (/api/posts, /api/studio/auth, /api/ai)
src/app/api/ai/          Rahul AI — Groq chat endpoint
src/components/site/     HomeView, NotesView, LessonReader, PremiumView, StudioView, RahulAI, AdSlot…
src/lib/studio-auth.ts   Studio password/session helpers
prisma/schema.prisma     Post model (title, slug, excerpt, content, category, tier, readMinutes)
scripts/seed.ts          starter content
```
