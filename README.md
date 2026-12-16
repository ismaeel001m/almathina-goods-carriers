# Almathina Goods Carriers

Website and owner console for அல்மதினா குட்ஸ் கேரியர்ஸ், a goods carrier and
shifting firm in Madurai.

Tamil first, English toggle. Business facts live in the database and are edited
from `/admin/business`, never in the source. The prohibited goods list and the
freight terms are versioned content, because they are the law rather than a
business fact.

## Layout

```
web/      Vite + React + TypeScript + Tailwind, deployable to Vercel
server/   Express + TypeScript API, deployable to Render
          migrations/  SQL for Supabase, run in order
```

## Running locally

```bash
npm install
cp server/.env.example server/.env
npm run dev:server      # API on http://127.0.0.1:8787
npm run dev:web         # site on http://127.0.0.1:5173
```

The site proxies `/api` and `/media` to the API in development, so there is no
CORS setup to do.

`web/package.json` pins Rollup to its WebAssembly build
(`npm:@rollup/wasm-node`). Rollup's native Windows binary is blocked by
Application Control on some machines (`ERR_DLOPEN_FAILED` on
`rollup.win32-x64-msvc.node`), and the wasm build works everywhere. Remove that
line only if every machine you build on can load the native binary.

Without Supabase credentials the API uses a local file store at
`server/.data/db.json`, seeded from `server/src/data/seed.ts`. That is for
development only: production uses the Supabase adapter.

Without a Supabase project the owner still signs in at `/admin/business`: enter
`OWNER_EMAIL` and `OWNER_SIGN_IN_CODE` (from `server/.env`). The server checks
the email and code and returns a signed token valid for 12 hours, signed with
`SESSION_SECRET`. `DEV_OWNER=true` remains a development-only shortcut, ignored
when `NODE_ENV=production`. `DEV_ROLE_SWITCH=true` lets a request send
`x-dev-role: customer` to prove that owner routes really do refuse other roles.

## Database

Run in order in the Supabase SQL editor, or with the Supabase CLI:

1. `server/migrations/0001_init.sql` tables and indexes
2. `server/migrations/0002_rls.sql` owner-only writes, public reads of published rows, storage policies
3. `server/migrations/0003_seed.sql` business facts, rate cards, six vehicles, eight services
4. `server/migrations/0004_jobs.sql` shipment status history, declined status, quote pickup city
5. `server/migrations/0005_payments.sql` payment status, orders, refunds, webhook log
6. `server/migrations/0006_moderation.sql` owner verification, spam removal, notification outbox
7. `server/migrations/0007_owner.sql` gives the owner address its `owner` role, matched by email
8. `server/migrations/0008_documents.sql` private bucket for owner-only PDFs
9. `server/migrations/0009_reviews.sql` customer reviews, one per delivered booking

Create the owner account in Supabase Auth first (Authentication, Users, Add user,
confirm the address), then run `0007`. It raises an error and stops if the auth user
is missing, rather than inserting nothing and leaving the console locked.

Every file can be pasted a second time: tables and indexes are guarded with
`if not exists`, and each policy is dropped by name before it is recreated. A file
that stopped halfway can simply be run again.

Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `server/.env` (production:
Render environment variables). The API switches adapter automatically, and says so
on boot.

With `NODE_ENV=production` the API refuses to start unless both values are present
and the key is the service role one, rather than the anon key. It cannot store on
disk there: Render wipes the directory on every deploy, so a fall back would serve
an empty site and lose every booking. The one exception is the owner code sign in:
when `OWNER_SIGN_IN_CODE` and `SESSION_SECRET` are both set, the API starts on the
local file store so the console stays reachable. Edits made that way are lost on
the next deploy. Locally, where the file store is fine, a missing pair only prints
which variable is absent.

## Owner sign in

`/admin/business` uses Supabase email one-time codes. The owner types
`almathinatransportation@gmail.com`, receives a six digit code, and the browser
trades it for a Supabase session. `web/src/lib/supabase.ts` attaches that access
token to every API call, and `server/src/middleware/auth.ts` verifies it with
Supabase Auth on each request and reads the role from `profiles`.

Two independent locks keep it to one person:

- the browser refuses to request a code for any address other than `VITE_OWNER_EMAIL`;
- the server downgrades any token whose email is not `OWNER_EMAIL` to `customer`, even if a
  `profiles` row says otherwise.

Set `OWNER_SIGN_IN_CODE` and `SESSION_SECRET` on the API. The page then shows the
owner email and access code form, also when Supabase is configured. Only
`OWNER_EMAIL` with that code gets a token, and every write under `/api/admin` is
refused without an owner session. Leave `OWNER_SIGN_IN_CODE` empty to hide the
code form and show the Supabase sign in again.

