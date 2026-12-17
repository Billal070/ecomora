# Ecomora × Supabase — Setup Guide

This folder holds the database foundation for the Ecomora user panel.
**Nothing here runs automatically.** You execute the SQL yourself, once,
in your Supabase project's SQL Editor.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → **New project**.
2. Save the database password somewhere safe (you will not need it in code).
3. Wait until the project status is green/active.

## 2. Copy your API credentials

Project Settings → **Data API**:

| Variable                        | Where to find it              |
| ------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Project URL                   |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `anon` `public` key           |

> Use the **anon public key only**. Never put the `service_role` (secret)
> key in the app, in `.env.local`, or in git. There is intentionally no
> variable for it in `.env.example`.

## 3. Configure the app locally

```bash
cp .env.example .env.local
# then edit .env.local with the two values above
npm run dev
```

Without these values the app keeps working in UI-only mode: the login page
says authentication is not configured, and panel pages show their honest
placeholder states. Nothing is faked.

## 4. Run the SQL migrations (manual)

In the Supabase Dashboard open the **SQL Editor** and run the files from
`supabase/migrations/` **in this exact order**, one at a time
(paste → Run → confirm success before the next):

1. **`001_core_schema.sql`** — tables, profile auto-creation trigger,
   referral-linking + team functions. Creates empty tables only; no data.
2. **`002_rls_policies.sql`** — Row Level Security + grants. No client can
   read another user's private rows, and financial records are never
   client-writable.
3. **`003_profile_display_name.sql`** — stores the registration Full Name
   (`full_name` signup metadata) into `profiles.display_name` for new
   sign-ups. Only replaces one function; safe on databases where 001/002
   are already applied, and existing profiles are left untouched.
4. **`004_profile_member_no.sql`** — adds a stable numeric `member_no`
   (sequence from 100000, so always 6+ digits) with automatic backfill,
   locks it against client edits, and extends the team-members function to
   return it. Existing rows keep all their data; only the new column is set.
5. **`005_referral_code_format.sql`** — new sign-ups get name-based codes
   (`JS482619` style, `EC######` fallback when no usable name). Only
   replaces functions; every previously issued code keeps working and no
   referral relationships change.
6. **`006_backfill_missing_profiles.sql`** — creates profile rows for auth
   users that have none (accounts predating the trigger), with metadata
   copied over and approved-format codes generated. Inserts only; existing
   rows, codes, and referral links are never modified.
7. **`007_member_no_and_mobile_backfill.sql`** — safety net: guarantees the
   numeric `member_no` (column + sequence + default) exists, fills any
   NULL `member_no`, backfills `profiles.mobile` from stored signup metadata
   only (never overwrites an existing number), and creates any missing
   profile rows. Fully idempotent; touches no triggers and no non-NULL data.
8. **`008_plans_catalog.sql`** — adds the package catalogue fields
   (`price`, `daily_return`, `duration_days`, `currency`, `slug`,
   `sort_order`) to `plans` and seeds the eight approved USDT packages
   (Bronze → Legend, 30-day daily-return terms). Additive only; re-running
   refreshes the package numbers via upsert and never touches user rows.
9. **`009_withdrawal_requests.sql`** — adds `withdrawal_requests`
   (minimum 0.60 USDT; USDT TRC20, Binance ID or Binance email only) plus
   the `request_withdrawal()` RPC, which checks the available ledger balance
   server-side. Requests are always inserted as `pending`; they never move
   money by themselves. Clients can read only their own requests.
10. **`010_purchase_flow.sql`** — makes packages purchasable: adds investment
    snapshot/progress columns and the `investment` ledger kind, then adds
    `purchase_plan(plan_id)`. The RPC locks the profile, checks available
    balance (settled ledger minus pending withdrawals), creates an `active`
    investment and writes the matching negative ledger entry in one
    transaction. Clients can never write investments or ledger rows directly.
11. **`011_admin_control.sql`** — admin backend: `is_admin()` plus admin
    SELECT policies on profiles, requests, investments, ledger and plans;
    review RPCs `admin_review_deposit`, `admin_review_withdrawal`,
    `admin_adjust_balance`, `admin_set_plan`; roster RPCs
    (`admin_list_admins`, `admin_add_admin`, `admin_remove_admin`); dashboard
    totals (`admin_overview`) and `admin_user_list` with balances. Every RPC
    re-checks the roster and writes the ledger atomically. The owner account
    (`noobdevs007@gmail.com`) is added to the roster if it exists; all
    customer data is untouched. **The admin UI itself is a separate app in
    `Billal070/ecomora-admin`** — this repo only carries the database side.
12. **`012_deposit_methods.sql`** — configurable + hardened deposits:
    `deposit_methods` (label, asset, network, address, instructions,
    min/max, active flag, order) is read by customers (active only) and
    managed by admins. `deposit_requests` gains `method_id`/`reviewed_by`,
    a platform-wide unique index on the transaction hash, and loses its
    direct INSERT policy plus INSERT/UPDATE/DELETE grants. The only way to
    create a request is `request_deposit(method_id, amount, tx_hash)`, which
    validates the method, the amount range, the hash format, duplicate
    hashes, 3 pending requests per user and a 60 second cooldown.
