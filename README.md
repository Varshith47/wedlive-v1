# WedLive 5.1

Next.js App Router, TypeScript, Tailwind, Radix Button, Supabase Auth/Postgres and Vercel. One account owns one studio. Existing event IDs, guest URLs, V1 demo snapshots, themes and studio records are retained. New event options live under studio.details in the event JSON, not the studio account row.

## Run and deploy

Use Node 22+ and npm ci. Copy .env.example to .env.local and supply the two public Supabase settings. Without both settings, use the local demo with fictional data only. Run npm run dev or npm run build followed by npm start. Production requires the Next.js runtime. Clear any old static output-directory override in Vercel. Keep the Next.js preset and build from the repository root. Redeploy after changing environment variables.

On a fresh Supabase project run supabase/schema.sql once, then supabase/v5.sql and supabase/operations.sql. On V1 apply v5.sql then operations.sql. Both have already been applied on the connected deployment. Enable email/password sign-in and allow your site origin and /?reset=1 in Auth redirects. Test signup, confirmation, password recovery and signout with dedicated test accounts. Use Studio branding for default contact settings. Existing events keep their own branding.

## Operating a broadcast

Create an event, choose a theme and add names, IST time, venue, programme and stream. Add YouTube links with embedding enabled or an HTTPS MP4 or compatible HLS source. Test playback on guests' phones. The studio supplies media hosting, ingest and distribution. Publish, then open Share and copy the OBS URL as a 1920x1080 Browser Source. Refresh the browser source after edits. Share the guest URL or QR, not the overlay. WhatsApp opens a draft for manual sending. Large demo snapshots may exceed QR capacity. Cloud links remain short.

Published pages are public and discoverable through the data API. Do not add sensitive details. Studio directory listings require explicit opt-in. Obtain permission for photos, location, names and contact details. Guests may save public images. Unpublishing does not revoke third-party media links, previously copied content or demo snapshots. Demo RSVPs and favourites live only on the current device. Demo changes cannot be synced automatically.

Turn on replies per event. Studio approval publishes a name and wish only. Attendance stays private. The guest RPC checks publication, caps submissions per event, and exposes at most 100 approved wishes. Visits are approximate session counts. Add abuse monitoring and edge rate limits before large events. Latest replies, visit rows and admin reports are subject to database response limits. Invoices print locally and are simple service invoices without tax calculation or accounting retention.

## Super admin setup and studio access

On the connected project the designated owner address is already reserved. Use /?login=1 and Register email once, verify the email through Supabase, then sign in. The dashboard binds the reserved address to its first verified user ID. No passwords or operator email are stored in the source. For a fresh project enable email confirmations and insert the owner's lower-case email into wl_private.operator(email) in the trusted SQL editor. Do not grant public clients access to the operator table. Maintain the email confirmation requirement. Do not use an address you do not control.

Verified applicants submit a studio name and business phone. Super admin → Studios approves or rejects them. Only approval creates the studio. Suspended studios lose access, their events revert to drafts and their directory listings are removed. Re-approval does not republish pages. Use Refresh status or sign in again. Reports count approximate visits, registered attendance, requests and approved revenue.

## Broadcast operation

Use the linked @Varshithreddy47 channel in YouTube Studio. Create a dedicated broadcast and unique key for each event. Select the correct account manually. The app does not log in to Google or create streams automatically. Use Super admin → Broadcasts to assign the public watch URL and private key to an existing saved event. The public player uses the video ID. The key stays in Supabase Vault. Only the assigned studio can request its current key via the authenticated RPC. Studios use Refresh events → Edit → Reveal stream key and enter the key in OBS YouTube RTMPS settings. Do not put the key in an overlay URL, form for public details, invitation or chat. Removing or replacing a key in WedLive cannot invalidate previously copied keys. Reset them on YouTube after use, on suspension or on suspected disclosure.

## Paytm Business

Super admin → Settings accepts the receiving merchant name and UPI ID. An empty ID disables collection. Verify the recipient in a UPI app before enabling limits. Studios submit a 12-digit UPI reference after paying. Super admin → Payments must match the bank reference, successful receipt and exact amount to Paytm Business, then confirm once. No automatic debits, provider callbacks or refunds. Standard (₹499) and Premium (₹999) each grant one publication with identical access. Studio Pro (₹2,999) grants ten publications valid for one month from manual approval, without auto-renewal. Publishing limits remain off by default. Enabling limits preserves published pages and permits one trial per studio. Payment reviews and credit issuance are atomic. Test the recipient and reconciliation before charging clients.

AI invites are disabled. No privileged server key is needed for admin reporting.
The directory provides WhatsApp inquiries. Referral links record signups in the same browser without payouts. Highlights export is silent WebM from local photos on supported browsers. The web manifest supports home-screen use. Native apps, face matching, private media delivery, managed streaming infrastructure, automated WhatsApp delivery, custom-domain provisioning and reseller settlements are outside this build.

## Checks and rollback

Run npm run typecheck, npm run build, node tests/smoke.mjs. For the isolated SQL test install @electric-sql/pglite as a temporary dev dependency without changing the lockfile, then run node tests/rls.mjs and node tests/operations.mjs. This uses mock auth roles and does not write production data. Before charging customers, complete a real two-account test, scan a QR from a second device, verify an OBS broadcast and verify manual Paytm reconciliation. For rollback restore the previous Vercel deployment or revert the release commit range. Leave the additive tables in place to preserve replies and billing records. Do not re-run V1 schema on an existing database.
