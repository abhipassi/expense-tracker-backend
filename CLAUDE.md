# CLAUDE.md — expense-tracker-backend

## Overview
Express/MongoDB REST API for a multi-user expense tracker. Single source of truth for auth, financial calculations, and Apple Shortcuts integration. Independent repo from `expense-tracker-frontend` — no shared code, no shared git history.

## Stack
Node.js, Express 5, JavaScript ESM, MongoDB/Mongoose, Zod, JWT (HttpOnly cookie), Helmet, CORS, express-rate-limit, nodemailer.

## Coding rules
- JavaScript only, ES Modules, no TypeScript.
- Controllers stay thin; business logic lives in `src/services/`.
- Validation via Zod in `src/validators/`, applied with the `validate()` middleware — never inline in controllers.
- Every personal-resource query scopes by `req.user._id` from the verified session — never trust a userId from body/query/params.
- Money is stored as integer minor units; no floats in financial math (applies from Phase 2 onward).
- No subscription/billing/plan code of any kind.
- Response shape is always `{ success, message, data }` via `sendSuccess()` / the error middleware — don't hand-roll responses.

## Commands
```bash
npm run dev
npm start
npm run seed:admin
npm test
npm run lint
```

## Structure
`src/{config,controllers,models,routes,middlewares,services,validators,utils,constants,jobs,seeds}`, `server.js` as entrypoint. See `docs/PROGRESS.md` for status.

## Load-bearing rules
- JWT lives in an HttpOnly cookie, never localStorage. CSRF protection (`src/middlewares/csrf.js`, double-submit cookie) guards every state-changing request.
- `requireAdmin` is a server-side role check only — never trust a client-supplied role.
- Apple Shortcuts auth uses a separate Bearer `IntegrationToken` (hashed at rest, stripped by `toJSON`), not the browser JWT — see `src/middlewares/integrationAuth.js`.
- Both the web transaction endpoint and the Shortcuts transaction endpoint (and recurring-transaction processing) all call the same `transactionService.createTransaction()` — never duplicate that logic.
- Money is integer minor units everywhere; account balances are derived from transactions via aggregation, never stored.
- A **compound** Mongo index with `sparse: true` only excludes documents missing *every* indexed field, not just one — use `partialFilterExpression` instead when only one field should be optional (see `Transaction`'s `idempotencyKey` index).
- Recurring-transaction processing claims an occurrence with an atomic `findOneAndUpdate` (advancing `nextRunAt`) before creating its transaction, so concurrent/duplicate scheduler runs can't double-create it.
- Every sensitive admin action must call `recordAuditLog()` — never log passwords, raw tokens, or personal financial details in it.
