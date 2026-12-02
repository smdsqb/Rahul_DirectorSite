# Rahul — Director's Slate

The personal portfolio + lesson platform for Rahul, assistant director.

- **Home** — cinematic portfolio: animated clapperboard hero, current production teaser (title sealed until release), about section, stats.
- **Set Notes** — Rahul's free text lessons on scriptwriting, directing and production. (They're *notes*, never "blogs".)
- **The Cutting Room** — the paid tier: deep-dive lessons shown locked with a blurred preview until memberships are switched on.
- **The Studio** (`Studio` button in the nav) — password-protected subsite only Rahul can access, used to write and publish notes, choose free/paid tier, and delete old ones.
- **Google AdSense** — loads and renders on every view **except the homepage**, as requested. Placeholders show until the AdSense IDs are configured.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion and Prisma (SQLite).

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
| `STUDIO_PASSWORD` | **Change this before launch.** Password for Rahul's Studio subsite. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Your AdSense publisher ID, e.g. `ca-pub-1234567890123456`. When set, real ads render on all views except the homepage. |
| `NEXT_PUBLIC_ADSENSE_SLOT` | (Optional) ad unit slot ID. |

## Studio access

1. Click **Studio** in the top-right of the site.
2. Enter the studio password (`STUDIO_PASSWORD`; local default is `slate-entry-2025` — change it).
3. Write a note, pick a category and tier (Set Notes = free / Cutting Room = paid), publish. It goes live instantly.

## Going live with a custom domain

Recommended: **directedbyrahul.com** (professional, memorable, and the site is already branded "Director's Slate"). Alternatives: `rahulsslate.com`, `rahulfilm.in`.

1. Push this repo to GitHub.
2. Import it on [Vercel](https://vercel.com) (or Netlify / any Node host). Vercel auto-detects Next.js.
3. Set the environment variables above in the Vercel project settings.
4. Buy `directedbyrahul.com` at any registrar, then in Vercel → Settings → Domains, add it and point the registrar's `A` record at `76.76.21.21` (or the CNAME Vercel shows you).
5. After the first deploy, run `bun run db:push` + the seed script once against the production database (or attach a managed database).

> Note for scaling: the included database is SQLite (a file). It's perfect to start; when the site gets serious traffic, switch Prisma to Postgres/Turso by changing one block in `prisma/schema.prisma`.

## Google AdSense

1. Sign up at [Google AdSense](https://adsense.google.com), verify site ownership.
2. Put your `ca-pub-…` ID into `NEXT_PUBLIC_ADSENSE_CLIENT`.
3. The script loads automatically on Set Notes, Cutting Room and Studio — never on the homepage — and `AdSlot` placeholders become live ad units.

## Payments (The Cutting Room)

The membership flow currently shows an honest "door is being built" dialog and collects interest via a waitlist toast. Wire up Razorpay or Stripe in `src/components/site/PremiumView.tsx`, then unlock full lesson bodies for members.

## Project layout

```
src/app/                 page shell, layout, API routes (/api/posts, /api/studio/auth)
src/components/site/     HomeView, NotesView, LessonReader, PremiumView, StudioView, AdSlot…
src/lib/studio-auth.ts   Studio password/session helpers
prisma/schema.prisma     Post model (title, slug, excerpt, content, category, tier, readMinutes)
scripts/seed.ts          starter content
```
