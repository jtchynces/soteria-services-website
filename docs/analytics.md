# Google Analytics 4 and Search Console

The site is a Node static build served by Vercel. It is not compiled by Vite. Public values are still named with the `VITE_` prefix used for other browser-visible settings, and `scripts/build-static.js` plus `server.js` read them from `process.env`.

Nothing is sent to Google until both of these are true:

1. `VITE_GA_MEASUREMENT_ID` is set to a real GA4 measurement ID and the site has been rebuilt.
2. The visitor chooses **Accept analytics** on the cookie banner.

Until then the page does not request `googletagmanager.com`. Advertising consent stays denied. The choice is stored in this browser under `soteria-analytics-consent` and can be changed from **Cookie settings** in the footer.

## Environment variables in Vercel

In the Vercel project for `www.soteriaservices.net`, open Settings, then Environment Variables. Add these for Production. Add them to Preview as well only if you want to test tracking on preview URLs.

| Name | Example shape | Required | What it does |
| --- | --- | --- | --- |
| `VITE_GA_MEASUREMENT_ID` | `G-` followed by letters and numbers | No | GA4 web stream measurement ID. Leave it empty to load no tag and show no banner. |
| `GOOGLE_SITE_VERIFICATION` | letters, numbers, `_`, `-` | No | Search Console HTML-tag token only. Leave it empty to omit the meta tag. |

Do not put quotes around the values. Do not paste the whole `<meta>` element into `GOOGLE_SITE_VERIFICATION`, only the `content` token. Do not commit either value to git.

Save the variables, then redeploy. The build stamps a valid measurement ID into `<meta name="ga-measurement-id">` and a valid token into `<meta name="google-site-verification">` on the homepage, every prerendered route, and every prerendered product page. The same pages include the consent script. An empty or invalid value is left out, and the Google tag stays unloaded. Do not commit a measurement ID.

Local preview reads the same variables from the environment or `.env` on each HTML response. Restart `npm run dev` after changing them.

## What is tracked

After acceptance, the tag uses Google Consent Mode v2. The default is denied for `analytics_storage`, `ad_storage`, `ad_user_data`, and `ad_personalization`. Acceptance updates only `analytics_storage` to granted.

- Page views fire for the first load, including prerendered pages, and again when the in-page router changes the URL.
- `begin_checkout` fires when Stripe Checkout starts. Value is the order total in dollars when the server returns it, with currency `CAD`.
- `purchase` fires on `/checkout/success`. Value and currency come from the checkout session when Stripe returns them (`amount_total` and `currency`, CAD for this store). The Stripe session id is the transaction id. Name, email, and phone are not sent.
- `generate_lead` fires after a successful quote form, cart quote, AED configurator quote, Soteria Ready quote, corporate-training inquiry, medical-coverage inquiry, or online course inquiry. The contact page itself has no form; it links to the quote form. The event records only a form name such as `quote`, `contact`, or `course_inquiry`.

Rejecting analytics, or never choosing, sends none of these.

## Manual steps for Joshua

### 1. Create the GA4 property and web stream

1. Open [Google Analytics](https://analytics.google.com/) with the Google account that should own the property.
2. Admin, then **Create**, then **Property**.
3. Property name: `Soteria Services`. Reporting time zone: Canada, Eastern Time. Currency: Canadian dollar (CAD).
4. Business details can be filled in as a small business in Canada. Create the property.
5. Choose **Web** as the platform.
6. Website URL: `https://www.soteriaservices.net`. Stream name: `Soteria Services website`.
7. Create the stream. Copy the **Measurement ID**. It starts with `G-`.
8. In Vercel, set `VITE_GA_MEASUREMENT_ID` to that ID for Production. Do not add quotes. Save.
9. Redeploy the production deployment so the new build can see the variable. Do not type the ID into the git repository.

### 2. Confirm the tag stays off until acceptance

1. Open `https://www.soteriaservices.net` in a private window.
2. The cookie banner should be visible. The browser should not request `googletagmanager.com` yet.
3. Choose **Reject analytics**. The banner closes. Cookie settings remains in the footer. Still no Google request.
4. Open Cookie settings, choose **Accept analytics**, and confirm a request to `https://www.googletagmanager.com/gtag/js` in the network panel.
5. Move to another page, such as Shop or Contact, without a full reload. A page view should follow the new path.
6. In GA4, open Admin, then the web stream, then **DebugView**, or use Realtime, and confirm the page view arrives after acceptance.

### 3. Verify the domain in Search Console

Either the HTML meta tag or a DNS TXT record is enough. Use one of them.

HTML meta tag:

1. Open [Google Search Console](https://search.google.com/search-console).
2. Add property. Choose **URL prefix** and enter `https://www.soteriaservices.net`.
3. Choose the **HTML tag** verification method.
4. Copy only the `content` value from the meta tag Google shows. Do not copy the angle brackets.
5. In Vercel, set `GOOGLE_SITE_VERIFICATION` to that token. Save and redeploy.
6. After the deployment is live, view the page source of `https://www.soteriaservices.net/` and of a prerendered URL such as `https://www.soteriaservices.net/contact`. Both heads should contain `<meta name="google-site-verification" content="...">`.
7. Back in Search Console, click **Verify**.

DNS TXT record, if you prefer not to redeploy for the token:

1. In Search Console, add the same URL-prefix property, or a **Domain** property for `soteriaservices.net`.
2. Choose the **Domain name provider** / TXT record method and copy the TXT value Google shows.
3. At the DNS host for `soteriaservices.net`, add a TXT record on the host Google names (often `@` or the root). The data is the TXT value from Search Console.
4. Wait for DNS to update, then click **Verify** in Search Console.

The domain property covers `www` and the apex host. The URL-prefix property covers only `https://www.soteriaservices.net/`. Use the URL-prefix property if the live site is the `www` host. Add the apex host as well if that hostname also serves the site.

### 4. Submit the sitemap

1. In Search Console, open the verified `https://www.soteriaservices.net` property.
2. Open **Sitemaps**.
3. Submit `https://www.soteriaservices.net/sitemap.xml`.
4. Confirm the status becomes Success. The file lists public pages and products on `https://www.soteriaservices.net`. It does not list `/checkout` or `/cart`.
5. `https://www.soteriaservices.net/robots.txt` allows public pages, disallows `/checkout` and `/cart`, and points crawlers at that sitemap. No change is required before submitting.

### 5. Link GA4 to Search Console

1. In Google Analytics, open Admin.
2. Under **Product links**, open **Search Console links**.
3. Choose **Link**, select the Search Console property `https://www.soteriaservices.net`, and continue.
4. Select the `Soteria Services` web stream, then submit.
5. In Search Console, the association can be confirmed under Settings, then **Associations**, once Google finishes linking. GA4 reports for Search Console queries can take a day or more to show data.

## Content Security Policy

`vercel.json` allows the Google tag hosts on the existing policy:

- `script-src` and `img-src` include `googletagmanager.com` and `google-analytics.com`, including subdomains.
- `connect-src` also includes those hosts plus `analytics.google.com` subdomains, which are the regional collection endpoints (`region1.google-analytics.com` and `region1.analytics.google.com`).

`default-src` stays `'self'`. `script-src` does not gain `'unsafe-inline'`. Advertising hosts such as doubleclick are not added. The cookie banner and the tag loader are same-origin scripts, so they do not need a new host.
