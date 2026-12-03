# Deployment

This is documentation only — nothing described here has been deployed, and no hosting account, domain, or paid resource was created while writing it. Follow it when you're ready to actually ship; until then it's a reference.

## 1. Environment variables

All of these are read in `src/config/env.js` and validated with Zod at startup — the process refuses to start if a required one is missing or malformed, rather than running in a half-configured state.

| Variable | Required | Notes |
|---|---|---|
| `NODE_ENV` | yes | `production` in production — flips `secure: true` on cookies and disables the dev request logger. |
| `PORT` | yes | Whatever your host expects (often injected automatically, e.g. Render/Railway set this themselves). |
| `MONGODB_URI` | yes | Point at the production database. **Never** reuse a local/dev URI. |
| `JWT_SECRET` | yes | Long, random, unique per environment. Rotating it invalidates every existing session — plan for that, don't do it casually. |
| `JWT_EXPIRES_IN` | yes | Matches the session cookie's `maxAge` (currently 7d in `authController.js` — keep these two in sync if you change one). |
| `COOKIE_NAME` | yes | Must match the frontend's `AUTH_COOKIE_NAME`. |
| `CSRF_SECRET` | yes | Currently unused by the double-submit implementation itself (it generates a random token per session, not an HMAC), but validated at startup for forward compatibility. Keep it set and random regardless. |
| `CORS_ORIGINS` | yes | Comma-separated, **exact** origins (scheme + host + port) of every frontend domain that will call this API. No wildcards — `credentials: true` CORS can't use one anyway. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | only for `npm run seed:admin` | Run once against the production database after first deploy, then treat the password as a real credential (rotate it, don't leave it in shell history). |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `EMAIL_FROM` | recommended | Leave `SMTP_HOST` blank and password-reset emails log to the console instead of sending — fine for local dev, **not** fine in production: users would never get their reset link. |
| `FRONTEND_URL` | yes | Used to build the password-reset link in the email. Must be the real production frontend URL, not localhost. |
| `JOB_SECRET` | recommended | See §4. Leave unset to disable `/api/v1/jobs/process-recurring` entirely (safe default, but recurring transactions then only process while `node-cron` is alive in-process — see §4). |

## 2. Hosting

No specific provider is prescribed — any Node.js host that runs `npm start` against a persistent (not serverless-per-request) process works, since the app holds an in-memory rate limiter and a `node-cron` scheduler that both need a long-lived process to function as designed. Serverless/edge platforms with short-lived functions (e.g. a bare Vercel serverless function for the whole Express app) would silently break both — either avoid those for this service, or treat §4's external scheduler as mandatory and accept that in-memory rate limiting resets on every cold start (a known limitation, not a blocker, see `docs/SECURITY.md`).

Whatever host you pick:
- Point its build command at `npm install` and its start command at `npm start` (`node server.js`).
- Set every variable in §1 in the host's environment/secrets panel — never commit a production `.env`.
- If the host's free/hobby tier sleeps idle processes, read §4 before assuming recurring transactions "just work."

## 3. HTTPS, CORS, and cookies in production

These three are load-bearing together, not independent settings:
- The app must be served over HTTPS in production. `setSessionCookie()` sets `secure: env.isProduction` — over plain HTTP in production, the browser will **silently refuse to store the cookie**, and every request looks logged-out. This fails safe (no session leaks over an insecure channel) but is a confusing failure mode if you forget it: if logins "don't work" right after deploying, check this first.
- `sameSite: 'lax'` on both the session and CSRF cookies means they're sent on top-level navigation but not on cross-site subrequests — this works whether the frontend and backend share a domain or are on separate subdomains of the same registrable domain (e.g. `app.example.com` and `api.example.com`). It does **not** work if they're on entirely unrelated domains with no shared parent — browsers (especially Safari/iOS) increasingly restrict cross-site cookies regardless of `SameSite` value in that case. Prefer same-parent-domain subdomains for frontend/backend; if that's not possible, you'd need a reverse proxy that makes the API appear same-origin to the browser, which is a real architecture change, not a config flag — don't attempt it as a last-minute deployment fix.
- `CORS_ORIGINS` must list the exact production frontend origin(s) (including scheme — `https://`, not `http://`). Forgetting to update this from the local-dev default (`http://localhost:3000`) means every production request fails CORS, with an error that looks nothing like "wrong env var" in the browser console — check this second if logins "don't work."