13. **`013_deposit_binance.sql`** — Binance deposit channel:
    `deposit_methods.method_type` (`crypto` | `binance`) with optional
    `binance_id` / `binance_email`, and `deposit_requests.destination_type` /
    `destination_value` snapshots. `request_deposit(...)` now takes the chosen
    destination and requires it to be valid for the method (address for
    crypto, Binance ID or email for Binance), keeping every 012 guard.
14. **`014_withdrawal_hardening.sql`** — withdrawal audit fixes: rejects NaN /
    negative / >2-decimal amounts, validates the destination per payout
    method (TRON address, numeric Binance ID, email), caps open requests at 3
    with a 60 second cooldown, and makes "mark paid" reserve-aware so an admin
    payout can never overdraw the balance. Records `reviewed_by`.
15. **`015_payout_accounts.sql`** — saved payout destinations: up to two
    accounts per user (USDT TRC20 address, Binance ID or Binance email).
    Customers can only read their own rows; `save_payout_account()` and
    `delete_payout_account()` validate the destination exactly like a
    withdrawal and enforce the two-account limit under a profile row lock.
16. **`016_ad_gate_rewards_claim.sql`** — `platform_settings` (`ad_gate_url`,
    `ad_gate_seconds`) managed by admins; `claim_investment()` credits one daily
    package return per day into the ledger and completes a package at the end
    of its term; the rewards catalogue gains amount/link/order with admin
    policies, and `claim_reward()` records a single claim per user per reward
    and credits the reward amount.

All files are safe on a fresh project (`IF NOT EXISTS` / `DROP ... IF
EXISTS` guards) and safe to apply in order on a database where earlier
migrations already ran. They touch nothing outside the listed tables,
functions, and triggers.

## 5. Recommended Auth settings

Authentication → **Sign In / Up**:

- Leave **Confirm email** ON (default). New users land on a
  "check your email" notice; the `/auth/callback` route signs them in
  after they click the confirmation link.
- Authentication → **URL Configuration**:
  - Site URL: `http://localhost:3000` for local work
    (later: your production domain).
  - Redirect URLs: add `http://localhost:3000/auth/callback`
    (later: `https://<your-domain>/auth/callback`).

## 6. Verify it works

1. `npm run dev`, open `/register`, create a user with email + mobile.
2. Confirm the email (check inbox / Auth → Users in the dashboard).
3. Sign in at `/login` → you land on `/home` with **no demo banner**.
4. Table Editor → `profiles`: one row exists with a generated `EC-XXXXXXXX`
   referral code and your mobile number.
5. Sign out from Profile → `/login`. Visiting `/home` directly redirects
   back to `/login` (protected routes).
6. Temporary demo login (`admin@gmail.com` / `1234admin`) still works in
   `npm run dev` only, shows the demo banner, and never works on Vercel.

## 7. Admin panel

Admin control lives in a **separate app and repo**:
[`Billal070/ecomora-admin`](https://github.com/Billal070/ecomora-admin). It
shares this Supabase project, uses the same anon key, and is gated by the
`public.admins` roster (no service-role key anywhere).

- Deploy it as its own Vercel project (see its README).
- The owner account (`noobdevs007@gmail.com`) is added by migration 011.
- Add or remove further admins on the console's **Admins** page.
- The customer site (`this repo`) has no `/admin` route and no admin links.

Manual SQL remains available if the console is unreachable:

```sql
insert into public.admins (user_id) values ('<user-uuid-here>');
```

## 8. Staying signed in (sessions & cookies)

- Sessions persist via first-party `sb-<project>-auth-token` cookies
  (`Path=/`, `SameSite=Lax`, ~30-day lifetime, `Secure` on HTTPS).
  Closing and reopening the browser keeps you signed in; only explicit
  logout or refresh-token expiry ends the session.
- Every request passes through `middleware.ts`, which refreshes an
  expiring access token automatically. No action needed for this.
- Verify in DevTools → Application → Cookies: the auth-token cookie must
  show an **Expires** date (~30 days out), not "Session".
- If logouts still happen, check in order:
  1. `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set
     (locally in `.env.local`, on Vercel in Project → Settings →
     Environment Variables, then **redeploy** — values bake in at build).
  2. Supabase project is not paused (Dashboard status green).
  3. Browser isn't clearing site data on exit, and only one tab refreshes
     at a time (parallel refresh races can invalidate rotated tokens).
  4. Dashboard → Auth → session settings are at defaults.

## 9. What is intentionally NOT here yet

- Investment plan prices, durations, returns, referral-rate automation,
  withdrawal processing, payment verification, balance crediting.
- Those arrive with your approved business rules as new migrations.
  Until then: Plans stay Coming Soon and deposits stay manual-review only.