### Configuring it once the Supabase project exists

1. Authentication → Providers: keep **Email** enabled, and set the **Magic Link**
   template to show `{{ .Token }}`. Supabase sends the same email for codes and
   links; this is what makes the six digit code appear.
2. Google sign in: in Google Cloud create an OAuth client of type Web application,
   add `https://<project>.supabase.co/auth/v1/callback` as an authorised redirect
   URI, then paste its client id and secret into Authentication → Providers →
   Google and enable it. Until this is done the Google button reports that the
   provider is not enabled and the email code still works.
3. Authentication → URL Configuration: add the deployed site as the Site URL and
   `http://127.0.0.1:5173` plus `http://localhost:5173` as redirect URLs, so local
   testing works too. Google returns to `/admin/business` on that origin.
4. Authentication → Users → Add user: `almathinatransportation@gmail.com`.
   Confirm the address. Sign in only creates sessions, it does not create users
   (`shouldCreateUser: false`), so an unknown address cannot get a code.
5. Run the migrations in order, then `0007_owner.sql` so the owner address carries
   `role = 'owner'`.
6. Vercel environment variables (all public, baked in at build time, redeploy after
   changing):

   | Variable | Value |
   |---|---|
   | `VITE_SUPABASE_URL` | `https://<project>.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | the `anon` / publishable key |
   | `VITE_OWNER_EMAIL` | `almathinatransportation@gmail.com` |
   | `VITE_API_URL` | the Render API origin, if the API is not proxied from the same site |

7. Render environment variables. The full list and deployment steps are in
   [API on Render](#api-on-render). At minimum set `SUPABASE_URL`,
   `SUPABASE_SERVICE_ROLE_KEY` and `CORS_ORIGIN`; `NODE_ENV=production` is in
   `render.yaml` and turns off the local `DEV_OWNER` session.

The service role key never goes in a `VITE_` variable, in `web/`, or in this
repository. To revoke access, delete the user's sessions in Supabase
Authentication → Users; nothing else has to change.

## Deploying

### Frontend on Vercel

1. Import the repository and keep the project root at the repository root.
   `vercel.json` installs the workspace, builds the `web` package and publishes
   `web/dist`, rewriting every route to `index.html` so `/quote` and
   `/admin/business` still work after a refresh.
2. Add the public variables from the sign in section: `VITE_SUPABASE_URL`,
   `VITE_SUPABASE_ANON_KEY`, `VITE_OWNER_EMAIL`, and `VITE_API_URL` pointing at the
   Render service. Vite bakes these in at build time, so redeploy after a change.
3. In Supabase, Authentication, URL Configuration, add the Vercel domain as the Site
   URL and as a redirect URL. An emailed code returns to an origin Supabase does not
   list, and the browser refuses the session.

### API on Render

`render.yaml` in the repository root defines one web service, `almathina-api`.
It reads environment variables from the Render dashboard; do not put secrets in
`render.yaml` or in the repository.

#### Deploy from the Blueprint

1. Push the repository to GitHub (`main`).
2. In Render, click **New → Blueprint** and select
   `ismaeel001m/almathina-goods-carriers`. Render reads `render.yaml`.
   Alternatively, click **New → Web Service**, select the repository and copy the
   build command, start command and health check path from `render.yaml`.
3. Fill in the environment variables marked `sync: false` when Render asks, or
   add them later under **Environment**. See the table below.
4. Click **Deploy**. Wait for the build `npm ci && npm run build --workspace server`
   to finish and the service status to change to **Live**.
5. Open `https://<your-service>.onrender.com/health`. It should return JSON with
   `"ok": true`, `"supabase": true`, and the Supabase media and document backends.
   If it returns an error, read the Render logs. With `NODE_ENV=production`, the
   API refuses to start if `SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` is missing
   or the key is the anon key instead of the service role key.
6. Copy the Render service URL (for example
   `https://almathina-api.onrender.com`) into the Vercel project as
   `VITE_API_URL`, then redeploy the site. Vite reads `VITE_API_URL` at build time.

#### `render.yaml` check

Keep these values in `render.yaml`:

| Setting | Value | Why |
|---|---|---|
| `name` | `almathina-api` | Service name in Render |
| `runtime` | `node` | Node.js web service |
| `plan` | `free` | Free instance; it sleeps when idle and wakes on the next request |
| `buildCommand` | `npm ci && npm run build --workspace server` | Installs all workspaces and compiles the API to `server/dist` |
| `startCommand` | `node server/dist/index.js` | Runs the compiled API |
| `healthCheckPath` | `/health` | Render checks the API is up after each deploy |
| `autoDeploy` | `true` | A push to the connected branch deploys automatically |

