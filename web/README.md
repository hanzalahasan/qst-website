# QST Nepal website

Public site and admin panel for QST Training Center, Kathmandu.
Next.js (App Router) + Supabase (Postgres, Auth, Storage).

## Run locally

Needs Node 20+ and Docker.

```bash
npm install
npx supabase start          # local database, applies migrations and seed data
npx supabase status -o env  # copy API_URL, PUBLISHABLE_KEY, SECRET_KEY into .env.local
npm run dev -- -p 3210
```

`.env.example` lists every variable. Local Supabase uses ports 55321–55329
(set in `supabase/config.jsonc`).

Create the first admin account:

```bash
node --env-file=.env.local scripts/create-admin.mjs you@example.com "Your Name"
```

Then sign in at `/admin`. Further staff accounts are added from **Staff accounts** in the panel.

## Where things are

| Path | What |
|---|---|
| `src/app/(site)/` | Public pages: home, courses, course detail, about, contact |
| `src/app/admin/` | Admin panel; `actions.ts` holds every save/delete |
| `src/app/actions/enquiry.ts` | Enquiry form: validation, spam checks, storage, email |
| `src/lib/data.ts` | Cached public reads, all tagged `content` |
| `supabase/migrations/` | Schema and row level security |
| `supabase/seed.sql` | Starter categories and courses |

Public pages are prerendered and cached. Saving anything in the admin panel
expires the `content` tag, so the site shows the change immediately.

## Checks

```bash
npm run build
node --env-file=.env.local --env-file=.env.admin.local scripts/verify.mjs
```

`verify.mjs` confirms that signed-out visitors cannot read enquiries, drafts or
staff, and that every admin page loads for staff. It expects `ADMIN_EMAIL` and
`ADMIN_PASSWORD` in `.env.admin.local`.

## Going live

1. Create a Supabase project and run `npx supabase db push` against it
   (run `supabase/seed.sql` once if you want the starter courses).
2. Deploy `web/` to Vercel with the variables from `.env.example`.
3. Run `scripts/create-admin.mjs` with the production variables.
4. In the admin panel, set the WhatsApp number and opening hours under **Site settings**.
5. Optional: add `RESEND_API_KEY` for enquiry emails and Turnstile keys for spam protection.
