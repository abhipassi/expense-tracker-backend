# Backend Progress

## Phase 1 — Project foundation: Completed
See git history / previous entry. Auth, security middleware, response/error helpers.

## Phase 2 — Core financial functionality: Completed
- Models: `Account`, `Category`, `CategoryItem`, `UserCategoryPreference`, `Transaction`.
- Accounts: CRUD + archive, balances derived from transactions via aggregation (not stored).
- Categories: global defaults (seeded via `npm run seed:categories`) + personal, case-insensitive duplicate prevention, hide/reorder via `UserCategoryPreference` (never duplicates a global category per user).
- Category items: defaults + personal + "recently used" (derived from the user's last 20 transactions in that category), one-off vs saved custom items.
- Transactions: expense/income/transfer, `transactionService.createTransaction()` is the single reusable entry point (also used by the Shortcuts API — no duplicated logic), category/item name snapshots preserved on rename/archive, idempotency key dedup, pagination/filtering/sorting, duplicate endpoint.

## Phase 3 — Apple Shortcuts integration: Completed
- `IntegrationToken` model (hashed at rest, raw token shown once), separate `requireIntegrationToken` Bearer-auth middleware (distinct from the browser JWT).
- Shortcut-facing endpoints: `/integrations/verify`, `/categories`, `/categories/:id/items`, `/accounts`, `POST /transactions` — all reuse the same services as the web API.
- Rate-limited separately from the browser auth endpoints.

## Phase 4 — Dashboard, budgets and analytics: Completed
- `Budget` model, utilization calculated from actual expense transactions (transfers excluded).
- Analytics: dashboard summary (one aggregation call, not one query per card), by-category, by-item, by-account, trends (day/month granularity), month-over-month comparison.

## Phase 5 — Admin panel (backend): Completed
- `Announcement`, `SystemSettings` (singleton), `AuditLog` models.
- Admin dashboard stats (aggregate counts only, never personal transaction content), user list/suspend/activate (can't suspend self or another admin), global category/item management, announcements (create/publish/unpublish), system settings, audit log listing.
- Every sensitive admin action writes an `AuditLog` entry (admin id, action, resource, non-sensitive metadata only).

## Phase 6 — Advanced functionality: Completed
- `RecurringTransaction` model + `node-cron` hourly job + `POST /jobs/process-recurring` (shared-secret-protected) for catch-up processing on infra that sleeps.
- Recurring processing is claim-then-create (atomic `findOneAndUpdate` advances `nextRunAt` before the transaction is created) so concurrent/duplicate runs can't double-create an occurrence; each occurrence also carries its own idempotency key as a second safety net.
- `Notification` model + budget-threshold notifications (50/80/100%, fire once per threshold per budget-month, best-effort — never fails the triggering transaction).
- CSV export (CSV formula injection neutralized) and a simple PDF report (pdfkit), both scoped to the authenticated user and capped at 5000 rows per export.

## Manually tested (this session)
- Full transaction lifecycle: expense/income/transfer creation, derived account balances verified correct after each, multi-user IDOR isolation confirmed (second user gets 404 on first user's account).
- Idempotency: duplicate key with identical payload returns the same transaction instead of erroring.
- Recurring: created a due occurrence, triggered the job endpoint twice — created exactly once, not on the second call; wrong job secret rejected.
- Apple Shortcuts: created a token, confirmed `tokenHash` never appears in any response, verified `/verify`, listed categories/items/accounts, created an expense, retried with the same idempotency key (deduped).
- Admin: non-admin gets 403 on `/admin/*`, admin dashboard/users/announcements/audit-logs all work, audit log entries recorded for each sensitive action.
- CSV and PDF exports both generate correctly scoped to the logged-in user.

## Known bugs found and fixed this session
- Express 5 makes `req.query` getter-only — `validate` middleware now mutates in place instead of reassigning.
- MongoDB `sparse` on a *compound* unique index only excludes docs missing **all** indexed fields, not just one — `idempotencyKey`'s index had to become a `partialFilterExpression` index instead, or every transaction without a key would collide.
- `IntegrationToken.toJSON` didn't strip `tokenHash` — fixed before anything depended on the leak.

## Known limitations
- Rate limiting remains in-memory/per-process (documented in Phase 1 — revisit before multi-instance deployment).
- No automated test suite yet — all verification this session was manual (curl-based) end-to-end testing.
- PDF report is a simple tabular listing (pdfkit), not a styled document.

## Phase 9 — Security audit and testing: Completed
Full details in `docs/SECURITY.md`. Summary: re-verified every route's middleware stack (auth/admin/CSRF/rate-limit coverage) and every service's ownership scoping against `req.user._id`. Found and fixed five real issues, each verified live (not just reviewed) before and after the fix:
- **ReDoS (most severe)**: the `search` filter on `/transactions` and the admin user list passed user input straight into `new RegExp()`. A single crafted ~35-character pattern hung Node's regex engine for 15+ seconds, and the same pattern reaches MongoDB's own regex engine as a `$regex` query — confirmed, then fixed with a new `escapeRegex()` util at both call sites.
- **IDOR**: `PATCH /transactions/:id` let a user redirect a transfer's `toAccountId` to another user's account without ownership re-validation, corrupting that account's derived balance. Fixed, plus added a `userId` filter to `computeAccountBalance()`'s aggregations as defense in depth.
- **Maintenance-mode lockout**: auth routes weren't actually exempt from maintenance mode despite the code's own comment claiming they were, so an admin whose session had expired couldn't log back in to turn it off. Fixed.
- **Unvalidated report-export query params**: hardening fix, not a confirmed live exploit (Express 5's default query parser doesn't support the bracket-notation injection I first suspected) — now validated the same as `/transactions` anyway, for consistency and to not depend on that parser default never changing.
- **The backend's own lint was checking nothing real**: no `eslint.config.js` of its own meant ESLint's flat-config resolution walked up to the unrelated `crm-dashboard` project's config at `$HOME` (browser globals, React rules) — every "`process` is not defined" error was noise, and nothing here was ever actually linted. Added this repo's own config; `npm run lint` is now clean.

No other IDOR, auth-bypass, or injection issues found in this pass. Known limitations (in-memory rate limiting, in-process cron, no automated test suite) are documented in `docs/SECURITY.md`, not fixed — they're infra/process changes, not code bugs.

## Phase 10 — Deployment preparation: Completed (docs only — nothing deployed)
See `docs/DEPLOYMENT.md`. Per the original instructions, this phase produced documentation and a smoke-test checklist only; no hosting account, domain, or paid resource was created, and nothing was deployed anywhere.

## Pending
PWA/offline sync is a frontend concern (see frontend PROGRESS.md).