Do not set `PORT` by hand. Render assigns it, and the API listens on it. The
service runs from the repository root; there is no separate root directory.

#### Required environment variables

Set these in Render → your service → **Environment**:

| Variable | Required | Value |
|---|---|---|
| `NODE_ENV` | Yes, already in `render.yaml` | `production`. Turns off `DEV_OWNER` and `DEV_ROLE_SWITCH` |
| `SUPABASE_URL` | Yes | Supabase Project URL, for example `https://<project>.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role key. Server only; never put it in Vercel or `web/` |
| `CORS_ORIGIN` | Yes | Public site origin, for example `https://almathina-goods-carriers.vercel.app`. Add a custom domain and `https://www...` too, separated by commas. No trailing slash |
| `OWNER_EMAIL` | Yes, already set in `render.yaml` | `almathinatransportation@gmail.com` |
| `PUBLIC_SITE_URL` | Yes for review links | Public site origin used in review links, for example `https://almathina-goods-carriers.vercel.app` |
| `REVIEW_SECRET` | Yes for review links | A long random string that signs review links. Production sends no review request without it |
| `SUPABASE_MEDIA_BUCKET` | Already set in `render.yaml` | `business-media` |
| `SUPABASE_DOCS_BUCKET` | Already set in `render.yaml` | `business-documents` |
| `ADVANCE_PERCENT` | Already set in `render.yaml` | `20` |
| `TERMS_VERSION` | Already set in `render.yaml` | `2026-12-01` |

Optional variables for the owner code sign-in without Supabase:

| Variable | Value |
|---|---|
| `OWNER_SIGN_IN_CODE` | A code you choose. When set, `/admin/business` shows the access code form first, even when Supabase is configured. Leave it empty to hide the code form |
| `SESSION_SECRET` | A long random string that signs the 12-hour owner code token. Needed when `OWNER_SIGN_IN_CODE` is set |

Optional variables for extra features. Leave them empty to switch the feature off:

| Feature | Variables |
|---|---|
| Email bills, customer CSV and review email (Resend) | `RESEND_API_KEY`, `MAIL_FROM` |
| WhatsApp review and customer messages (Meta Cloud API) | `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_ID` |
| Razorpay advance payments | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` |

Generate a random secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

#### After the API is live

- In Vercel → Settings → Environment Variables, set `VITE_API_URL` to the Render
  service URL, then redeploy. Also set `VITE_SUPABASE_URL`,
  `VITE_SUPABASE_ANON_KEY` and `VITE_OWNER_EMAIL` if they are not set yet.
- If you later add a custom domain, add it to `CORS_ORIGIN` and update
  `PUBLIC_SITE_URL` and Vercel `VITE_API_URL` if the API URL changes.
- For Razorpay, set the webhook URL to
  `https://<your-service>.onrender.com/api/payments/webhook` and subscribe to
  `payment.captured`, `payment.failed` and `order.paid`.
- Changes to environment variables on Render restart the service on the next
  deploy. Use **Manual Deploy → Clear build cache & deploy** if a new variable is
  not visible in `/health`.

#### Storage behaviour

1. Console uploads go to the `business-media` bucket, so they survive a redeploy.
   Without Supabase they are written to `server/.data/media`; do not rely on that
   in production, because Render wipes the disk on deploy. Either way the URL stays
   `/media/<file>` and the API serves it with the service key, so the bucket stays
   private and no public object URLs are handed out. Only photos and videos are
   served there. A PDF left in that bucket by an upload before the document store
   existed still 404s for the public, but the owner can open it as an attachment
   with no caching, so older document rows keep working.
2. PDFs are private papers, so they go to a second bucket, `business-documents`
   (`SUPABASE_DOCS_BUCKET`), kept out of `/api/business`, and downloaded through
   `GET /api/admin/documents/<file>` as an attachment, owner only. Without Supabase
   they live in `server/.data/documents`. `/health` reports both backends.
3. Removing a media item with `DELETE /api/admin/media/:id` deletes the stored file
   first, then the row. An embed row has no file and is removed on its own.

## API

