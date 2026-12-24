# WedLive V1

A Next.js App Router / TypeScript / Tailwind CSS wedding streaming SaaS MVP, with a shadcn-style Radix Slot Button component, Lucide icons, Supabase JS authentication and real QR generation.

## Quick start (demo)
Install Node 22+ and run:
```sh
npm ci
npm run dev
```
Open http://localhost:3000. Explore the studio demo: edit, create, publish, delete, preview themes and download QR codes. Demo records are saved to localStorage, not a cloud database. Demo share URLs contain the published event data as a snapshot; edits/deletes cannot revoke previously shared snapshots. Avoid real private information in demo events. The hosted ChatGPT Site is owner-private; external guests require a public deployment.

## Production configuration
1. Create a Supabase project (free tier if suitable; review limits) and run `supabase/schema.sql` once in SQL Editor.
2. Enable email/password auth. Set Site URL and allowed redirect URL to your deployment origin.
3. Copy `.env.example` to `.env.local`, fill in your Supabase project URL and anon/publishable key (NEVER use a secret/service-role key).
4. Run `npm run dev`, register two different studio accounts, confirm emails if required, and verify account A cannot read account B's drafts or modify/delete account B's events. Published events are intentionally public. Test guest pages signed out, QR scan, publish/unpublish, account sign out and mobile video playback.
5. Import the Git repository into Vercel, use Next.js preset, set both NEXT_PUBLIC variables in Project Settings, and deploy. Static export output is `out/`; build with `npm run build`. Rebuild after changing env vars. No server secrets required.
6. Use the generated guest URLs, which use query parameters to support arbitrary events on a static deployment. Supabase RLS guards writes and drafts.

## Live streams
Paste a YouTube video ID, watch URL, live URL, short URL or embed URL. The guest page embeds the video with youtube-nocookie.com. The creator must enable embedding and ensure stream visibility/region/copyright restrictions permit playback. No video is uploaded or hosted by WedLive. Unconfigured events display an offline placeholder.

## Commercial limitations
MVP only: no payment processing, subscriptions, multi-member studios, account recovery UI, server-side screenshot QA, or custom domains. One account is one studio tenant. Published events are publicly enumerable through the Supabase API; never include private contact info, addresses or wedding details without permission. Publishing is intentional public disclosure. Drafts are private by RLS, but live database policies require real project testing. Add production abuse prevention, consent/privacy notices, recovery, backups, monitoring and access control for invitation-only events before commercial rollout. Logo is an optional HTTPS image URL. Prices and named venues in demo examples are fictional illustrative event data, not studio customers.

## Development checks
`npm run typecheck` and `npm run build`.
