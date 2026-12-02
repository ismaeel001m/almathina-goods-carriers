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

`DEV_OWNER=true` in `server/.env` gives the browser an owner session so
`/admin/business` can be used without a Supabase project. It is ignored when
`NODE_ENV=production`. `DEV_ROLE_SWITCH=true` lets a request send
`x-dev-role: customer` to prove that owner routes really do refuse other roles.

## Database

Run in order in the Supabase SQL editor, or with the Supabase CLI:

1. `server/migrations/0001_init.sql` tables and indexes
2. `server/migrations/0002_rls.sql` owner-only writes, public reads of published rows, storage policies
3. `server/migrations/0003_seed.sql` business facts, rate cards, six vehicles, eight services

Then create the owner account in Supabase Auth and insert its `profiles` row with
`role = 'owner'`, as the comment at the end of `0003_seed.sql` describes.

Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `server/.env` (production:
Render environment variables). The API switches adapter automatically.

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
| `POST/PATCH /api/admin/media`, `POST /api/admin/media/upload` | owner |
| `GET /api/admin/quotes` | owner |
| `POST /api/admin/publish` | owner |

Every owner route is enforced twice: `requireOwner` on the server and a row level
security policy in Postgres. The UI merely hides what the other two already
refuse.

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