| Method and path | Who |
|---|---|
| `GET /api/business` | public, published rows only |
| `POST /api/estimate` | public, 20 per minute per IP |
| `POST /api/quote` | public, 10 per minute per IP, rejects prohibited goods |
| `GET /api/track/:ref` | public, 30 per minute per IP, city level only |
| `GET /api/me` | current session |
| `PATCH /api/admin/business` | owner |
| `GET/POST/PATCH/DELETE /api/admin/vehicles` | owner |
| `PATCH /api/admin/rates/:rateClass` | owner |
| `PATCH /api/admin/services/:slug` | owner |
| `GET/POST/PATCH /api/admin/media`, `POST /api/admin/media/upload` | owner, the listing includes documents |
| `DELETE /api/admin/media/:id` | owner, deletes the stored file and the row |
| `GET /api/admin/documents/:file` | owner, attachment download of a PDF |
| `POST /api/admin/vehicles/:id/photo` | owner, uploads that vehicle's photo and drops the one it replaces; `PATCH /api/admin/vehicles/:id` with `photoUrl: null` clears it |
| `GET /api/admin/quotes` | owner |
| `POST /api/payments/order` | public, creates a Razorpay order for the advance |
| `POST /api/payments/verify` | public, checks the checkout signature |
| `POST /api/payments/webhook` | Razorpay only, HMAC verified over the raw body |
| `POST /api/admin/quotes/:ref/refund` | owner |
| `POST /api/admin/quotes/:ref/verify` | owner, marks a booking checked |
| `POST /api/admin/quotes/:ref/delete` | owner, removes a booking as spam with a reason; `notify: false` stays silent, omitted only messages a contact that looks real |
| `GET /api/admin/customers` | owner, every booking grouped by phone number with its totals and resolved |
| `POST /api/admin/customers/email` | owner, emails every customer detail as a CSV file to the owner address |
| `POST /api/admin/quotes/:ref/bill` | owner, emails the itemised bill to the customer address on the booking |
| `GET /api/admin/reviews` | owner, every customer review |
| `GET /api/reviews/:ref?t=<token>` | public, signed link only, after delivery |
| `POST /api/reviews` | public, signed link only, one review per delivered booking |
| `GET /api/admin/notifications` | owner, the customer message log |
| `POST /api/admin/notifications/:id/retry` | owner, resends one message |
| `GET /api/admin/jobs` | owner, every quote and every job |
| `POST /api/admin/jobs` | owner, confirms a quote into a job |
| `PATCH /api/admin/jobs/:ref/status` | owner, moves a job and appends history |
| `POST /api/admin/publish` | owner |

Every owner route is enforced twice: `requireOwner` on the server and a row level
security policy in Postgres. The UI merely hides what the other two already
refuse.

## Advance payments

A booking can take an advance online through Razorpay, `ADVANCE_PERCENT` of the
total (20 by default). The freight balance stays on delivery, as the terms say.

How it runs: the success screen asks for an order, the server creates it with
Razorpay and stores the order id on the quote, Razorpay checkout opens in place,
and the browser posts the signed result back to `/api/payments/verify`. The
webhook catches anything the browser never reported, including a customer who
closes the tab. Its signature is checked over the raw request body, which is why
that route is mounted with `express.raw` before the JSON parser. Every delivery
is recorded in `payment_events`, and the status writes are idempotent, so a
repeated event cannot double-charge or double-mark anything.

A booking that the owner removed as spam or declined cannot take a payment.
Pressing Pay again after closing checkout reuses the open Razorpay order, so one
booking never holds two live orders and a payment cannot be lost to an overwritten
order id. A refunded booking stays refunded when Razorpay retries an old event.

Refunds are issued from the console: the bookings table shows the advance and a
Refund button on anything paid, which refunds in full through Razorpay and marks
the quote `refunded`. The refund route refuses an amount larger than the advance
that was paid.

With no Razorpay keys the whole feature stays off: the success screen says the
advance is paid by phone, and the three payment routes answer `503`.

### Keys

Set these on Render, never in `web/`:

| Variable | Where it comes from |
|---|---|
| `RAZORPAY_KEY_ID` | Razorpay dashboard → Account & Settings → API Keys. Use the test key while testing and the live key once live |
| `RAZORPAY_KEY_SECRET` | Shown once when the key is generated. Server only |
| `RAZORPAY_WEBHOOK_SECRET` | A secret you type yourself when creating the webhook |
| `ADVANCE_PERCENT` | Optional, defaults to 20 |

Webhook URL: `https://<your render api>/api/payments/webhook`, subscribed to
`payment.captured`, `payment.failed` and `order.paid`.

## Owner control over bookings

A booking is not a job until the owner confirms it. The quote inbox has two
controls on every row:

- **Verify** marks a booking as checked, so it no longer sits in the
  unverified pile. Nothing is verified on the customer's say so.