## 4. Recurring transactions on infrastructure that sleeps

`node-cron` only runs while the Node process is alive. Most free/hobby tiers sleep an idle process and wake it on the next incoming request — during that sleep, `node-cron`'s hourly tick never fires, and recurring transactions silently fall behind (they still get created correctly once something wakes the process and a tick finally runs, since `processDueRecurringTransactions()` catches up on every overdue occurrence, not just the latest — but "eventually, whenever someone happens to hit the site" isn't the same as "on schedule").

If you're on such a tier:
1. Set `JOB_SECRET` to a long random value.
2. Point an external scheduler (cron-job.org, a GitHub Actions scheduled workflow, your host's own cron add-on if it has one) at `POST https://<your-api>/api/v1/jobs/process-recurring` with header `x-job-secret: <JOB_SECRET>`, on whatever interval matches how late you're willing to let a recurring transaction run (hourly is a reasonable default — it's also what the in-process cron already targets).
3. This endpoint is intentionally **not** user-authenticated (there's no user making the request) — the shared secret is the only gate. Don't expose it with a weak or default secret, and don't log the header value anywhere.

If you're on an always-on tier, `node-cron` alone is sufficient and this section doesn't apply — the external trigger is a redundant safety net at that point, not a requirement.

## 5. Database backups

Not automated by this app — it has no backup code, by design (backups are infrastructure, not application logic). Whatever you provision:
- If using MongoDB Atlas (or similar managed MongoDB), enable its built-in continuous/point-in-time backups — this is a dashboard setting, not something to build.
- If self-hosting MongoDB, schedule `mongodump` against the production URI on a cron, write the dump somewhere durable and *not* on the same host/disk as the database itself, and actually test a restore before you need one for real — an untested backup is a hope, not a backup.
- Whatever the mechanism, back up before running any migration or bulk data script against production, every time, no exceptions.

## 6. Production smoke-test checklist

Run through this after every deploy, in order — several of these specifically catch the HTTPS/CORS/cookie failure modes from §3, which are the most common first-deploy breakage:

- [ ] `GET /api/v1/health` returns `200 {"success":true}`.
- [ ] Register a brand-new test account from the real production frontend URL (not localhost pointed at prod) — confirms CORS and cookie domain/secure settings are all correct together, since any one of them being wrong breaks this specific step.
- [ ] Log out, log back in with that account.
- [ ] Create an account (financial, i.e. a bank/cash account), add an expense, an income, and a transfer between two accounts — confirms the core create flow and derived-balance aggregation work against the real production database.
- [ ] Confirm the transfer's destination account balance updated and the source account's did not go negative unexpectedly.
- [ ] Trigger "forgot password" and confirm a real email arrives (not just a console log — if `SMTP_HOST` was left unset, you won't find out any other way).
- [ ] `npm run seed:admin` once against production, then log in as that admin and confirm `/api/v1/admin/dashboard` returns stats.
- [ ] As that admin, toggle maintenance mode on, confirm a logged-out new registration attempt still succeeds (the Phase 9 fix) and a normal `/accounts` call for a non-admin returns `503`, then toggle it back off.
- [ ] Generate an Apple Shortcuts integration token, call `GET /api/v1/integrations/verify` with it as a Bearer token from `curl` (not from the Shortcut yet) — confirms the token flow works before debugging it on an actual iPhone.
- [ ] If `JOB_SECRET` is set: call `POST /api/v1/jobs/process-recurring` with the correct header and confirm `200`; call it again with a wrong/missing header and confirm `401`.
- [ ] Export a CSV and a PDF report for the test account and confirm both download correctly.
