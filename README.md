# Soteria Services Marketing Website v1.1.0 - Stripe Commerce Launch

Launch-focused marketing website with Stripe Checkout support, quote request workflows, and Supabase-protected admin/editor pages.

For the current expansion audit, prioritized implementation plan, outstanding launch work and deployment checklist, see [docs/expansion-audit.md](docs/expansion-audit.md). Changes on the development branch require review before deployment.

For SOS supplier price reviews and the private import template, see [docs/supplier-review.md](docs/supplier-review.md).

## Required environment variables

Copy `.env.example` and configure these values locally and in Vercel:

```bash
VITE_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
SITE_URL=http://localhost:3000
SUPABASE_URL=
VITE_SUPABASE_URL=
SUPABASE_ANON_KEY=
VITE_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
ENABLE_DEMO_CONTENT=false
ENABLE_STRIPE_SANDBOX_CHECKOUT=false
VITE_GA_MEASUREMENT_ID=
GOOGLE_SITE_VERIFICATION=
```

`VITE_GA_MEASUREMENT_ID` and `GOOGLE_SITE_VERIFICATION` are optional and public. Leave them unset until the Analytics and Search Console properties exist. Setup steps are in [docs/analytics.md](docs/analytics.md).

`ENABLE_LIVE_CHECKOUT` is not listed above because local and Preview must leave it unset. It is read only when `VERCEL_ENV` is exactly `production`. The value must be `true` after trimming and ignoring letter case. `"true"` with quote characters stays off. Live mode then requires `STRIPE_SECRET_KEY=sk_live_...`, `VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...`, and `STRIPE_WEBHOOK_SECRET`. A test key is refused while that switch is on. A live key is refused on Preview, locally, and in production when the switch is off.

`STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, and `SUPABASE_SERVICE_ROLE_KEY` must stay server-side. They are never exposed in client code. The browser receives only the Supabase URL and anon key through `/api/auth-config`. Product and settings saves use `SUPABASE_SERVICE_ROLE_KEY` when it is available, and otherwise use the configured Supabase URL/anon key with the logged-in user's Supabase access token and RLS policies.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Restart the server after updating the code.

`npm run dev` starts a localhost-only preview that displays the full website even when the saved `public_site_mode` is `coming_soon`. The override exists only in the response from this local server; it never updates Supabase or changes Vercel's production API. Admin routes still require authentication and the existing checkout restrictions remain in force. If Supabase is not configured, the preview displays the quote-only SOS catalog; when Supabase is configured, its product records remain authoritative. The separate `npm start` command does not enable the bypass.

## Build

```bash
npm run build
```

The build validates required launch files, JavaScript syntax, Stripe dependencies, Supabase dependencies, and generates the `dist` folder for Vercel.

## Verify Stripe Checkout

1. Use Stripe sandbox mode keys.
2. Set `STRIPE_SECRET_KEY=sk_test_...`, `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...`, `SITE_URL`, and `ENABLE_STRIPE_SANDBOX_CHECKOUT=true` in an isolated test environment. Checkout remains blocked by default. Live keys cannot create sessions unless `VERCEL_ENV` is `production` and `ENABLE_LIVE_CHECKOUT=true`.
3. Run `npm run dev`.
4. Click a Buy Now or Pay Deposit button.
5. Use Stripe sandbox card `4242 4242 4242 4242` with any future expiry, CVC, and postal code.
6. Confirm the success return at `/checkout/success?session_id=...`.

## Webhook setup

Create a Stripe webhook endpoint pointing to:

```text
https://your-domain.com/api/stripe-webhook
```

Subscribe to:

- `checkout.session.completed`
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `charge.refunded`

Set the webhook signing secret as `STRIPE_WEBHOOK_SECRET`.

Quote requests, including Soteria Ready quotes, send an internal email through Resend (`lib/mail.js`) to `inquiryRecipient()`. That address is `INQUIRY_NOTIFICATION_EMAIL` when set, otherwise `ORDER_NOTIFICATION_EMAIL`, otherwise `josh@soteriaservices.net`. Owner sending requires `RESEND_API_KEY` and `ORDER_NOTIFICATION_FROM`. A missing provider or an owner send error does not reject the saved quote. A repeated quote with the same customer email and service within 15 minutes, or a duplicate stored request id, does not send a second owner email. After the request passes the quote checks and is saved, the customer also receives one confirmation. Its From address is `QUOTE_CONFIRMATION_FROM` or, when unset, `Soteria Services <quotes@soteriaservices.net>`. Reply-To is `josh@soteriaservices.net`. `soteriaservices.net` must be a verified sending domain in Resend or mail from `quotes@` will not be delivered. A blocked, bot, or duplicate request does not send that confirmation. Each server instance sends at most one confirmation to a recipient address per hour. A customer send error is logged without the customer's details and does not undo the saved quote, skip the owner email, skip the Pulse sync, or change the API response.

Quote forms include a hidden honeypot and the time the form was shown. `/api/quote-request` drops bot-like posts before they are saved, emailed, or synced. A filled honeypot, a submission faster than 3 seconds, or gibberish in the name, organization, location, or message still looks like success to the browser. A real request is unchanged: it is saved, the owner is emailed, and the lead is synced, including duplicate `client_request_id` handling. The customer confirmation is sent for that saved request, and a duplicate stored request does not send it again.

The per-IP limit is 5 submissions in 10 minutes, kept in memory on each server instance. Vercel does not share that memory across instances, so the limit is best-effort. It does not use a database or a paid service. The sixth attempt in the window gets HTTP 429 and is not saved or emailed.

Cloudflare Turnstile stays off unless both `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` are set. Leave them unset and the forms do not change. To turn it on, open Turnstile in the Cloudflare dashboard, add a managed widget for `soteriaservices.net`, and copy the site key and the secret key into those Vercel environment variables. Redeploy after saving them. The site key is public and `/api/site-settings` returns it. The secret stays on the server. The widget is added only when both values are present.

Blocked attempts are logged as `[quote-guard] blocked` with a reason only (`honeypot`, `timing`, `gibberish:name`, `rate-limit`, or `turnstile`). The log does not include the name, email, phone, or message.

Webhook events are normalized for Soteria Pulse sync and written to Supabase order storage when Supabase environment variables are configured.

## Pre-launch mode

Store `public_site_mode=coming_soon` in the Supabase `site_settings` table to show the public launch screen while admin routes remain available. Set it to `live` to show the full public website. `PUBLIC_SITE_MODE` is only a local fallback when Supabase content storage is not configured.

Public pre-launch mode keeps product and service pages hidden from visitors while allowing quote requests and protected admin access.

## Supabase authentication

Admin and editor login uses Supabase Auth email/password. There are no hardcoded users or shared credentials in the website. Roles live in the Supabase `profiles` table linked to `auth.users`.

1. Create a Supabase project.
2. Paste and run `supabase/migrations/001_auth_profiles_roles.sql` in the Supabase SQL editor.
3. Paste and run `supabase/migrations/002_prelaunch_content_storage.sql` in the Supabase SQL editor.
4. In Supabase Authentication, create Joshua's first user account with his real email and a temporary secure password.
5. Run this SQL, replacing the email value:

```sql
update public.profiles
set full_name = 'Joshua Chynces', role = 'administrator'
where lower(email) = lower('JOSHUA_EMAIL_HERE');
```

6. Add Supabase environment variables locally and in Vercel.
7. Joshua can log in at `/admin`, use Invite User, and invite Shay as `editor`.

Shay Taillefer should be assigned the editor role. Editors can manage public products, services, pricing, inventory, and content. Editors cannot access payment/security settings, billing settings, admin user management, or user deletion.

The Forgot Password action uses Supabase Auth password reset email. Configure the production site URL and email templates in Supabase before launch.

## Product admin

Product edits, quote requests, orders, media records, services, and site settings are stored in Supabase tables when Supabase environment variables are configured. This preserves Shay's updates across deployments, browsers, devices, and future code updates.

Published products set to `Request Quote` display “Price on request” rather than their internal numeric amount and cannot be added to the cart. Confirm product identity, supplier availability and resale authorization before enabling a product. The existing editor stores an unused zero amount for an unpriced quote item; zero is not a verified selling price. Supplier cost observations are administrator-only and use a separate private table; apply and review both supplier migrations in a development database before testing that access.

Supabase is the production source of truth. Starter products and starter settings are not used when Supabase content storage is configured, even if a table is empty. Seed rows are guarded so they only populate a brand-new empty table and never overwrite existing records. Set `ENABLE_DEMO_CONTENT=true` only for an intentional local demo without Supabase content.

## AED configurator

The AED Configurator derives its choices from the same product catalog as the storefront. It builds a quote with individual equipment, quantities, and optional installation and training inquiries. Accessory selection is fail-closed and validated again by the server. Two supplier catalog records are bound to reviewed manufacturer part numbers; see [docs/aed-compatibility.md](docs/aed-compatibility.md). Availability, tax, and delivery must also be confirmed in the quote. The configurator does not initiate checkout. When no Supabase client is configured, local development can preview the quote-only supplier catalog; this does not publish or write products to a database.

The shared cart saves selections in the browser and submits product IDs and quantities for server-side resolution. The previous quote-cart URL remains an alias, and legacy payment-cart items are copied into the shared cart without deleting their original local storage. Apply and review `supabase/migrations/010_quote_request_idempotency.sql` in the development database before testing cart quote submissions; its unique request ID prevents duplicate inserts on retries. This migration has not been applied. Saved requests appear under admin Orders; outbound email notifications are not configured. Existing product records do not generally include SKU metadata, so the quote includes manufacturer part numbers only for the two reviewed bindings and uses catalog IDs for other products.

The cart submits product IDs and quantities to the server, which resolves prices from the product catalog. Checkout requires explicit server-side price, checkout, shipping and fulfillment verification flags as well as `non_taxable` status. The present product schema and admin workflow do not yet provide these flags, so existing products remain quote-only; configuring a Stripe key does not enable their checkout. Shipping options, tax configuration, a durable verification workflow, reliable order reconciliation and a real Stripe test transaction remain outstanding. Do not treat this branch as ready for production checkout.

## CRC reference drafts

The supplied CRC price list is dated January 15, 2026. Review `supabase/migrations/011_crc_reference_drafts.sql` in an isolated development database to stage 16 online courses and 26 physical materials as disabled quote-only records. Reference retail prices are not approved selling prices. Training Partner costs are not embedded in the repository and still require a private, administrator-only import workflow. Certification fees are not product listings. The PDF spells the WHMIS listing as `WHIMIS 2015`; verify the course name before publication.

CRC's document describes supplier material shipping as 10% of pre-tax order value, minimum $15 and maximum $100, with up to 12 business days for major urban centres and 15 for rural centres. These are supplier terms, not customer shipping charges. Online enrollment must be arranged by an administrator through My Red Cross Course Management; access and certificates are not issued automatically. The source states online courses are non-refundable, subject to applicable law.

## Development checks

Run `npm run build`, `node scripts/test-local-preview.js`, `node scripts/test-commerce-safety.js` and `node scripts/test-expansion.js`. Local preview mode does not isolate a configured Supabase project: use development credentials when testing operations that write data, such as admin edits or quote submissions.

## Tax note

Ontario HST is 13%. Checkout adds it as its own line on taxable items and on shipping when the order includes a taxable item. `non_taxable` items stay untaxed. The seeded non-taxable record is the inquiry-only discovery call in `lib/products.js`. Catalogue goods, Red Cross online courses, and priced Soteria training courses are taxable. `confirm_manually` no longer blocks checkout and no longer skips HST. `checkout_before_tax_confirmation` is not set on catalogue rows.

Confirmed in-stock catalogue items of at least 50 cents become checkout-ready only when checkout is actually available. That is either sandbox (`ENABLE_STRIPE_SANDBOX_CHECKOUT=true`, `sk_test_`, and `pk_test_`, with the live switch off) or live (`VERCEL_ENV=production`, `ENABLE_LIVE_CHECKOUT=true`, `sk_live_`, `pk_live_`, and `STRIPE_WEBHOOK_SECRET`). The catalogue does not set `checkout_before_tax_confirmation`. `confirm_manually` stays taxable and does not block checkout. HST, shipping, and installation use the same server path in both modes. The Stripe amount is the catalogue price.

## Priced SOS catalogue

Codex migrations 005–011 stay as they are. They do not change `handle_new_user` or profile policies. The public priced catalogue is `config/sos-catalogue.json` (no owner cost). Local preview merges it onto the quote catalogue. Displayed AED prices are MAP, Prestan prices are Canadian MSRP/MAP, and other SOS goods use the sostor.com price. Owner cost stays in the gitignored `data/internal` file and in the administrator supplier-review screen.

`config/shipping.js` is the shipping rule file. The active rule is a placeholder flat charge per order, tiered by item subtotal. A priced order under $20 CAD uses `fulfilment.ship.smallOrderCents` ($5.99). An order of $20 or more uses `fulfilment.ship.shippingCents` ($19.99), which is also the SOS pass-through when a shipment has no priced subtotal. Items without a recorded weight use that same subtotal tier. `fulfilment.install.shippingCents` is `0`. When the customer chooses shipping and the parcel has a weight and dimensions, checkout asks Canada Post Get Rates (`POST /rs/ship/price` on `ct.soa-gw.canadapost.ca` in development and `soa-gw.canadapost.ca` in production) and charges the re-rated service. The username, password, customer number, origin postal code, environment, and optional contract id are server-only (`CANADA_POST_API_USERNAME`, `CANADA_POST_API_PASSWORD`, `CANADA_POST_CUSTOMER_NUMBER`, `CANADA_POST_ORIGIN_POSTAL_CODE`, `CANADA_POST_ENV`, `CANADA_POST_CONTRACT_ID`). `ADDRESSCOMPLETE_API_KEY` is public and is returned by `/api/site-settings` for the cart address fields. If Canada Post is unset, errors, times out, or a line has no weight or dimensions, checkout uses that subtotal tier. On an order of $20 or more the shopper-facing note states the subtotal rule before any missing-weight sentence. An active quote or weight-and-size rule still asks for a shipping quote instead. Free in-person installation does not call Canada Post. Installation is free only when `installationEligible` in `installation-eligibility.js` accepts the postal code: a Canadian code that starts with N after trimming and ignoring case. An N code chooses free in-person installation or shipping. Any other code is shipping only, and a requested installation is rejected. The paid-order email states `Fulfilment: Free in-person installation (postal code N..)` or `Fulfilment: Shipped`. If installation was requested and the Stripe shipping postal code does not start with N, the order notes and the email include `installation requested but address not eligible, review`. Kit installation is off.

Set `ENABLE_STRIPE_SANDBOX_CHECKOUT=true`, `STRIPE_SECRET_KEY=sk_test_...`, and `VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...` before test checkout. Live keys (`sk_live_` and `pk_live_`) are accepted only when `VERCEL_ENV=production` and `ENABLE_LIVE_CHECKOUT=true`. That live switch also requires `STRIPE_WEBHOOK_SECRET`. While it is on, test keys are refused. Live keys are refused on Preview, locally, and when the switch is off. A valid live path marks the same confirmed in-stock catalogue items checkout-ready as sandbox does, and still does not set `checkout_before_tax_confirmation`. Order email is sent only after a signature-verified `checkout.session.completed` webhook, and only when that payment is stored as a new order. The owner notice goes to `ORDER_NOTIFICATION_EMAIL` or `josh@soteriaservices.net`. The same new order sends one customer confirmation to `customer_details.email`, or `customer_email` when that is empty. No address skips the customer message. Its From address is `CUSTOMER_CONFIRMATION_FROM` or, when unset, `Soteria Services <orders@soteriaservices.net>`. Reply-To is `josh@soteriaservices.net`. `soteriaservices.net` must be a verified sending domain in Resend or mail from `orders@` will not be delivered. A customer send error does not undo the saved order or the owner email. A duplicate delivery of that payment returns 200 and does not send either message again. The same event posts a paid-order summary to `ORDER_CHAT_WEBHOOK_URL` when that server-only value is a valid http(s) URL. An empty or invalid URL skips the post. `ORDER_CHAT_WEBHOOK_SECRET`, also server-only, signs the raw JSON body with HMAC-SHA256. The headers are `X-Soteria-Signature: sha256=<hex>`, `X-Webhook-Signature: sha256=<hex>`, and `X-Hub-Signature-256: sha256=<hex>`. A chat timeout or HTTP error does not fail the Stripe webhook. The secret and any URL query token are not logged.

## Google Analytics and Search Console

The website reads analytics configuration from the environment at build time and when the local server renders HTML. No measurement ID or verification token is stored in git. Full steps for Joshua are in [docs/analytics.md](docs/analytics.md).

Set these in the Vercel project for Production (and Preview, if you want to test there):

- `VITE_GA_MEASUREMENT_ID`: the GA4 web stream measurement ID, shaped like `G-` plus letters and numbers. Unset means the Google tag is not loaded and the cookie banner stays hidden.
- `GOOGLE_SITE_VERIFICATION`: the Search Console HTML-tag token only. It is rendered as `<meta name="google-site-verification">` on every page, including prerendered routes. Unset means the tag is omitted.

After the variables are saved, redeploy so the build can stamp them into the HTML. Do not paste a real ID into the repository.

## Deploy to Vercel

1. Push the project to Git.
2. Import into Vercel.
3. Add the required environment variables.
4. Configure the Stripe webhook URL after deployment.
5. Run a Stripe sandbox checkout before switching to live keys.