- **Delete as spam** opens a short panel: a reason and a notice checkbox. It
  then marks the booking `spam`. The customer's tracking page returns 404 for it
  and it can never be confirmed into a job. The row, the reason and the audit
  entry stay in the owner's table.

Deleting a booking queues a notice to the phone number and email address on it,
saying it was removed and giving both phone numbers to call if that was a
mistake. The notice is not sent blindly: `server/src/lib/contact.ts` checks
whether the number looks like a real Indian mobile and the address like a real
mailbox, and a fake contact gets no message at all. The console pre-ticks the
checkbox to match, and the owner can tick or untick it before removing, so a
spam run is never answered while a real customer who mistyped nothing is still
told.

`GET /api/admin/customers` groups the whole quote table by phone number (last
ten digits, so `+91 98765 43210` and `98765 43210` are one customer) and lists
each number's bookings, billed total, advances received and removed count. It
is the **Customers** tab in the console.

## Customer messages

Every notice is written to a `notifications` table first and delivered second,
so a missing provider never loses a message. The console lists each one with its
channel, recipient and state (`sent`, `failed`, `skipped`), the error if any, and
a **Send again** button.

- Email goes through Resend (`RESEND_API_KEY`, `MAIL_FROM`).
- WhatsApp goes through the WhatsApp Cloud API (`WHATSAPP_TOKEN`,
  `WHATSAPP_PHONE_ID`), which is the official Meta route and needs a business
  phone number and, for messages sent outside the 24 hour reply window, an
  approved message template.

With both empty the messages show as `skipped` with `email_not_configured` or
`whatsapp_not_configured`, which is what the console looks like today.

## Customer CSV, bills and reviews

- **Customer CSV:** the owner console has an **Email customer CSV** button. It
  sends every stored customer detail, one row per booking, as a CSV attachment
  to `OWNER_EMAIL` (`almathinatransportation@gmail.com`). It is on demand, not on
  every booking, so the inbox is not flooded.
- **Itemised bills:** **Send bill** in the bookings table emails an HTML bill
  with a plain text fallback (freight, labour, GST, total, advance received and
  balance on delivery). The bill is also sent automatically, once, when a job is
  marked `delivered`.
- **Review requests:** marking a job `delivered` sends one review request by
  email and WhatsApp. The link is `/review?ref=<ref>&t=<token>`; the token is an
  HMAC of the booking number with `REVIEW_SECRET`, so a booking number alone
  cannot leave a review. A review opens only after delivery, is stored once per
  booking and is listed on the **Reviews** tab of the console.

New environment values on Render:

| Variable | Value |
|---|---|
| `REVIEW_SECRET` | a long random string that signs review links. Without it in production no review request is sent |
| `PUBLIC_SITE_URL` | the public site origin used inside review links, for example `https://almathina.in` |

## Help panel

The floating help panel answers from `web/src/content/assistant.ts`, which only
restates published facts: the rate card, the restricted goods list, the terms,
the advance share and the tracking rules. It is keyword matched, not a language
model, so it never invents a price or a promise. When nothing matches it says so
and gives both phone numbers. The terms page discloses the same thing to
customers.

## Tracking and jobs

A customer booking is a quote until the owner confirms it. Confirming it from
the **Jobs** tab in `/admin/business` creates a shipment with the vehicle, its
registration, the pickup city and the job date, and moves the quote to `booked`.
From there the owner moves the job through `booked`, `loading`, `in_transit` and
`delivered`, or declines it.

Every move appends a row to `shipment_events` with a timestamp. The customer sees
that trail on `/track`, so the timeline is a record rather than a progress bar
with nothing behind it. A job that reaches `delivered` or `declined` is closed and
cannot be moved again, and a booking cannot be confirmed twice.

The pickup city is taken from the pin code only for the Madurai range. For any
other pin code it stays empty until the owner sets it on confirmation, and the
customer page hides the field rather than printing a city that was assumed.

## What the quote flow enforces

Step 2 asks for the goods category, the weight and the vehicle. The server, not
the browser, rejects every category on the never-carried list with a 400 and the
statute it would break, refuses a vehicle whose rated capacity is below the
declared weight, requires a drug licence number for pharmaceutical stock, an
e-way bill above ₹50,000 and a declared value before insurance. The accepted
declaration is stored with its timestamp, terms version and a salted hash of the
client address.

## Checks

```bash
npm run typecheck
npm run build
```

## Not built yet

Deployment to Vercel, Render and Supabase; Razorpay checkout; the driver PWA,
dispatcher board and customer portal; and the real vehicle photographs, GSTIN and
the model of TN 31 CV 9250, which come from the owner.
