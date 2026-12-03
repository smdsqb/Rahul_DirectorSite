# RCU Studios — Brungi Rahul

The studio site for **RCU Studios** (Brungi Rahul), assistant director. Dark screening-room theme, gold accent.

- **Home** — centered editorial hero, animated clapperboard slate, current production teaser (title sealed until release), stats.
- **Set Notes** — Rahul's free text lessons on scriptwriting, directing and production. (They're *notes*, never "blogs".)
- **The Cutting Room** — the paid tier: deep-dive lessons shown locked with a blurred preview until memberships are switched on.
- **About** — Rahul's story, the road so far, and what RCU Studios is.
- **RCU AI** — a Groq-powered AI chat on every page, with a big gold "Ask RCU AI" launcher. Answers are formatted as markdown (bold, lists, headings).
- **The Studio** — Rahul's private posting room, only at the unlisted `/Rahul` URL, no password (see below).
- **Google AdSense** — loads and renders on every view **except the homepage**.

Built with Next.js 16 (App Router), TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion and Prisma (PostgreSQL). Ships with a `vercel.json` ready for Vercel.

## Quick start (local)

```bash
bun install
bun run db:generate && bun run db:push   # Prisma client + Postgres table
bun scripts/seed.ts                      # optional: starter lessons
bun run dev                              # http://localhost:3000
```

## Environment variables

Copy `.env.example` to `.env` and fill in:

| Variable | What it does |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (Vercel Postgres / Neon — Firebase migration planned, see below). |
| `GROQ_API_KEY` | Free key from [console.groq.com](https://console.groq.com) — powers RCU AI. |
| `GROQ_MODEL` | (Optional) Groq model. Defaults to `openai/gpt-oss-120b` with automatic fallback to `openai/gpt-oss-20b`. |
| `NEXT_PUBLIC_ADSENSE_CLIENT` | Optional — the publisher ID `ca-pub-4715059693960121` is already baked into the layout. |
| `NEXT_PUBLIC_ADSENSE_SLOT` | (Optional) ad unit slot ID. |

The Studio has **no password** and no key variables — those were removed. It is protected purely by its unlisted URL.

## Studio access (private — no link, no password)

The Studio is **unlisted and passwordless**: no lock icon, no button, no footer link,
no login form. Rahul opens it by visiting the unlisted URL directly:

```
https://directedbyrahul.vercel.app/Rahul
```

That URL is the only "key". Bookmark it and keep it private — anyone who knows it
can post, and there is no other way into the Studio.

## RCU AI (Groq)

1. Create a free account at [console.groq.com](https://console.groq.com) → **API Keys** → **Create API Key** (starts with `gsk_`).
2. Put it in `GROQ_API_KEY`.
3. A big gold sparkle button + "Ask RCU AI" label sit bottom-right on every page. It uses Groq's free `openai/gpt-oss-120b` model (with automatic fallback if a model is retired), speaks as Rahul, formats replies in markdown, and refuses questions about the private Studio URL.

## Deploying on Vercel

The repo includes a `vercel.json` (Next.js framework preset + 30s function timeout for the API routes).

1. Push this repo to GitHub.
2. On [vercel.com](https://vercel.com) → **Add New → Project → Import** the repo. Vercel auto-detects Next.js; no build settings needed.
3. **Settings → Environment Variables** — add: `DATABASE_URL` (your Postgres connection string — see below), `GROQ_API_KEY`. That's all that's required now.
4. Deploy.

The private Studio is at `https://your-site.vercel.app/Rahul` — no env vars needed for it.

### The database on Vercel (Postgres / Neon)

Vercel's serverless filesystem is read-only, so a file database (SQLite) cannot persist
there. The project therefore uses **PostgreSQL**, which works on Vercel's free Hobby plan:

1. In Vercel → your project → **Storage** → **Create Database** → **Postgres (Neon)**.
2. When asked, connect it to this project — Vercel adds `DATABASE_URL` automatically. Redeploy if needed.
3. Create the table: open **Storage → your database → Open in Neon** → **SQL Editor**, and run the SQL in `prisma/create-tables.sql` (one `CREATE TABLE`, safe to re-run).
4. Publish a test note from `https://your-site.vercel.app/Rahul` — it now persists.

Local development: paste the same Postgres URL into `.env` as `DATABASE_URL`, then run `bun run db:push` (creates the table locally).

## Firebase migration (planned)

The next database step is **Firebase** — chosen because it adds user accounts (Google sign-in
+ email/password) out of the box, which Postgres/Neon does not:

- **Firebase Auth** handles Google + email login for Cutting Room members.
- **Firestore** replaces the `Post` table (Studio posts, then per-user membership state).
- When the migration happens: create a Firebase project at [console.firebase.google.com](https://console.firebase.google.com), enable **Authentication** (Google + Email/Password providers) and **Firestore**, then add the web config values (`NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, …). Add `directedbyrahul.vercel.app` (and the final custom domain) under **Authentication → Settings → Authorized domains**.

## Custom domain

Recommended on a ₹300 budget at Namecheap: **rcustudios.site** (about $0.98 first year) or
**rcustudios.xyz** (about $1.50 first year). A **.com** (rcustudios.com, $12.08 — or $6.48 for new
customers) is the stronger long-term brand if the budget can stretch. Note `.studio` is out of
budget (~$14.98 first year, ~$51 renewal).

1. Buy the domain at the registrar.
2. In Vercel → your project → **Settings → Domains** → add the domain.
3. Vercel shows the DNS records to set — usually an `A` record `76.76.21.21` for the apex and a `CNAME` `cname.vercel-dns.com` for `www`. Add them at your registrar, wait for propagation (minutes to a few hours), and HTTPS is provisioned automatically.

## Google AdSense — step by step

1. **Sign up** at [adsense.google.com](https://adsense.google.com) with the Google account you want paid.
2. **Add your site**: AdSense → **Sites → Add site** → enter `https://yourdomain.com`. Do this *after* the site is live on its custom domain — `*.vercel.app` preview domains are usually rejected.
3. **Verify ownership**: keep **AdSense code snippet** selected. The site already ships the official AdSense script with publisher ID `ca-pub-4715059693960121` (baked into `src/app/layout.tsx`) *and* a `public/ads.txt` with your line — so both verification methods are satisfied. After deploying, tick the "I have placed the code" checkbox and click **Verify**.
4. **Wait for review**: Google reviews the site (a few days up to ~2 weeks). Requirements: real content (your Set Notes help a lot), a custom domain, working navigation, and a privacy policy page. **Add a privacy policy** — AdSense requires one; create a simple one mentioning Google AdSense and cookies.
5. **Create ad units**: once approved, AdSense → **Ads → By ad unit → Display ads**. Create one unit, copy its slot ID (a number like `1234567890`) into `NEXT_PUBLIC_ADSENSE_SLOT`. The site's `AdSlot` component renders real ads wherever the placeholder boxes currently appear — on Set Notes, The Cutting Room, About and the Studio, never on the homepage.
6. **Get paid**: add your bank details in AdSense → **Payments**. Note Google's payout threshold is $100; for Indian publishers, identity/address verification is required before the first payout.

## Payments (The Cutting Room)

The membership flow currently shows an honest "door is being built" dialog and collects interest via a waitlist toast. Wire up Razorpay or Stripe in `src/components/site/PremiumView.tsx` (Firebase Auth will handle the accounts side), then unlock full lesson bodies for members.

## Project layout

```
vercel.json                Vercel deployment config
src/app/                   page shell, layout, API routes (/api/posts, /api/ai)
src/app/icon.svg           favicon (same mark as public/logo.svg)
src/app/Rahul/             private Studio entrance (unlisted URL, no password)
src/app/api/ai/            RCU AI — Groq chat endpoint (markdown-formatted replies)
src/components/site/       HomeView, NotesView, LessonReader, PremiumView, AboutView, StudioView, RCUAI, ChatMarkdown, AdSlot…
public/logo.svg            RCU Studios logo — swap this one file to replace the logo everywhere
public/ads.txt             AdSense ads.txt verification file
prisma/schema.prisma       Post model (title, slug, excerpt, content, category, tier, readMinutes) — PostgreSQL
prisma/create-tables.sql   one-time SQL to create the Post table in Neon's SQL Editor
scripts/seed.ts            starter content
```
