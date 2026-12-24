# WedLive 5

Next.js App Router, TypeScript, Tailwind, Radix Button, Supabase Auth/Postgres and Vercel. One account owns one studio. Existing event IDs, guest URLs, V1 demo snapshots, themes and studio records are retained. New event options live under studio.details in the event JSON, not the studio account row.

## Run and deploy

Use Node 22+ and npm ci. Copy .env.example to .env.local and supply the two public Supabase settings. Without both settings, use the local demo with fictional data only. Run npm run dev or npm run build followed by npm start. Production requires the Next.js runtime. Clear any old static output-directory override in Vercel. Keep the Next.js preset and build from the repository root. Redeploy after changing environment variables.

On a fresh Supabase project run supabase/schema.sql once, then supabase/v5.sql. On V1 apply only v5.sql. The connected WedLive project already received the V5 migration. Enable email/password sign-in and allow your site origin and /?reset=1 in Auth redirects. Test signup, confirmation, password recovery and signout with dedicated test accounts. Use Studio branding for default contact settings. Existing events keep their own branding.

## Operating a broadcast

Create an event, choose a theme and add names, IST time, venue, programme and stream. Add YouTube links with embedding enabled or an HTTPS MP4 or compatible HLS source. Test playback on guests' phones. The studio supplies media hosting, ingest and distribution. Publish, then open Share and copy the OBS URL as a 1920x1080 Browser Source. Refresh the browser source after edits. Share the guest URL or QR, not the overlay. WhatsApp opens a draft for manual sending. Large demo snapshots may exceed QR capacity. Cloud links remain short.

Published pages are public and discoverable through the data API. Do not add sensitive details. Studio directory listings require explicit opt-in. Obtain permission for photos, location, names and contact details. Guests may save public images. Unpublishing does not revoke third-party media links, previously copied content or demo snapshots. Demo RSVPs and favourites live only on the current device. Demo changes cannot be synced automatically.

Turn on replies per event. Studio approval publishes a name and wish only. Attendance stays private. The guest RPC checks publication, caps submissions per event, and exposes at most 100 approved wishes. Visits are approximate session counts. Add abuse monitoring and edge rate limits before large events. Latest replies, visit rows and admin reports are subject to database response limits. Invoices print locally and are simple service invoices without tax calculation or accounting retention.

## Optional services

All privileged keys go in server-only variables. Never commit real credentials. Admin reporting needs SUPABASE_SERVICE_ROLE_KEY and a trusted app_metadata.wedlive_admin boolean assigned by an operator. Admin reports are read-only. No admin is seeded. AI invitation drafts require NEXT_PUBLIC_ENABLE_AI=true, OPENAI_API_KEY, and app_metadata.wedlive_ai=true. Enable only for authorized studios with consent for event details to be sent to the AI provider. Use provider spending limits. Template invitations and multilingual guest FAQs work offline from AI.

Billing is off. For sandbox testing only, set NEXT_PUBLIC_ENABLE_BILLING=true, the server's Supabase service key, Razorpay test key ID and secret, plan ID for INR 2999 monthly, and webhook signing secret. Register /api/webhook for payment_link.paid and subscription.charged. Verify captured payments, retries, failed payments and cancellations in test mode. Standard and Premium issue one credit each at INR 499 and 999, with no different feature gates. Pro creates a 12-cycle monthly subscription and each captured month provides ten credits valid for one month. The optional trigger allows one trial publication, then consumes credits on first publication per event ID. Previously published pages stay available. Test in staging before turning on wl_private.settings.enforce_plans. Leave live checkout off pending pricing approval, refund/reversal handling, cancellation support, receipt reconciliation, terms and tax review.

The directory provides WhatsApp inquiries. Referral links record signups in the same browser without payouts. Highlights export is silent WebM from local photos on supported browsers. The web manifest supports home-screen use. Native apps, face matching, private media delivery, managed streaming infrastructure, automated WhatsApp delivery, custom-domain provisioning and reseller settlements are outside this build.

## Checks and rollback

Run npm run typecheck, npm run build, node tests/smoke.mjs. For the isolated SQL test install @electric-sql/pglite as a temporary dev dependency without changing the lockfile, then run node tests/rls.mjs. This uses mock auth roles and does not write production data. Before charging customers, complete a real two-account test, scan a QR from a second device, verify an OBS broadcast and run sandbox payment tests. For rollback restore the previous Vercel deployment or revert the release commit range. Leave the additive tables in place to preserve replies and billing records. Do not re-run V1 schema on an existing database.
